import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const TrainingRecordSchema = z.object({
  caregiverId: z.number(),
  trainingModule: z.string(),
  trainingCategory: z.string().optional(),
  instructorName: z.string().optional(),
  dueDate: z.string().optional(),
  hoursCompleted: z.number().optional()
});

// Get all training records
app.get("/training", async (c) => {
  try {
    const db = c.env.DB;
    const caregiverId = c.req.query("caregiverId");
    const status = c.req.query("status");
    
    let query = `
      SELECT 
        t.id,
        t.caregiver_id,
        t.training_module,
        t.training_category,
        t.status,
        t.assigned_date,
        t.started_date,
        t.completion_date,
        t.due_date,
        t.score,
        t.certificate_url,
        t.expiration_date,
        t.instructor_name,
        t.hours_completed,
        t.notes,
        t.created_at,
        c.first_name,
        c.last_name,
        c.email
      FROM training_records t
      LEFT JOIN caregivers c ON t.caregiver_id = c.id
      WHERE 1=1
    `;

    const params: any[] = [];

    if (caregiverId) {
      query += ` AND t.caregiver_id = ?`;
      params.push(caregiverId);
    }

    if (status) {
      query += ` AND t.status = ?`;
      params.push(status);
    }

    query += ` ORDER BY t.due_date ASC, t.created_at DESC`;

    const stmt = params.length > 0 
      ? db.prepare(query).bind(...params)
      : db.prepare(query);

    const records = await stmt.all();

    return c.json({
      records: records.results.map((record: any) => ({
        id: record.id,
        caregiverId: record.caregiver_id,
        caregiverName: record.first_name && record.last_name 
          ? `${record.first_name} ${record.last_name}` 
          : 'Unknown',
        caregiverEmail: record.email || '',
        trainingModule: record.training_module,
        trainingCategory: record.training_category,
        status: record.status,
        assignedDate: record.assigned_date,
        startedDate: record.started_date,
        completionDate: record.completion_date,
        dueDate: record.due_date,
        score: record.score,
        certificateUrl: record.certificate_url,
        expirationDate: record.expiration_date,
        instructorName: record.instructor_name,
        hoursCompleted: record.hours_completed,
        notes: record.notes,
        createdAt: record.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching training records:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get training records for specific caregiver
app.get("/caregivers/:caregiverId/training", async (c) => {
  try {
    const caregiverId = c.req.param("caregiverId");
    const db = c.env.DB;

    const records = await db.prepare(`
      SELECT 
        id,
        training_module,
        training_category,
        status,
        assigned_date,
        started_date,
        completion_date,
        due_date,
        score,
        certificate_url,
        expiration_date,
        instructor_name,
        hours_completed,
        notes,
        created_at
      FROM training_records
      WHERE caregiver_id = ?
      ORDER BY completion_date DESC, due_date ASC, created_at DESC
    `).bind(caregiverId).all();

    return c.json({
      records: records.results.map((record: any) => ({
        id: record.id,
        trainingModule: record.training_module,
        trainingCategory: record.training_category,
        status: record.status,
        assignedDate: record.assigned_date,
        startedDate: record.started_date,
        completionDate: record.completion_date,
        dueDate: record.due_date,
        score: record.score,
        certificateUrl: record.certificate_url,
        expirationDate: record.expiration_date,
        instructorName: record.instructor_name,
        hoursCompleted: record.hours_completed,
        notes: record.notes,
        createdAt: record.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching training records:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create training record
app.post("/training", zValidator("json", TrainingRecordSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    const result = await db.prepare(`
      INSERT INTO training_records (
        caregiver_id,
        training_module,
        training_category,
        status,
        assigned_date,
        due_date,
        instructor_name,
        hours_completed,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, 'not_started', CURRENT_TIMESTAMP, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      data.caregiverId,
      data.trainingModule,
      data.trainingCategory || null,
      data.dueDate || null,
      data.instructorName || null,
      data.hoursCompleted || null
    ).run();

    return c.json({ 
      success: true, 
      recordId: result.meta.last_row_id 
    }, 201);
  } catch (error: any) {
    console.error("Error creating training record:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update training record
app.put("/training/:id", zValidator("json", z.object({ 
  status: z.enum(['not_started', 'in_progress', 'completed', 'expired']).optional(),
  completionDate: z.string().optional(),
  certificateUrl: z.string().optional(),
  score: z.number().optional(),
  notes: z.string().optional(),
  hoursCompleted: z.number().optional()
})), async (c) => {
  try {
    const id = c.req.param("id");
    const data = c.req.valid("json");
    const db = c.env.DB;

    const updates: string[] = [];
    const values: any[] = [];

    if (data.status) {
      updates.push("status = ?");
      values.push(data.status);
      
      if (data.status === 'in_progress') {
        updates.push("started_date = CURRENT_TIMESTAMP");
      }
      if (data.status === 'completed' && !data.completionDate) {
        updates.push("completion_date = CURRENT_TIMESTAMP");
      }
    }

    if (data.completionDate !== undefined) {
      updates.push("completion_date = ?");
      values.push(data.completionDate);
    }
    if (data.certificateUrl !== undefined) {
      updates.push("certificate_url = ?");
      values.push(data.certificateUrl);
    }
    if (data.score !== undefined) {
      updates.push("score = ?");
      values.push(data.score);
    }
    if (data.notes !== undefined) {
      updates.push("notes = ?");
      values.push(data.notes);
    }
    if (data.hoursCompleted !== undefined) {
      updates.push("hours_completed = ?");
      values.push(data.hoursCompleted);
    }

    if (updates.length === 0) {
      return c.json({ success: true });
    }

    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    await db.prepare(`
      UPDATE training_records 
      SET ${updates.join(", ")}
      WHERE id = ?
    `).bind(...values).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating training record:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete training record
app.delete("/training/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    await db.prepare("DELETE FROM training_records WHERE id = ?").bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting training record:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get expiring training records
app.get("/training/expiring", async (c) => {
  try {
    const db = c.env.DB;
    const days = c.req.query("days") || "30";
    
    const records = await db.prepare(`
      SELECT 
        t.id,
        t.caregiver_id,
        t.training_module,
        t.training_category,
        t.expiration_date,
        t.status,
        c.first_name,
        c.last_name,
        c.email
      FROM training_records t
      LEFT JOIN caregivers c ON t.caregiver_id = c.id
      WHERE t.expiration_date IS NOT NULL 
        AND t.expiration_date <= date('now', '+' || ? || ' days')
        AND t.status = 'completed'
      ORDER BY t.expiration_date ASC
    `).bind(days).all();

    return c.json({
      records: records.results.map((record: any) => ({
        id: record.id,
        caregiverId: record.caregiver_id,
        caregiverName: record.first_name && record.last_name 
          ? `${record.first_name} ${record.last_name}` 
          : 'Unknown',
        caregiverEmail: record.email || '',
        trainingModule: record.training_module,
        trainingCategory: record.training_category,
        expirationDate: record.expiration_date,
        status: record.status
      }))
    });
  } catch (error: any) {
    console.error("Error fetching expiring training:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
