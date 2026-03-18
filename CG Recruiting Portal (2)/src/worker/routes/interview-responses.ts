import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Get responses for an interview
app.get("/:interviewId", async (c) => {
  try {
    const db = c.env.DB;
    const interviewId = c.req.param("interviewId");

    const responses = await db.prepare(`
      SELECT 
        ir.*,
        iq.question_text,
        iq.question_category,
        iq.weight
      FROM interview_responses ir
      JOIN interview_questions iq ON ir.question_id = iq.id
      WHERE ir.interview_id = ?
      ORDER BY iq.display_order ASC
    `).bind(interviewId).all();

    return c.json({
      responses: responses.results
    });
  } catch (error: any) {
    console.error("Error fetching interview responses:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Save interview responses (batch)
app.post("/", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();
    const { interviewId, responses } = body;

    if (!interviewId || !responses || !Array.isArray(responses)) {
      return c.json({ error: "Invalid request body" }, 400);
    }

    // Delete existing responses for this interview
    await db.prepare("DELETE FROM interview_responses WHERE interview_id = ?")
      .bind(interviewId)
      .run();

    // Insert new responses
    for (const response of responses) {
      if (response.response_text || response.score > 0) {
        await db.prepare(`
          INSERT INTO interview_responses (
            interview_id,
            question_id,
            response_text,
            score,
            notes,
            created_at,
            updated_at
          ) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        `).bind(
          interviewId,
          response.question_id,
          response.response_text || null,
          response.score || 0,
          response.notes || null
        ).run();
      }
    }

    return c.json({ success: true }, 201);
  } catch (error: any) {
    console.error("Error saving interview responses:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update single response
app.put("/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    const body = await c.req.json();

    const updates: string[] = [];
    const values: any[] = [];

    if (body.response_text !== undefined) {
      updates.push("response_text = ?");
      values.push(body.response_text);
    }
    if (body.score !== undefined) {
      updates.push("score = ?");
      values.push(body.score);
    }
    if (body.notes !== undefined) {
      updates.push("notes = ?");
      values.push(body.notes);
    }

    if (updates.length === 0) {
      return c.json({ success: true });
    }

    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    await db.prepare(`
      UPDATE interview_responses 
      SET ${updates.join(", ")}
      WHERE id = ?
    `).bind(...values).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating response:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
