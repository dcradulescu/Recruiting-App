import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const DocumentSchema = z.object({
  applicationId: z.number().optional(),
  caregiverId: z.number().optional(),
  clientId: z.number().optional(),
  documentType: z.string(),
  documentName: z.string(),
  fileUrl: z.string(),
  fileSize: z.number().optional(),
  uploadedBy: z.string().optional(),
  description: z.string().optional()
});

// List all documents
app.get("/documents", async (c) => {
  try {
    const db = c.env.DB;
    const applicationId = c.req.query("applicationId");
    const caregiverId = c.req.query("caregiverId");
    const clientId = c.req.query("clientId");
    const status = c.req.query("status");
    
    let query = `
      SELECT 
        d.id,
        d.application_id,
        d.caregiver_id,
        d.client_id,
        d.document_type,
        d.document_name,
        d.file_url,
        d.file_size,
        d.status,
        d.uploaded_by,
        d.description,
        d.uploaded_at,
        d.created_at
      FROM documents d
      WHERE 1=1
    `;

    const params: any[] = [];

    if (applicationId) {
      query += ` AND d.application_id = ?`;
      params.push(applicationId);
    }

    if (caregiverId) {
      query += ` AND d.caregiver_id = ?`;
      params.push(caregiverId);
    }

    if (clientId) {
      query += ` AND d.client_id = ?`;
      params.push(clientId);
    }

    if (status) {
      query += ` AND d.status = ?`;
      params.push(status);
    }

    query += ` ORDER BY d.created_at DESC`;

    const stmt = params.length > 0 
      ? db.prepare(query).bind(...params)
      : db.prepare(query);

    const documents = await stmt.all();

    return c.json({
      documents: documents.results.map((doc: any) => ({
        id: doc.id,
        applicationId: doc.application_id,
        caregiverId: doc.caregiver_id,
        clientId: doc.client_id,
        documentType: doc.document_type,
        documentName: doc.document_name,
        fileUrl: doc.file_url,
        fileSize: doc.file_size,
        status: doc.status,
        uploadedBy: doc.uploaded_by,
        description: doc.description,
        uploadedAt: doc.uploaded_at,
        createdAt: doc.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching documents:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Upload document
app.post("/documents", zValidator("json", DocumentSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    const result = await db.prepare(`
      INSERT INTO documents (
        application_id,
        caregiver_id,
        client_id,
        document_type,
        document_name,
        file_url,
        file_size,
        uploaded_by,
        description,
        status,
        uploaded_at,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      data.applicationId || null,
      data.caregiverId || null,
      data.clientId || null,
      data.documentType,
      data.documentName,
      data.fileUrl,
      data.fileSize || null,
      data.uploadedBy || 'System',
      data.description || null
    ).run();

    return c.json({ 
      success: true, 
      documentId: result.meta.last_row_id 
    }, 201);
  } catch (error: any) {
    console.error("Error uploading document:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update document status
app.put("/documents/:id/status", zValidator("json", z.object({ 
  status: z.enum(['pending', 'approved', 'rejected', 'needs_revision']),
  description: z.string().optional()
})), async (c) => {
  try {
    const id = c.req.param("id");
    const { status, description } = c.req.valid("json");
    const db = c.env.DB;

    const updates: string[] = ["status = ?", "updated_at = CURRENT_TIMESTAMP"];
    const values: any[] = [status];

    if (description !== undefined) {
      updates.push("description = ?");
      values.push(description);
    }

    values.push(id);

    await db.prepare(`
      UPDATE documents 
      SET ${updates.join(", ")}
      WHERE id = ?
    `).bind(...values).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating document:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete document
app.delete("/documents/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    await db.prepare("DELETE FROM documents WHERE id = ?").bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting document:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get documents for specific application
app.get("/applications/:applicationId/documents", async (c) => {
  try {
    const applicationId = c.req.param("applicationId");
    const db = c.env.DB;

    const documents = await db.prepare(`
      SELECT 
        id,
        document_type,
        document_name,
        file_url,
        file_size,
        uploaded_by,
        status,
        description,
        uploaded_at,
        created_at
      FROM documents
      WHERE application_id = ?
      ORDER BY created_at DESC
    `).bind(applicationId).all();

    return c.json({
      documents: documents.results.map((doc: any) => ({
        id: doc.id,
        documentType: doc.document_type,
        documentName: doc.document_name,
        fileUrl: doc.file_url,
        fileSize: doc.file_size,
        uploadedBy: doc.uploaded_by,
        status: doc.status,
        description: doc.description,
        uploadedAt: doc.uploaded_at,
        createdAt: doc.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching documents:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get documents for specific caregiver
app.get("/caregivers/:caregiverId/documents", async (c) => {
  try {
    const caregiverId = c.req.param("caregiverId");
    const db = c.env.DB;

    const documents = await db.prepare(`
      SELECT 
        id,
        document_type,
        document_name,
        file_url,
        file_size,
        uploaded_by,
        status,
        description,
        uploaded_at,
        created_at
      FROM documents
      WHERE caregiver_id = ?
      ORDER BY created_at DESC
    `).bind(caregiverId).all();

    return c.json({
      documents: documents.results.map((doc: any) => ({
        id: doc.id,
        documentType: doc.document_type,
        documentName: doc.document_name,
        fileUrl: doc.file_url,
        fileSize: doc.file_size,
        uploadedBy: doc.uploaded_by,
        status: doc.status,
        description: doc.description,
        uploadedAt: doc.uploaded_at,
        createdAt: doc.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching documents:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
