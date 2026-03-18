import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const BulkMessageSchema = z.object({
  candidateIds: z.array(z.number()),
  channel: z.enum(['email', 'sms', 'both']),
  subject: z.string().optional(),
  message: z.string(),
  sendAt: z.string().optional()
});

const TemplateSchema = z.object({
  name: z.string(),
  channel: z.enum(['email', 'sms']),
  subject: z.string().optional(),
  content: z.string()
});

// Send bulk message
app.post("/bulk", zValidator("json", BulkMessageSchema), async (c) => {
  try {
    const { candidateIds, channel, subject, message, sendAt } = c.req.valid("json");
    const db = c.env.DB;

    // Get candidate details from candidates table
    const placeholders = candidateIds.map(() => '?').join(',');
    const candidates = await db.prepare(`
      SELECT id, first_name, last_name, email, phone_mobile
      FROM candidates
      WHERE id IN (${placeholders})
    `).bind(...candidateIds).all();

    const results = [];
    const timestamp = sendAt || new Date().toISOString();

    for (const candidate of candidates.results) {
      // Send email
      if (channel === 'email' || channel === 'both') {
        if (candidate.email) {
          const emailResult = await db.prepare(`
            INSERT INTO communications (
              application_id,
              channel,
              subject,
              message,
              status,
              sent_at,
              created_at,
              updated_at
            ) VALUES (?, 'email', ?, ?, 'sent', ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
          `).bind(
            candidate.id,
            subject || 'Message from Recruitment Team',
            message,
            timestamp
          ).run();

          results.push({
            candidateId: candidate.id,
            channel: 'email',
            status: 'sent',
            messageId: emailResult.meta.last_row_id
          });
        }
      }

      // Send SMS
      if (channel === 'sms' || channel === 'both') {
        const phone = candidate.phone_mobile;
        if (phone) {
          const smsResult = await db.prepare(`
            INSERT INTO communications (
              application_id,
              channel,
              message,
              status,
              sent_at,
              created_at,
              updated_at
            ) VALUES (?, 'sms', ?, 'sent', ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
          `).bind(
            candidate.id,
            message,
            timestamp
          ).run();

          results.push({
            candidateId: candidate.id,
            channel: 'sms',
            status: 'sent',
            messageId: smsResult.meta.last_row_id
          });
        }
      }
    }

    return c.json({ 
      success: true, 
      sent: results.length,
      results 
    });
  } catch (error: any) {
    console.error("Error sending bulk message:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get communication history
app.get("/", async (c) => {
  try {
    const db = c.env.DB;
    const candidateId = c.req.query("candidate_id");

    let query = `
      SELECT 
        c.id,
        c.application_id as candidate_id,
        c.channel,
        c.subject,
        c.message,
        c.status,
        c.sent_at
      FROM communications c
    `;

    if (candidateId) {
      query += ` WHERE c.application_id = ?`;
    }

    query += ` ORDER BY c.sent_at DESC LIMIT 100`;

    const stmt = candidateId 
      ? db.prepare(query).bind(candidateId)
      : db.prepare(query);

    const communications = await stmt.all();

    return c.json({
      communications: communications.results.map((c: any) => ({
        id: c.id,
        candidateId: c.candidate_id,
        channel: c.channel,
        subject: c.subject,
        message: c.message,
        status: c.status,
        sentAt: c.sent_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching communications:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Save message template
app.post("/templates", zValidator("json", TemplateSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    const result = await db.prepare(`
      INSERT INTO message_templates (
        name,
        channel,
        subject,
        content,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      data.name,
      data.channel,
      data.subject || null,
      data.content
    ).run();

    return c.json({ 
      success: true, 
      templateId: result.meta.last_row_id 
    }, 201);
  } catch (error: any) {
    console.error("Error creating template:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get templates
app.get("/templates", async (c) => {
  try {
    const db = c.env.DB;
    const channel = c.req.query("channel");

    let query = "SELECT * FROM message_templates";
    if (channel) {
      query += " WHERE channel = ?";
    }
    query += " ORDER BY name ASC";

    const stmt = channel 
      ? db.prepare(query).bind(channel)
      : db.prepare(query);

    const templates = await stmt.all();

    return c.json({
      templates: templates.results.map((t: any) => ({
        id: t.id,
        name: t.name,
        channel: t.channel,
        subject: t.subject,
        content: t.content
      }))
    });
  } catch (error: any) {
    console.error("Error fetching templates:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete template
app.delete("/templates/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    await db.prepare("DELETE FROM message_templates WHERE id = ?").bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting template:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
