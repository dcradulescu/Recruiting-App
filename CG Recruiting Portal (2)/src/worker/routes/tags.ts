import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const CreateTagSchema = z.object({
  name: z.string(),
  color: z.string().optional(),
  description: z.string().optional()
});

const AssignTagSchema = z.object({
  candidateId: z.number(),
  tagId: z.number()
});

// Create tag
app.post("/", zValidator("json", CreateTagSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    const result = await db.prepare(`
      INSERT INTO candidate_tags (
        name,
        color,
        description,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      data.name,
      data.color || '#3b82f6',
      data.description || null
    ).run();

    return c.json({
      success: true,
      tagId: result.meta.last_row_id
    }, 201);
  } catch (error: any) {
    console.error("Error creating tag:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get all tags
app.get("/", async (c) => {
  try {
    const db = c.env.DB;

    const tags = await db.prepare(`
      SELECT 
        ct.*,
        COUNT(cta.id) as usage_count
      FROM candidate_tags ct
      LEFT JOIN candidate_tag_assignments cta ON cta.tag_id = ct.id
      GROUP BY ct.id
      ORDER BY ct.name
    `).all();

    return c.json({
      tags: tags.results
    });
  } catch (error: any) {
    console.error("Error fetching tags:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Assign tag to candidate
app.post("/assign", zValidator("json", AssignTagSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;
    const userId = c.req.header('X-User-ID') || 'system';

    // Check if already assigned
    const existing = await db.prepare(`
      SELECT id FROM candidate_tag_assignments
      WHERE candidate_id = ? AND tag_id = ?
    `).bind(data.candidateId, data.tagId).first();

    if (existing) {
      return c.json({ error: "Tag already assigned" }, 400);
    }

    await db.prepare(`
      INSERT INTO candidate_tag_assignments (
        candidate_id,
        tag_id,
        assigned_by,
        assigned_at,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      data.candidateId,
      data.tagId,
      userId
    ).run();

    return c.json({ success: true }, 201);
  } catch (error: any) {
    console.error("Error assigning tag:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Remove tag from candidate
app.delete("/assign/:candidateId/:tagId", async (c) => {
  try {
    const candidateId = c.req.param("candidateId");
    const tagId = c.req.param("tagId");
    const db = c.env.DB;

    await db.prepare(`
      DELETE FROM candidate_tag_assignments
      WHERE candidate_id = ? AND tag_id = ?
    `).bind(candidateId, tagId).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error removing tag:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get candidate's tags
app.get("/candidate/:candidateId", async (c) => {
  try {
    const candidateId = c.req.param("candidateId");
    const db = c.env.DB;

    const tags = await db.prepare(`
      SELECT ct.*, cta.assigned_at, cta.assigned_by
      FROM candidate_tags ct
      JOIN candidate_tag_assignments cta ON cta.tag_id = ct.id
      WHERE cta.candidate_id = ?
      ORDER BY cta.assigned_at DESC
    `).bind(candidateId).all();

    return c.json({
      tags: tags.results
    });
  } catch (error: any) {
    console.error("Error fetching candidate tags:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update tag
app.put("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const data = await c.req.json();
    const db = c.env.DB;

    await db.prepare(`
      UPDATE candidate_tags
      SET 
        name = ?,
        color = ?,
        description = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(
      data.name,
      data.color,
      data.description || null,
      id
    ).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating tag:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete tag
app.delete("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    // Delete assignments first
    await db.prepare(`
      DELETE FROM candidate_tag_assignments WHERE tag_id = ?
    `).bind(id).run();

    // Delete tag
    await db.prepare(`
      DELETE FROM candidate_tags WHERE id = ?
    `).bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting tag:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
