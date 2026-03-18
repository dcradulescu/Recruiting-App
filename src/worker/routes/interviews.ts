import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const InterviewSchema = z.object({
  applicantId: z.number().optional(),
  candidateId: z.number().optional(),
  interviewType: z.enum(['phone', 'video', 'in_person']),
  scheduledAt: z.string(),
  duration: z.number().default(30),
  interviewerName: z.string().optional(),
  notes: z.string().optional(),
  location: z.string().optional(),
  meetingLink: z.string().optional()
}).refine(data => data.applicantId || data.candidateId, {
  message: "Either applicantId or candidateId must be provided"
});

const InterviewUpdateSchema = z.object({
  interviewType: z.enum(['phone', 'video', 'in_person']).optional(),
  scheduledAt: z.string().optional(),
  duration: z.number().optional(),
  interviewerName: z.string().optional(),
  notes: z.string().optional(),
  location: z.string().optional(),
  meetingLink: z.string().optional()
});

// List all interviews
app.get("/interviews", async (c) => {
  try {
    const db = c.env.DB;
    const status = c.req.query("status");
    const candidateId = c.req.query("candidate_id");
    const applicantId = c.req.query("applicant_id");
    
    let query = `
      SELECT 
        i.id,
        i.applicant_id,
        i.interview_type,
        i.scheduled_at,
        i.scheduled_date,
        i.status,
        i.interviewer_notes,
        i.outcome,
        i.completed_date,
        i.created_at,
        a.first_name,
        a.last_name,
        a.email
      FROM interviews i
      LEFT JOIN applicants a ON i.applicant_id = a.id
    `;

    const conditions: string[] = [];
    const params: any[] = [];

    if (status) {
      conditions.push("i.status = ?");
      params.push(status);
    }

    if (candidateId) {
      conditions.push("i.applicant_id = ?");
      params.push(candidateId);
    }

    if (applicantId) {
      conditions.push("i.applicant_id = ?");
      params.push(applicantId);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(" AND ")}`;
    }

    query += ` ORDER BY i.scheduled_at ASC, i.scheduled_date ASC`;

    const stmt = params.length > 0 
      ? db.prepare(query).bind(...params)
      : db.prepare(query);

    const interviews = await stmt.all();

    return c.json({
      interviews: interviews.results.map((i: any) => ({
        id: i.id,
        applicantId: i.applicant_id,
        candidateName: i.first_name && i.last_name 
          ? `${i.first_name} ${i.last_name}` 
          : 'Unknown',
        candidateEmail: i.email || '',
        interviewType: i.interview_type,
        scheduledAt: i.scheduled_at || i.scheduled_date,
        status: i.status,
        interviewerNotes: i.interviewer_notes,
        outcome: i.outcome,
        completedDate: i.completed_date,
        createdAt: i.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching interviews:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get single interview
app.get("/interviews/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    const interview = await db.prepare(`
      SELECT 
        i.*,
        a.first_name,
        a.last_name,
        a.email
      FROM interviews i
      LEFT JOIN applicants a ON i.applicant_id = a.id
      WHERE i.id = ?
    `).bind(id).first() as any;

    if (!interview) {
      return c.json({ error: "Interview not found" }, 404);
    }

    return c.json({
      interview: {
        id: interview.id,
        applicantId: interview.applicant_id,
        candidateName: interview.first_name && interview.last_name 
          ? `${interview.first_name} ${interview.last_name}` 
          : 'Unknown',
        candidateEmail: interview.email || '',
        interviewType: interview.interview_type,
        scheduledAt: interview.scheduled_at || interview.scheduled_date,
        status: interview.status,
        interviewerNotes: interview.interviewer_notes,
        outcome: interview.outcome,
        completedDate: interview.completed_date,
        transcript: interview.transcript,
        scores: interview.scores,
        recommendation: interview.recommendation,
        createdAt: interview.created_at
      }
    });
  } catch (error: any) {
    console.error("Error fetching interview:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create interview
app.post("/interviews", zValidator("json", InterviewSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    // Use candidateId if provided, otherwise applicantId
    const applicantId = data.candidateId || data.applicantId;

    const result = await db.prepare(`
      INSERT INTO interviews (
        applicant_id,
        interview_type,
        scheduled_at,
        status,
        interviewer_notes,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, 'scheduled', ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      applicantId,
      data.interviewType,
      data.scheduledAt,
      data.notes || null
    ).run();

    return c.json({ 
      success: true, 
      interviewId: result.meta.last_row_id 
    }, 201);
  } catch (error: any) {
    console.error("Error creating interview:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update interview
app.put("/interviews/:id", zValidator("json", InterviewUpdateSchema), async (c) => {
  try {
    const id = c.req.param("id");
    const data = c.req.valid("json");
    const db = c.env.DB;

    const updates: string[] = [];
    const values: any[] = [];

    if (data.scheduledAt) {
      updates.push("scheduled_at = ?");
      values.push(data.scheduledAt);
    }
    if (data.interviewType) {
      updates.push("interview_type = ?");
      values.push(data.interviewType);
    }
    if (data.notes !== undefined) {
      updates.push("interviewer_notes = ?");
      values.push(data.notes);
    }

    if (updates.length === 0) {
      return c.json({ success: true });
    }

    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    await db.prepare(`
      UPDATE interviews 
      SET ${updates.join(", ")}
      WHERE id = ?
    `).bind(...values).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating interview:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update interview status
app.put("/interviews/:id/status", zValidator("json", z.object({ 
  status: z.enum(['scheduled', 'completed', 'cancelled', 'no_show']),
  notes: z.string().optional(),
  outcome: z.string().optional()
})), async (c) => {
  try {
    const id = c.req.param("id");
    const { status, notes, outcome } = c.req.valid("json");
    const db = c.env.DB;

    const updates = ["status = ?", "updated_at = CURRENT_TIMESTAMP"];
    const params: any[] = [status];

    if (notes) {
      updates.push("interviewer_notes = ?");
      params.push(notes);
    }

    if (outcome) {
      updates.push("outcome = ?");
      params.push(outcome);
    }

    if (status === 'completed') {
      updates.push("completed_date = CURRENT_TIMESTAMP");
    }

    params.push(id);

    await db.prepare(`
      UPDATE interviews 
      SET ${updates.join(", ")}
      WHERE id = ?
    `).bind(...params).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating interview status:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete interview
app.delete("/interviews/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    await db.prepare("DELETE FROM interviews WHERE id = ?").bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting interview:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
