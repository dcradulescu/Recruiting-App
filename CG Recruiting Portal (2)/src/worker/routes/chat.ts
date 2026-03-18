import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const MessageSchema = z.object({
  conversationId: z.number().optional(),
  message: z.string(),
  userId: z.string(),
  userName: z.string()
});

// Get or create conversation
app.post("/chat/conversations", zValidator("json", z.object({
  userId: z.string(),
  userName: z.string()
})), async (c) => {
  try {
    const { userId, userName } = c.req.valid("json");
    const db = c.env.DB;

    // Check for existing conversation
    const existing = await db.prepare(`
      SELECT id FROM chat_conversations 
      WHERE user_id = ? AND status = 'active'
      ORDER BY created_at DESC
      LIMIT 1
    `).bind(userId).first();

    if (existing) {
      return c.json({ conversationId: existing.id });
    }

    // Create new conversation
    const result = await db.prepare(`
      INSERT INTO chat_conversations (
        user_id, user_name, status, created_at, updated_at
      ) VALUES (?, ?, 'active', datetime('now'), datetime('now'))
    `).bind(userId, userName).run();

    return c.json({ 
      conversationId: result.meta.last_row_id 
    }, 201);
  } catch (error: any) {
    console.error("Error creating conversation:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Send message
app.post("/chat/messages", zValidator("json", MessageSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    let conversationId = data.conversationId;

    // Create conversation if not provided
    if (!conversationId) {
      const conv = await db.prepare(`
        INSERT INTO chat_conversations (
          user_id, user_name, status, created_at, updated_at
        ) VALUES (?, ?, 'active', datetime('now'), datetime('now'))
      `).bind(data.userId, data.userName).run();
      
      conversationId = conv.meta.last_row_id as number;
    }

    // Add message
    await db.prepare(`
      INSERT INTO chat_messages (
        conversation_id, message, sender_type, sender_id, sender_name, created_at
      ) VALUES (?, ?, 'user', ?, ?, datetime('now'))
    `).bind(conversationId, data.message, data.userId, data.userName).run();

    // Update conversation timestamp
    await db.prepare(`
      UPDATE chat_conversations 
      SET updated_at = datetime('now')
      WHERE id = ?
    `).bind(conversationId).run();

    return c.json({ 
      success: true,
      conversationId 
    }, 201);
  } catch (error: any) {
    console.error("Error sending message:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get messages for conversation
app.get("/chat/conversations/:id/messages", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    const messages = await db.prepare(`
      SELECT 
        id, message, sender_type, sender_id, sender_name, created_at
      FROM chat_messages
      WHERE conversation_id = ?
      ORDER BY created_at ASC
    `).bind(id).all();

    return c.json({
      messages: messages.results.map((m: any) => ({
        id: m.id,
        message: m.message,
        senderType: m.sender_type,
        senderId: m.sender_id,
        senderName: m.sender_name,
        createdAt: m.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching messages:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Admin: Get active conversations
app.get("/chat/admin/conversations", async (c) => {
  try {
    const db = c.env.DB;

    const conversations = await db.prepare(`
      SELECT 
        c.id,
        c.user_id,
        c.user_name,
        c.status,
        c.created_at,
        c.updated_at,
        (SELECT COUNT(*) FROM chat_messages WHERE conversation_id = c.id) as message_count,
        (SELECT message FROM chat_messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message
      FROM chat_conversations c
      WHERE c.status = 'active'
      ORDER BY c.updated_at DESC
    `).all();

    return c.json({
      conversations: conversations.results.map((c: any) => ({
        id: c.id,
        userId: c.user_id,
        userName: c.user_name,
        status: c.status,
        messageCount: c.message_count,
        lastMessage: c.last_message,
        createdAt: c.created_at,
        updatedAt: c.updated_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching conversations:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Admin: Send message as staff
app.post("/chat/admin/messages", zValidator("json", z.object({
  conversationId: z.number(),
  message: z.string(),
  staffName: z.string()
})), async (c) => {
  try {
    const { conversationId, message, staffName } = c.req.valid("json");
    const db = c.env.DB;

    await db.prepare(`
      INSERT INTO chat_messages (
        conversation_id, message, sender_type, sender_id, sender_name, created_at
      ) VALUES (?, ?, 'staff', 'admin', ?, datetime('now'))
    `).bind(conversationId, message, staffName).run();

    // Update conversation timestamp
    await db.prepare(`
      UPDATE chat_conversations 
      SET updated_at = datetime('now')
      WHERE id = ?
    `).bind(conversationId).run();

    return c.json({ success: true }, 201);
  } catch (error: any) {
    console.error("Error sending admin message:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Close conversation
app.put("/chat/conversations/:id/close", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    await db.prepare(`
      UPDATE chat_conversations 
      SET status = 'closed', updated_at = datetime('now')
      WHERE id = ?
    `).bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error closing conversation:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
