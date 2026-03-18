import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const TicketSchema = z.object({
  subject: z.string(),
  description: z.string(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  category: z.string(),
  customerEmail: z.string().email(),
  customerName: z.string()
});

const MessageSchema = z.object({
  message: z.string(),
  isStaff: z.boolean().default(false),
  staffName: z.string().optional()
});

// List tickets (with filters)
app.get("/tickets", async (c) => {
  try {
    const db = c.env.DB;
    const status = c.req.query("status");
    const priority = c.req.query("priority");
    const category = c.req.query("category");
    
    let query = `
      SELECT 
        id, subject, priority, category, status,
        customer_email, customer_name,
        created_at, updated_at
      FROM support_tickets
      WHERE 1=1
    `;
    
    const params: any[] = [];
    
    if (status) {
      query += ` AND status = ?`;
      params.push(status);
    }
    
    if (priority) {
      query += ` AND priority = ?`;
      params.push(priority);
    }
    
    if (category) {
      query += ` AND category = ?`;
      params.push(category);
    }
    
    query += ` ORDER BY 
      CASE priority 
        WHEN 'urgent' THEN 1 
        WHEN 'high' THEN 2 
        WHEN 'medium' THEN 3 
        WHEN 'low' THEN 4 
      END,
      created_at DESC
    `;

    const stmt = params.length > 0 
      ? db.prepare(query).bind(...params)
      : db.prepare(query);

    const tickets = await stmt.all();

    return c.json({
      tickets: tickets.results.map((t: any) => ({
        id: t.id,
        subject: t.subject,
        priority: t.priority,
        category: t.category,
        status: t.status,
        customerEmail: t.customer_email,
        customerName: t.customer_name,
        createdAt: t.created_at,
        updatedAt: t.updated_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching tickets:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get single ticket
app.get("/tickets/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    const ticket = await db.prepare(`
      SELECT * FROM support_tickets WHERE id = ?
    `).bind(id).first();

    if (!ticket) {
      return c.json({ error: "Ticket not found" }, 404);
    }

    return c.json({
      ticket: {
        id: ticket.id,
        subject: ticket.subject,
        description: ticket.description,
        priority: ticket.priority,
        category: ticket.category,
        status: ticket.status,
        customerEmail: ticket.customer_email,
        customerName: ticket.customer_name,
        assignedTo: ticket.assigned_to,
        createdAt: ticket.created_at,
        updatedAt: ticket.updated_at
      }
    });
  } catch (error: any) {
    console.error("Error fetching ticket:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create ticket
app.post("/tickets", zValidator("json", TicketSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    const result = await db.prepare(`
      INSERT INTO support_tickets (
        subject, description, priority, category, status,
        customer_email, customer_name,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'open', ?, ?, datetime('now'), datetime('now'))
    `).bind(
      data.subject,
      data.description,
      data.priority,
      data.category,
      data.customerEmail,
      data.customerName
    ).run();

    return c.json({ 
      success: true, 
      ticketId: result.meta.last_row_id 
    }, 201);
  } catch (error: any) {
    console.error("Error creating ticket:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update ticket status
app.put("/tickets/:id/status", zValidator("json", z.object({
  status: z.enum(['open', 'in_progress', 'waiting_customer', 'resolved', 'closed'])
})), async (c) => {
  try {
    const id = c.req.param("id");
    const { status } = c.req.valid("json");
    const db = c.env.DB;

    await db.prepare(`
      UPDATE support_tickets 
      SET status = ?, updated_at = datetime('now')
      WHERE id = ?
    `).bind(status, id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating ticket status:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Assign ticket
app.put("/tickets/:id/assign", zValidator("json", z.object({
  assignedTo: z.string()
})), async (c) => {
  try {
    const id = c.req.param("id");
    const { assignedTo } = c.req.valid("json");
    const db = c.env.DB;

    await db.prepare(`
      UPDATE support_tickets 
      SET assigned_to = ?, updated_at = datetime('now')
      WHERE id = ?
    `).bind(assignedTo, id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error assigning ticket:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get ticket messages
app.get("/tickets/:id/messages", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    const messages = await db.prepare(`
      SELECT 
        id, message, is_staff, staff_name, created_at
      FROM ticket_messages
      WHERE ticket_id = ?
      ORDER BY created_at ASC
    `).bind(id).all();

    return c.json({
      messages: messages.results.map((m: any) => ({
        id: m.id,
        message: m.message,
        isStaff: Boolean(m.is_staff),
        staffName: m.staff_name,
        createdAt: m.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching messages:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Add message to ticket
app.post("/tickets/:id/messages", zValidator("json", MessageSchema), async (c) => {
  try {
    const id = c.req.param("id");
    const data = c.req.valid("json");
    const db = c.env.DB;

    await db.prepare(`
      INSERT INTO ticket_messages (
        ticket_id, message, is_staff, staff_name, created_at
      ) VALUES (?, ?, ?, ?, datetime('now'))
    `).bind(
      id,
      data.message,
      data.isStaff ? 1 : 0,
      data.staffName || null
    ).run();

    // Update ticket timestamp
    await db.prepare(`
      UPDATE support_tickets 
      SET updated_at = datetime('now')
      WHERE id = ?
    `).bind(id).run();

    return c.json({ success: true }, 201);
  } catch (error: any) {
    console.error("Error adding message:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get ticket statistics
app.get("/tickets/stats/overview", async (c) => {
  try {
    const db = c.env.DB;

    const stats = await db.prepare(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) as open,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'waiting_customer' THEN 1 ELSE 0 END) as waiting,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved,
        SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed,
        SUM(CASE WHEN priority = 'urgent' THEN 1 ELSE 0 END) as urgent,
        SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END) as high
      FROM support_tickets
    `).first();

    return c.json({
      stats: {
        total: stats?.total || 0,
        byStatus: {
          open: stats?.open || 0,
          inProgress: stats?.in_progress || 0,
          waiting: stats?.waiting || 0,
          resolved: stats?.resolved || 0,
          closed: stats?.closed || 0
        },
        byPriority: {
          urgent: stats?.urgent || 0,
          high: stats?.high || 0
        }
      }
    });
  } catch (error: any) {
    console.error("Error fetching ticket stats:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
