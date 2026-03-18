import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

// Onboarding uses caregiver_requirements and caregiver_documents tables
// since there's no dedicated onboarding_tasks table

const OnboardingTaskSchema = z.object({
  caregiverId: z.number(),
  requirementType: z.string(),
  requirementName: z.string(),
  notes: z.string().optional(),
  expirationDate: z.string().optional()
});

// Get onboarding status for a caregiver (combining requirements and documents)
app.get("/onboarding/:caregiverId", async (c) => {
  try {
    const caregiverId = c.req.param("caregiverId");
    const db = c.env.DB;

    // Get requirements
    const requirements = await db.prepare(`
      SELECT 
        id,
        requirement_type,
        requirement_name,
        status,
        completion_date,
        expiration_date,
        result,
        file_url,
        notes,
        created_at
      FROM caregiver_requirements
      WHERE caregiver_id = ?
      ORDER BY created_at ASC
    `).bind(caregiverId).all();

    // Get documents
    const documents = await db.prepare(`
      SELECT 
        id,
        document_type,
        document_name,
        file_url,
        uploaded_at,
        created_at
      FROM caregiver_documents
      WHERE caregiver_id = ?
      ORDER BY created_at ASC
    `).bind(caregiverId).all();

    // Get certifications
    const certifications = await db.prepare(`
      SELECT 
        id,
        certification_type,
        certification_name,
        license_number,
        state,
        is_active,
        issue_date,
        expiration_date,
        file_url,
        created_at
      FROM caregiver_certifications
      WHERE caregiver_id = ?
      ORDER BY created_at ASC
    `).bind(caregiverId).all();

    // Get training records
    const training = await db.prepare(`
      SELECT 
        id,
        training_module,
        training_category,
        status,
        completion_date,
        expiration_date,
        certificate_url,
        created_at
      FROM training_records
      WHERE caregiver_id = ?
      ORDER BY created_at ASC
    `).bind(caregiverId).all();

    // Calculate completion percentage
    const totalTasks = requirements.results.length + documents.results.length + 
                       certifications.results.length + training.results.length;
    
    const completedReqs = requirements.results.filter((r: any) => r.status === 'completed' || r.status === 'passed').length;
    const completedTraining = training.results.filter((t: any) => t.status === 'completed').length;
    const completedTasks = completedReqs + documents.results.length + 
                          certifications.results.length + completedTraining;
    
    const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return c.json({
      caregiverId: parseInt(caregiverId),
      completionPercentage,
      requirements: requirements.results.map((r: any) => ({
        id: r.id,
        type: 'requirement',
        requirementType: r.requirement_type,
        name: r.requirement_name,
        status: r.status,
        completionDate: r.completion_date,
        expirationDate: r.expiration_date,
        result: r.result,
        fileUrl: r.file_url,
        notes: r.notes,
        createdAt: r.created_at
      })),
      documents: documents.results.map((d: any) => ({
        id: d.id,
        type: 'document',
        documentType: d.document_type,
        name: d.document_name,
        status: 'completed',
        fileUrl: d.file_url,
        uploadedAt: d.uploaded_at,
        createdAt: d.created_at
      })),
      certifications: certifications.results.map((c: any) => ({
        id: c.id,
        type: 'certification',
        certificationType: c.certification_type,
        name: c.certification_name,
        status: c.is_active ? 'active' : 'expired',
        licenseNumber: c.license_number,
        state: c.state,
        issueDate: c.issue_date,
        expirationDate: c.expiration_date,
        fileUrl: c.file_url,
        createdAt: c.created_at
      })),
      training: training.results.map((t: any) => ({
        id: t.id,
        type: 'training',
        trainingModule: t.training_module,
        name: t.training_module,
        category: t.training_category,
        status: t.status,
        completionDate: t.completion_date,
        expirationDate: t.expiration_date,
        certificateUrl: t.certificate_url,
        createdAt: t.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching onboarding status:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Add a requirement task
app.post("/onboarding/requirements", zValidator("json", OnboardingTaskSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    const result = await db.prepare(`
      INSERT INTO caregiver_requirements (
        caregiver_id,
        requirement_type,
        requirement_name,
        status,
        expiration_date,
        notes,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, 'pending', ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      data.caregiverId,
      data.requirementType,
      data.requirementName,
      data.expirationDate || null,
      data.notes || null
    ).run();

    return c.json({ 
      success: true, 
      requirementId: result.meta.last_row_id 
    }, 201);
  } catch (error: any) {
    console.error("Error creating requirement:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update a requirement status
app.put("/onboarding/requirements/:id", zValidator("json", z.object({ 
  status: z.enum(['pending', 'in_progress', 'completed', 'passed', 'failed', 'expired']),
  result: z.string().optional(),
  fileUrl: z.string().optional(),
  notes: z.string().optional()
})), async (c) => {
  try {
    const id = c.req.param("id");
    const data = c.req.valid("json");
    const db = c.env.DB;

    const updates: string[] = ["status = ?"];
    const values: any[] = [data.status];

    if (data.result !== undefined) {
      updates.push("result = ?");
      values.push(data.result);
    }
    if (data.fileUrl !== undefined) {
      updates.push("file_url = ?");
      values.push(data.fileUrl);
    }
    if (data.notes !== undefined) {
      updates.push("notes = ?");
      values.push(data.notes);
    }
    if (data.status === 'completed' || data.status === 'passed') {
      updates.push("completion_date = CURRENT_TIMESTAMP");
    }

    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    await db.prepare(`
      UPDATE caregiver_requirements 
      SET ${updates.join(", ")}
      WHERE id = ?
    `).bind(...values).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating requirement:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Initialize standard onboarding requirements for a new caregiver
app.post("/onboarding/:caregiverId/initialize", async (c) => {
  try {
    const caregiverId = parseInt(c.req.param("caregiverId"));
    const db = c.env.DB;

    const standardRequirements = [
      { type: 'documentation', name: 'Complete I-9 Form' },
      { type: 'documentation', name: 'Submit W-4 Tax Form' },
      { type: 'payroll', name: 'Direct Deposit Setup' },
      { type: 'hr', name: 'Emergency Contact Information' },
      { type: 'documentation', name: 'Sign Employee Handbook' },
      { type: 'health', name: 'TB Test Results' },
      { type: 'background', name: 'Background Check Clearance' },
      { type: 'training', name: 'Complete HIPAA Training' },
      { type: 'training', name: 'Complete Safety Training' },
      { type: 'equipment', name: 'Uniform Distribution' }
    ];

    for (const req of standardRequirements) {
      await db.prepare(`
        INSERT INTO caregiver_requirements (
          caregiver_id,
          requirement_type,
          requirement_name,
          status,
          created_at,
          updated_at
        ) VALUES (?, ?, ?, 'pending', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `).bind(caregiverId, req.type, req.name).run();
    }

    return c.json({ 
      success: true, 
      requirementsCreated: standardRequirements.length 
    });
  } catch (error: any) {
    console.error("Error initializing onboarding:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get all pending onboarding across caregivers
app.get("/onboarding", async (c) => {
  try {
    const db = c.env.DB;
    
    const requirements = await db.prepare(`
      SELECT 
        r.id,
        r.caregiver_id,
        r.requirement_type,
        r.requirement_name,
        r.status,
        r.created_at,
        c.first_name,
        c.last_name,
        c.email
      FROM caregiver_requirements r
      LEFT JOIN caregivers c ON r.caregiver_id = c.id
      WHERE r.status IN ('pending', 'in_progress')
      ORDER BY r.created_at ASC
    `).all();

    return c.json({
      pendingRequirements: requirements.results.map((r: any) => ({
        id: r.id,
        caregiverId: r.caregiver_id,
        caregiverName: r.first_name && r.last_name 
          ? `${r.first_name} ${r.last_name}` 
          : 'Unknown',
        caregiverEmail: r.email || '',
        requirementType: r.requirement_type,
        requirementName: r.requirement_name,
        status: r.status,
        createdAt: r.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching pending onboarding:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
