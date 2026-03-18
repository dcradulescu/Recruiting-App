import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Get interview questions
app.get("/", async (c) => {
  try {
    const db = c.env.DB;
    const type = c.req.query("type"); // phone, video, in_person
    const category = c.req.query("category");

    let query = "SELECT * FROM interview_questions WHERE 1=1";
    const params: any[] = [];

    if (type) {
      query += " AND interview_type = ?";
      params.push(type);
    }

    if (category) {
      query += " AND question_category = ?";
      params.push(category);
    }

    query += " ORDER BY display_order ASC";

    const stmt = db.prepare(query).bind(...params);
    const questions = await stmt.all();

    return c.json({
      questions: questions.results
    });
  } catch (error: any) {
    console.error("Error fetching interview questions:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create custom question
app.post("/", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();

    const result = await db.prepare(`
      INSERT INTO interview_questions (
        question_text,
        question_category,
        interview_type,
        expected_answer_type,
        scoring_criteria,
        weight,
        is_required,
        display_order,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      body.question_text,
      body.question_category,
      body.interview_type,
      body.expected_answer_type || 'text',
      body.scoring_criteria || null,
      body.weight || 1,
      body.is_required ? 1 : 0,
      body.display_order || 0
    ).run();

    return c.json({ 
      success: true, 
      questionId: result.meta.last_row_id 
    }, 201);
  } catch (error: any) {
    console.error("Error creating question:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update question
app.put("/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    const body = await c.req.json();

    const updates: string[] = [];
    const values: any[] = [];

    if (body.question_text !== undefined) {
      updates.push("question_text = ?");
      values.push(body.question_text);
    }
    if (body.question_category !== undefined) {
      updates.push("question_category = ?");
      values.push(body.question_category);
    }
    if (body.weight !== undefined) {
      updates.push("weight = ?");
      values.push(body.weight);
    }
    if (body.is_required !== undefined) {
      updates.push("is_required = ?");
      values.push(body.is_required ? 1 : 0);
    }
    if (body.display_order !== undefined) {
      updates.push("display_order = ?");
      values.push(body.display_order);
    }

    if (updates.length === 0) {
      return c.json({ success: true });
    }

    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    await db.prepare(`
      UPDATE interview_questions 
      SET ${updates.join(", ")}
      WHERE id = ?
    `).bind(...values).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating question:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete question
app.delete("/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    await db.prepare("DELETE FROM interview_questions WHERE id = ?").bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting question:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
