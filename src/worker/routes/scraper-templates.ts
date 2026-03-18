import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Get all scraper templates
app.get("/scraper-templates", async (c) => {
  try {
    const db = c.env.DB;
    const result = await db.prepare(`
      SELECT * FROM scraper_templates 
      WHERE is_active = 1
      ORDER BY usage_count DESC, name ASC
    `).all();

    return c.json({ templates: result.results || [] });
  } catch (error: any) {
    console.error("Error fetching scraper templates:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get single template
app.get("/scraper-templates/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    
    const result = await db.prepare(
      "SELECT * FROM scraper_templates WHERE id = ?"
    ).bind(id).first();

    if (!result) {
      return c.json({ error: "Template not found" }, 404);
    }

    return c.json({ template: result });
  } catch (error: any) {
    console.error("Error fetching template:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create new template
app.post("/scraper-templates", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();
    const { 
      name, 
      platform_type, 
      description, 
      field_mappings, 
      extraction_prompts,
      css_selectors 
    } = body;

    if (!name || !platform_type || !field_mappings) {
      return c.json({ 
        error: "name, platform_type, and field_mappings are required" 
      }, 400);
    }

    const result = await db.prepare(`
      INSERT INTO scraper_templates (
        name, platform_type, description, field_mappings, 
        extraction_prompts, css_selectors, is_active, usage_count,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, 1, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      name,
      platform_type,
      description || null,
      JSON.stringify(field_mappings),
      extraction_prompts ? JSON.stringify(extraction_prompts) : null,
      css_selectors ? JSON.stringify(css_selectors) : null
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

// Update template
app.put("/scraper-templates/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    const body = await c.req.json();

    const updates: string[] = [];
    const values: any[] = [];

    if (body.name) {
      updates.push("name = ?");
      values.push(body.name);
    }
    if (body.platform_type) {
      updates.push("platform_type = ?");
      values.push(body.platform_type);
    }
    if (body.description !== undefined) {
      updates.push("description = ?");
      values.push(body.description);
    }
    if (body.field_mappings) {
      updates.push("field_mappings = ?");
      values.push(JSON.stringify(body.field_mappings));
    }
    if (body.extraction_prompts) {
      updates.push("extraction_prompts = ?");
      values.push(JSON.stringify(body.extraction_prompts));
    }
    if (body.css_selectors) {
      updates.push("css_selectors = ?");
      values.push(JSON.stringify(body.css_selectors));
    }
    if (body.is_active !== undefined) {
      updates.push("is_active = ?");
      values.push(body.is_active ? 1 : 0);
    }

    if (updates.length === 0) {
      return c.json({ error: "No fields to update" }, 400);
    }

    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    await db.prepare(`
      UPDATE scraper_templates 
      SET ${updates.join(", ")}
      WHERE id = ?
    `).bind(...values).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating template:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Increment usage count
app.post("/scraper-templates/:id/use", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    await db.prepare(`
      UPDATE scraper_templates 
      SET usage_count = usage_count + 1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error incrementing usage:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete template
app.delete("/scraper-templates/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    await db.prepare(
      "DELETE FROM scraper_templates WHERE id = ?"
    ).bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting template:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
