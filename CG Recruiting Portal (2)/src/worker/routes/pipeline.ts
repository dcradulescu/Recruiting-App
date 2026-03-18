import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const UpdateStatusSchema = z.object({
  status: z.enum([
    'new',
    'screening',
    'phone_interview',
    'in_person_interview',
    'background_check',
    'offer_extended',
    'hired',
    'rejected',
    'withdrawn'
  ]),
  notes: z.string().optional()
});

// Get pipeline overview (candidates grouped by status)
app.get("/pipeline", async (c) => {
  try {
    const db = c.env.DB;
    
    // Get counts by status
    const statusCounts = await db.prepare(`
      SELECT 
        status,
        COUNT(*) as count
      FROM employment_applications
      WHERE is_submitted = 1
      GROUP BY status
    `).all();

    // Get recent candidates for each status
    const candidates = await db.prepare(`
      SELECT 
        id,
        first_name,
        last_name,
        email,
        cell_phone,
        status,
        application_mode,
        submitted_at,
        updated_at
      FROM employment_applications
      WHERE is_submitted = 1
      ORDER BY updated_at DESC
      LIMIT 100
    `).all();

    // Group candidates by status
    const pipeline = {
      new: [] as any[],
      screening: [] as any[],
      phone_interview: [] as any[],
      in_person_interview: [] as any[],
      background_check: [] as any[],
      offer_extended: [] as any[],
      hired: [] as any[],
      rejected: [] as any[],
      withdrawn: [] as any[]
    };

    candidates.results.forEach((candidate: any) => {
      const status = candidate.status || 'new';
      if (pipeline[status as keyof typeof pipeline]) {
        pipeline[status as keyof typeof pipeline].push({
          id: candidate.id,
          name: `${candidate.first_name} ${candidate.last_name}`,
          email: candidate.email,
          phone: candidate.cell_phone,
          applicationMode: candidate.application_mode,
          submittedAt: candidate.submitted_at,
          updatedAt: candidate.updated_at
        });
      }
    });

    return c.json({
      pipeline,
      statusCounts: statusCounts.results
    });
  } catch (error: any) {
    console.error("Error fetching pipeline:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update candidate status
app.put("/pipeline/:id/status", zValidator("json", UpdateStatusSchema), async (c) => {
  try {
    const id = c.req.param("id");
    const { status, notes } = c.req.valid("json");
    const db = c.env.DB;

    // Update status
    await db.prepare(`
      UPDATE employment_applications 
      SET status = ?, updated_at = datetime('now')
      WHERE id = ?
    `).bind(status, id).run();

    // Add activity log entry if notes provided
    if (notes) {
      await db.prepare(`
        INSERT INTO activity_log (application_id, action, notes, created_at)
        VALUES (?, ?, ?, datetime('now'))
      `).bind(id, `status_changed_to_${status}`, notes).run();
    }

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating status:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Add note to candidate
app.post("/pipeline/:id/notes", zValidator("json", z.object({ note: z.string() })), async (c) => {
  try {
    const id = c.req.param("id");
    const { note } = c.req.valid("json");
    const db = c.env.DB;

    await db.prepare(`
      INSERT INTO activity_log (application_id, action, notes, created_at)
      VALUES (?, 'note_added', ?, datetime('now'))
    `).bind(id, note).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error adding note:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get activity log for candidate
app.get("/pipeline/:id/activity", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    const activities = await db.prepare(`
      SELECT id, action, notes, created_at
      FROM activity_log
      WHERE application_id = ?
      ORDER BY created_at DESC
    `).bind(id).all();

    return c.json({
      activities: activities.results.map((a: any) => ({
        id: a.id,
        action: a.action,
        notes: a.notes,
        createdAt: a.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching activity:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
