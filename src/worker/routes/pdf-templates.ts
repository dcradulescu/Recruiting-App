import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { PDFTemplateSchema } from "@/shared/pdf-types";

const app = new Hono<{ Bindings: Env }>();

// List all templates
app.get("/pdf-templates", async (c) => {
  try {
    const db = c.env.DB;
    const templates = await db.prepare(
      `SELECT id, name, description, template_type, background_pdf_key, 
              field_mappings, page_dimensions, is_active, created_at, updated_at
       FROM pdf_templates 
       ORDER BY created_at DESC`
    ).all();

    return c.json({
      templates: templates.results.map((t: any) => ({
        ...t,
        fieldMappings: JSON.parse(t.field_mappings),
        pageDimensions: JSON.parse(t.page_dimensions),
        isActive: Boolean(t.is_active)
      }))
    });
  } catch (error: any) {
    console.error("Error listing templates:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get single template
app.get("/pdf-templates/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;
    
    const template = await db.prepare(
      `SELECT id, name, description, template_type, background_pdf_key, 
              field_mappings, page_dimensions, is_active, created_at, updated_at
       FROM pdf_templates 
       WHERE id = ?`
    ).bind(id).first();

    if (!template) {
      return c.json({ error: "Template not found" }, 404);
    }

    return c.json({
      template: {
        ...template,
        fieldMappings: JSON.parse(template.field_mappings as string),
        pageDimensions: JSON.parse(template.page_dimensions as string),
        isActive: Boolean(template.is_active)
      }
    });
  } catch (error: any) {
    console.error("Error getting template:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create template
app.post("/pdf-templates", zValidator("json", PDFTemplateSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    const result = await db.prepare(
      `INSERT INTO pdf_templates 
       (name, description, template_type, background_pdf_key, field_mappings, 
        page_dimensions, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
    ).bind(
      data.name,
      data.description || null,
      data.templateType,
      data.backgroundPdfKey,
      JSON.stringify(data.fieldMappings),
      JSON.stringify(data.pageDimensions),
      data.isActive ? 1 : 0
    ).run();

    const template = await db.prepare(
      `SELECT id, name, description, template_type, background_pdf_key, 
              field_mappings, page_dimensions, is_active, created_at, updated_at
       FROM pdf_templates 
       WHERE id = ?`
    ).bind(result.meta.last_row_id).first();

    if (!template) {
      return c.json({ error: "Template creation failed" }, 500);
    }

    return c.json({
      template: {
        ...template,
        fieldMappings: JSON.parse(template.field_mappings as string),
        pageDimensions: JSON.parse(template.page_dimensions as string),
        isActive: Boolean(template.is_active)
      }
    }, 201);
  } catch (error: any) {
    console.error("Error creating template:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update template
app.put("/pdf-templates/:id", zValidator("json", PDFTemplateSchema), async (c) => {
  try {
    const id = c.req.param("id");
    const data = c.req.valid("json");
    const db = c.env.DB;

    await db.prepare(
      `UPDATE pdf_templates 
       SET name = ?, description = ?, template_type = ?, background_pdf_key = ?, 
           field_mappings = ?, page_dimensions = ?, is_active = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).bind(
      data.name,
      data.description || null,
      data.templateType,
      data.backgroundPdfKey,
      JSON.stringify(data.fieldMappings),
      JSON.stringify(data.pageDimensions),
      data.isActive ? 1 : 0,
      id
    ).run();

    const template = await db.prepare(
      `SELECT id, name, description, template_type, background_pdf_key, 
              field_mappings, page_dimensions, is_active, created_at, updated_at
       FROM pdf_templates 
       WHERE id = ?`
    ).bind(id).first();

    if (!template) {
      return c.json({ error: "Template not found" }, 404);
    }

    return c.json({
      template: {
        ...template,
        fieldMappings: JSON.parse(template.field_mappings as string),
        pageDimensions: JSON.parse(template.page_dimensions as string),
        isActive: Boolean(template.is_active)
      }
    });
  } catch (error: any) {
    console.error("Error updating template:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete template
app.delete("/pdf-templates/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    await db.prepare("DELETE FROM pdf_templates WHERE id = ?").bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting template:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Upload background PDF
app.post("/pdf-templates/upload-background", async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get("file") as File;
    
    if (!file) {
      return c.json({ error: "No file provided" }, 400);
    }

    if (file.type !== "application/pdf") {
      return c.json({ error: "File must be a PDF" }, 400);
    }

    // Generate unique key for R2
    const timestamp = Date.now();
    const key = `pdf-templates/${timestamp}-${file.name}`;

    // Upload to R2
    const buffer = await file.arrayBuffer();
    await c.env.R2_BUCKET.put(key, buffer, {
      httpMetadata: {
        contentType: "application/pdf"
      }
    });

    return c.json({ key, filename: file.name });
  } catch (error: any) {
    console.error("Error uploading PDF:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get background PDF
app.get("/pdf-templates/background/:key{.+}", async (c) => {
  try {
    const key = c.req.param("key");
    const object = await c.env.R2_BUCKET.get(`pdf-templates/${key}`);
    
    if (!object) {
      return c.json({ error: "PDF not found" }, 404);
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    
    return c.body(object.body, { headers });
  } catch (error: any) {
    console.error("Error getting background PDF:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
