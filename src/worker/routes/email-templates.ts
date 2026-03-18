import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { authMiddleware } from "@getmocha/users-service/backend";
import { requireAdmin, requireAdminOrRecruiter } from "../lib/role-middleware";

const app = new Hono<{ Bindings: Env }>();

// Apply auth middleware to all routes
app.use("*", authMiddleware);

const EmailTemplateSchema = z.object({
  name: z.string(),
  templateKey: z.string(),
  description: z.string().optional(),
  category: z.string().optional(),
  subjectLine: z.string(),
  htmlContent: z.string(),
  plainTextContent: z.string().optional(),
  variables: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

// Get all email templates (admins and recruiters can view)
app.get("/", async (c) => {
  const authError = await requireAdminOrRecruiter(c);
  if (authError) return authError;
  try {
    const db = c.env.DB;
    const category = c.req.query("category");
    const active = c.req.query("active");

    let query = "SELECT * FROM email_templates WHERE 1=1";
    const params: any[] = [];

    if (category) {
      query += " AND category = ?";
      params.push(category);
    }

    if (active !== undefined) {
      query += " AND is_active = ?";
      params.push(active === 'true' ? 1 : 0);
    }

    query += " ORDER BY category, name";

    const stmt = params.length > 0 
      ? db.prepare(query).bind(...params)
      : db.prepare(query);

    const templates = await stmt.all();

    return c.json({
      templates: templates.results.map((t: any) => ({
        id: t.id,
        name: t.name,
        templateKey: t.template_key,
        description: t.description,
        category: t.category,
        subjectLine: t.subject_line,
        htmlContent: t.html_content,
        plainTextContent: t.plain_text_content,
        variables: t.variables ? JSON.parse(t.variables) : [],
        isActive: Boolean(t.is_active),
        usageCount: t.usage_count,
        lastUsedAt: t.last_used_at,
        createdAt: t.created_at,
        updatedAt: t.updated_at,
      }))
    });
  } catch (error: any) {
    console.error("Error fetching email templates:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get single template (admins and recruiters can view)
app.get("/:id", async (c) => {
  const authError = await requireAdminOrRecruiter(c);
  if (authError) return authError;
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    const template = await db.prepare(`
      SELECT * FROM email_templates WHERE id = ?
    `).bind(id).first() as any;

    if (!template) {
      return c.json({ error: "Template not found" }, 404);
    }

    return c.json({
      template: {
        id: template.id,
        name: template.name,
        templateKey: template.template_key,
        description: template.description,
        category: template.category,
        subjectLine: template.subject_line,
        htmlContent: template.html_content,
        plainTextContent: template.plain_text_content,
        variables: template.variables ? JSON.parse(template.variables) : [],
        isActive: Boolean(template.is_active),
        usageCount: template.usage_count,
        lastUsedAt: template.last_used_at,
        createdAt: template.created_at,
        updatedAt: template.updated_at,
      }
    });
  } catch (error: any) {
    console.error("Error fetching template:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create email template (admin only)
app.post("/", zValidator("json", EmailTemplateSchema), async (c) => {
  const authError = await requireAdmin(c);
  if (authError) return authError;
  try {
    const db = c.env.DB;
    const data = c.req.valid("json");

    const result = await db.prepare(`
      INSERT INTO email_templates (
        name, template_key, description, category,
        subject_line, html_content, plain_text_content,
        variables, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      data.name,
      data.templateKey,
      data.description || null,
      data.category || null,
      data.subjectLine,
      data.htmlContent,
      data.plainTextContent || null,
      data.variables ? JSON.stringify(data.variables) : null,
      data.isActive !== false ? 1 : 0
    ).run();

    return c.json({
      success: true,
      id: result.meta.last_row_id
    }, 201);
  } catch (error: any) {
    console.error("Error creating template:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update email template (admin only)
app.put("/:id", zValidator("json", EmailTemplateSchema), async (c) => {
  const authError = await requireAdmin(c);
  if (authError) return authError;
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    const data = c.req.valid("json");

    await db.prepare(`
      UPDATE email_templates
      SET name = ?, template_key = ?, description = ?,
          category = ?, subject_line = ?, html_content = ?,
          plain_text_content = ?, variables = ?, is_active = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(
      data.name,
      data.templateKey,
      data.description || null,
      data.category || null,
      data.subjectLine,
      data.htmlContent,
      data.plainTextContent || null,
      data.variables ? JSON.stringify(data.variables) : null,
      data.isActive !== false ? 1 : 0,
      id
    ).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating template:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete email template (admin only)
app.delete("/:id", async (c) => {
  const authError = await requireAdmin(c);
  if (authError) return authError;
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    await db.prepare("DELETE FROM email_templates WHERE id = ?")
      .bind(id)
      .run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting template:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Toggle active status (admin only)
app.post("/:id/toggle", async (c) => {
  const authError = await requireAdmin(c);
  if (authError) return authError;
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    await db.prepare(`
      UPDATE email_templates
      SET is_active = NOT is_active,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error toggling template:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Duplicate template (admin only)
app.post("/:id/duplicate", async (c) => {
  const authError = await requireAdmin(c);
  if (authError) return authError;
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    const original = await db.prepare(`
      SELECT * FROM email_templates WHERE id = ?
    `).bind(id).first() as any;

    if (!original) {
      return c.json({ error: "Template not found" }, 404);
    }

    const result = await db.prepare(`
      INSERT INTO email_templates (
        name, template_key, description, category,
        subject_line, html_content, plain_text_content,
        variables, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)
    `).bind(
      `${original.name} (Copy)`,
      `${original.template_key}_copy_${Date.now()}`,
      original.description,
      original.category,
      original.subject_line,
      original.html_content,
      original.plain_text_content,
      original.variables,
    ).run();

    return c.json({
      success: true,
      id: result.meta.last_row_id
    });
  } catch (error: any) {
    console.error("Error duplicating template:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Preview template with variables (admins and recruiters can preview)
app.post("/:id/preview", async (c) => {
  const authError = await requireAdminOrRecruiter(c);
  if (authError) return authError;
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    const { variables } = await c.req.json();

    const template = await db.prepare(`
      SELECT * FROM email_templates WHERE id = ?
    `).bind(id).first() as any;

    if (!template) {
      return c.json({ error: "Template not found" }, 404);
    }

    // Replace variables in HTML and plain text
    let htmlPreview = template.html_content;
    let textPreview = template.plain_text_content || '';

    if (variables && typeof variables === 'object') {
      Object.entries(variables).forEach(([key, value]) => {
        const regex = new RegExp(`{{${key}}}`, 'g');
        htmlPreview = htmlPreview.replace(regex, value as string);
        textPreview = textPreview.replace(regex, value as string);
      });
    }

    return c.json({
      htmlPreview,
      textPreview,
      subjectLine: template.subject_line
    });
  } catch (error: any) {
    console.error("Error previewing template:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Send test email (admins and recruiters can send)
app.post("/:id/test", async (c) => {
  const authError = await requireAdminOrRecruiter(c);
  if (authError) return authError;
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    const { testEmail, variables } = await c.req.json();

    if (!testEmail) {
      return c.json({ error: "Test email address required" }, 400);
    }

    const template = await db.prepare(`
      SELECT * FROM email_templates WHERE id = ?
    `).bind(id).first() as any;

    if (!template) {
      return c.json({ error: "Template not found" }, 404);
    }

    // Replace variables
    let htmlContent = template.html_content;
    if (variables && typeof variables === 'object') {
      Object.entries(variables).forEach(([key, value]) => {
        const regex = new RegExp(`{{${key}}}`, 'g');
        htmlContent = htmlContent.replace(regex, value as string);
      });
    }

    // Send via Resend (if configured)
    if (!c.env.RESEND_API_KEY) {
      return c.json({ error: "Email service not configured" }, 500);
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${c.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Visiting Angels <jobs@scvisitingangels.com>",
        to: [testEmail],
        subject: `[TEST] ${template.subject_line}`,
        html: htmlContent,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json() as { message?: string };
      throw new Error(`Failed to send test email: ${errorData.message || 'Unknown error'}`);
    }

    return c.json({ success: true, message: "Test email sent successfully" });
  } catch (error: any) {
    console.error("Error sending test email:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
