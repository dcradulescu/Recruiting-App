import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Get evaluation for an interview
app.get("/:interviewId", async (c) => {
  try {
    const db = c.env.DB;
    const interviewId = c.req.param("interviewId");

    const evaluation = await db.prepare(`
      SELECT * FROM interview_evaluations
      WHERE interview_id = ?
      LIMIT 1
    `).bind(interviewId).first();

    return c.json({
      evaluation: evaluation || null
    });
  } catch (error: any) {
    console.error("Error fetching interview evaluation:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create or update evaluation
app.post("/", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();

    // Check if evaluation already exists
    const existing = await db.prepare("SELECT id FROM interview_evaluations WHERE interview_id = ?")
      .bind(body.interviewId)
      .first();

    if (existing) {
      // Update existing
      await db.prepare(`
        UPDATE interview_evaluations
        SET
          overall_score = ?,
          communication_score = ?,
          experience_score = ?,
          culture_fit_score = ?,
          professionalism_score = ?,
          recommendation = ?,
          strengths = ?,
          concerns = ?,
          next_steps = ?,
          evaluated_by = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE interview_id = ?
      `).bind(
        body.overallScore,
        body.communicationScore,
        body.experienceScore,
        body.cultureFitScore,
        body.professionalismScore,
        body.recommendation,
        body.strengths || null,
        body.concerns || null,
        body.nextSteps || null,
        body.evaluatedBy || 'System',
        body.interviewId
      ).run();

      return c.json({ success: true, id: existing.id });
    } else {
      // Insert new
      const result = await db.prepare(`
        INSERT INTO interview_evaluations (
          interview_id,
          overall_score,
          communication_score,
          experience_score,
          culture_fit_score,
          professionalism_score,
          recommendation,
          strengths,
          concerns,
          next_steps,
          evaluated_by,
          created_at,
          updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `).bind(
        body.interviewId,
        body.overallScore,
        body.communicationScore,
        body.experienceScore,
        body.cultureFitScore,
        body.professionalismScore,
        body.recommendation,
        body.strengths || null,
        body.concerns || null,
        body.nextSteps || null,
        body.evaluatedBy || 'System'
      ).run();

      return c.json({ 
        success: true, 
        id: result.meta.last_row_id 
      }, 201);
    }
  } catch (error: any) {
    console.error("Error saving interview evaluation:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
