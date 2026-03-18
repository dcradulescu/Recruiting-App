import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Get all interview questions (admin view)
app.get("/", async (c) => {
  try {
    const db = c.env.DB;
    const interviewType = c.req.query("interview_type");
    const category = c.req.query("category");
    
    let query = `
      SELECT * FROM interview_questions
      WHERE 1=1
    `;
    const params: any[] = [];

    if (interviewType) {
      query += ` AND interview_type = ?`;
      params.push(interviewType);
    }

    if (category) {
      query += ` AND question_category = ?`;
      params.push(category);
    }

    query += ` ORDER BY display_order, id`;

    const questions = await db.prepare(query).bind(...params).all();

    return c.json({ questions: questions.results });
  } catch (error: any) {
    console.error("Error fetching interview questions:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create interview question
app.post("/", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();

    const result = await db.prepare(`
      INSERT INTO interview_questions (
        question_text, question_category, interview_type,
        expected_answer_type, scoring_criteria, weight,
        is_required, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      body.questionText,
      body.questionCategory,
      body.interviewType,
      body.expectedAnswerType || 'text',
      body.scoringCriteria || null,
      body.weight || 1,
      body.isRequired ? 1 : 0,
      body.displayOrder || 0
    ).run();

    return c.json({ 
      success: true, 
      id: result.meta.last_row_id 
    }, 201);
  } catch (error: any) {
    console.error("Error creating interview question:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update interview question
app.put("/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    const body = await c.req.json();

    await db.prepare(`
      UPDATE interview_questions
      SET question_text = ?, question_category = ?, interview_type = ?,
          expected_answer_type = ?, scoring_criteria = ?, weight = ?,
          is_required = ?, display_order = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(
      body.questionText,
      body.questionCategory,
      body.interviewType,
      body.expectedAnswerType || 'text',
      body.scoringCriteria || null,
      body.weight || 1,
      body.isRequired ? 1 : 0,
      body.displayOrder || 0,
      id
    ).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating interview question:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete interview question
app.delete("/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    await db.prepare("DELETE FROM interview_questions WHERE id = ?")
      .bind(id)
      .run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting interview question:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Bulk reorder questions
app.post("/reorder", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();

    for (const item of body.items) {
      await db.prepare(`
        UPDATE interview_questions
        SET display_order = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).bind(item.order, item.id).run();
    }

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error reordering questions:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
