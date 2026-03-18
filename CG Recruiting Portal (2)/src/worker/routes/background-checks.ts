import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const BackgroundCheckSchema = z.object({
  applicantId: z.number(),
  checkType: z.string(),
  dropboxLink: z.string().optional(),
  findings: z.string().optional()
});

// List all background checks
app.get("/background-checks", async (c) => {
  try {
    const db = c.env.DB;
    const status = c.req.query("status");
    
    let query = `
      SELECT 
        b.id,
        b.applicant_id,
        b.check_type,
        b.status,
        b.dropbox_link,
        b.findings,
        b.completed_at,
        b.created_at,
        a.first_name,
        a.last_name,
        a.email
      FROM background_checks b
      LEFT JOIN applicants a ON b.applicant_id = a.id
    `;

    if (status) {
      query += ` WHERE b.status = ?`;
    }

    query += ` ORDER BY b.created_at DESC`;

    const stmt = status 
      ? db.prepare(query).bind(status)
      : db.prepare(query);

    const checks = await stmt.all();

    return c.json({
      checks: checks.results.map((check: any) => ({
        id: check.id,
        applicantId: check.applicant_id,
        candidateName: check.first_name && check.last_name 
          ? `${check.first_name} ${check.last_name}` 
          : 'Unknown',
        candidateEmail: check.email || '',
        checkType: check.check_type,
        status: check.status,
        dropboxLink: check.dropbox_link,
        findings: check.findings,
        completedAt: check.completed_at,
        createdAt: check.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching background checks:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create background check
app.post("/background-checks", zValidator("json", BackgroundCheckSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    const result = await db.prepare(`
      INSERT INTO background_checks (
        applicant_id,
        check_type,
        status,
        dropbox_link,
        findings,
        created_at,
        updated_at
      ) VALUES (?, ?, 'pending', ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      data.applicantId,
      data.checkType,
      data.dropboxLink || null,
      data.findings || null
    ).run();

    return c.json({ 
      success: true, 
      checkId: result.meta.last_row_id 
    }, 201);
  } catch (error: any) {
    console.error("Error creating background check:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update background check status
app.put("/background-checks/:id/status", zValidator("json", z.object({ 
  status: z.enum(['pending', 'in_progress', 'completed', 'failed']),
  findings: z.string().optional(),
  dropboxLink: z.string().optional()
})), async (c) => {
  try {
    const id = c.req.param("id");
    const { status, findings, dropboxLink } = c.req.valid("json");
    const db = c.env.DB;

    const updates: string[] = ["status = ?"];
    const values: any[] = [status];

    if (findings !== undefined) {
      updates.push("findings = ?");
      values.push(findings);
    }
    if (dropboxLink !== undefined) {
      updates.push("dropbox_link = ?");
      values.push(dropboxLink);
    }
    if (status === 'completed') {
      updates.push("completed_at = CURRENT_TIMESTAMP");
    }
    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    await db.prepare(`
      UPDATE background_checks 
      SET ${updates.join(", ")}
      WHERE id = ?
    `).bind(...values).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating background check:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get background checks for specific applicant
app.get("/applicants/:applicantId/background-checks", async (c) => {
  try {
    const applicantId = c.req.param("applicantId");
    const db = c.env.DB;

    const checks = await db.prepare(`
      SELECT 
        id,
        check_type,
        status,
        dropbox_link,
        findings,
        completed_at,
        created_at
      FROM background_checks
      WHERE applicant_id = ?
      ORDER BY created_at DESC
    `).bind(applicantId).all();

    return c.json({
      checks: checks.results.map((check: any) => ({
        id: check.id,
        checkType: check.check_type,
        status: check.status,
        dropboxLink: check.dropbox_link,
        findings: check.findings,
        completedAt: check.completed_at,
        createdAt: check.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching background checks:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete background check
app.delete("/background-checks/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    await db.prepare("DELETE FROM background_checks WHERE id = ?").bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting background check:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
