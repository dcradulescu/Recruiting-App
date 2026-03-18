import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Get all automation rules
app.get("/", async (c) => {
  try {
    const db = c.env.DB;
    
    const rules = await db.prepare(`
      SELECT * FROM automation_rules
      ORDER BY priority DESC, name
    `).all();

    return c.json({ rules: rules.results });
  } catch (error: any) {
    console.error("Error fetching automation rules:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create automation rule
app.post("/", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();

    const result = await db.prepare(`
      INSERT INTO automation_rules (
        name, description, trigger_type, trigger_condition,
        action_type, action_config, is_active, priority
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      body.name,
      body.description || null,
      body.triggerType,
      body.triggerCondition ? JSON.stringify(body.triggerCondition) : null,
      body.actionType,
      body.actionConfig ? JSON.stringify(body.actionConfig) : null,
      body.isActive ? 1 : 0,
      body.priority || 0
    ).run();

    return c.json({ 
      success: true, 
      id: result.meta.last_row_id 
    }, 201);
  } catch (error: any) {
    console.error("Error creating automation rule:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update automation rule
app.put("/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    const body = await c.req.json();

    await db.prepare(`
      UPDATE automation_rules
      SET name = ?, description = ?, trigger_type = ?,
          trigger_condition = ?, action_type = ?, action_config = ?,
          is_active = ?, priority = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(
      body.name,
      body.description || null,
      body.triggerType,
      body.triggerCondition ? JSON.stringify(body.triggerCondition) : null,
      body.actionType,
      body.actionConfig ? JSON.stringify(body.actionConfig) : null,
      body.isActive ? 1 : 0,
      body.priority || 0,
      id
    ).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating automation rule:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete automation rule
app.delete("/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    await db.prepare("DELETE FROM automation_rules WHERE id = ?")
      .bind(id)
      .run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting automation rule:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Toggle rule active status
app.post("/:id/toggle", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    await db.prepare(`
      UPDATE automation_rules
      SET is_active = NOT is_active,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error toggling automation rule:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
