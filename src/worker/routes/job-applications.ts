import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const CreateApplicationSchema = z.object({
  jobId: z.number(),
  candidateId: z.number().optional(),
  candidateType: z.enum(['scraped_candidate', 'employment_application', 'manual']).default('scraped_candidate'),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  source: z.string().optional(),
  sourceUrl: z.string().optional(),
  notes: z.string().optional()
});

const UpdateApplicationSchema = z.object({
  currentStage: z.string().optional(),
  status: z.enum(['active', 'hired', 'rejected', 'withdrawn']).optional(),
  notes: z.string().optional()
});

const AddStageSchema = z.object({
  stageName: z.string(),
  outcome: z.enum(['passed', 'failed', 'pending']).optional(),
  rejectionReason: z.string().optional(),
  notes: z.string().optional()
});

// Get all job applications
app.get("/", async (c) => {
  try {
    const db = c.env.DB;
    const jobId = c.req.query("jobId");
    const currentStage = c.req.query("currentStage");
    const status = c.req.query("status");

    let query = `
      SELECT 
        ja.*,
        j.title as job_title,
        sc.first_name as scraped_first_name,
        sc.last_name as scraped_last_name,
        sc.email as scraped_email,
        sc.phone as scraped_phone,
        ea.first_name as app_first_name,
        ea.last_name as app_last_name,
        ea.email as app_email,
        ea.phone as app_phone
      FROM job_applications ja
      LEFT JOIN jobs j ON ja.job_id = j.id
      LEFT JOIN scraped_candidates sc ON ja.candidate_id = sc.id AND ja.candidate_type = 'scraped_candidate'
      LEFT JOIN employment_applications ea ON ja.candidate_id = ea.id AND ja.candidate_type = 'employment_application'
      WHERE 1=1
    `;
    const bindings: any[] = [];

    if (jobId) {
      query += " AND ja.job_id = ?";
      bindings.push(parseInt(jobId));
    }

    if (currentStage) {
      query += " AND ja.current_stage = ?";
      bindings.push(currentStage);
    }

    if (status) {
      query += " AND ja.status = ?";
      bindings.push(status);
    }

    query += " ORDER BY ja.created_at DESC";

    const result = await db.prepare(query).bind(...bindings).all();

    const applications = result.results.map((row: any) => ({
      id: row.id,
      jobId: row.job_id,
      jobTitle: row.job_title,
      candidateId: row.candidate_id,
      candidateType: row.candidate_type,
      firstName: row.scraped_first_name || row.app_first_name,
      lastName: row.scraped_last_name || row.app_last_name,
      email: row.scraped_email || row.app_email,
      phone: row.scraped_phone || row.app_phone,
      source: row.source,
      sourceUrl: row.source_url,
      applicationDate: row.application_date,
      currentStage: row.current_stage,
      status: row.status,
      notes: row.notes,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));

    return c.json({ applications });

  } catch (error: any) {
    console.error("Error fetching job applications:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get single job application with full funnel history
app.get("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    const application = await db.prepare(`
      SELECT 
        ja.*,
        j.title as job_title,
        sc.first_name as scraped_first_name,
        sc.last_name as scraped_last_name,
        sc.email as scraped_email,
        sc.phone as scraped_phone,
        sc.certifications as scraped_certifications,
        sc.experience_years as scraped_experience,
        ea.first_name as app_first_name,
        ea.last_name as app_last_name,
        ea.email as app_email,
        ea.phone as app_phone,
        ea.application_data as app_data
      FROM job_applications ja
      LEFT JOIN jobs j ON ja.job_id = j.id
      LEFT JOIN scraped_candidates sc ON ja.candidate_id = sc.id AND ja.candidate_type = 'scraped_candidate'
      LEFT JOIN employment_applications ea ON ja.candidate_id = ea.id AND ja.candidate_type = 'employment_application'
      WHERE ja.id = ?
    `).bind(id).first();

    if (!application) {
      return c.json({ error: "Application not found" }, 404);
    }

    // Get funnel stage history
    const stages = await db.prepare(`
      SELECT * FROM candidate_funnel_stages
      WHERE job_application_id = ?
      ORDER BY entered_at ASC
    `).bind(id).all();

    return c.json({
      application: {
        id: application.id,
        jobId: application.job_id,
        jobTitle: application.job_title,
        candidateId: application.candidate_id,
        candidateType: application.candidate_type,
        firstName: application.scraped_first_name || application.app_first_name,
        lastName: application.scraped_last_name || application.app_last_name,
        email: application.scraped_email || application.app_email,
        phone: application.scraped_phone || application.app_phone,
        certifications: application.scraped_certifications,
        experienceYears: application.scraped_experience,
        source: application.source,
        sourceUrl: application.source_url,
        applicationDate: application.application_date,
        currentStage: application.current_stage,
        status: application.status,
        notes: application.notes,
        createdAt: application.created_at,
        updatedAt: application.updated_at
      },
      funnelHistory: stages.results.map((stage: any) => ({
        id: stage.id,
        stageName: stage.stage_name,
        enteredAt: stage.entered_at,
        exitedAt: stage.exited_at,
        outcome: stage.outcome,
        rejectionReason: stage.rejection_reason,
        notes: stage.notes,
        createdBy: stage.created_by,
        createdAt: stage.created_at
      }))
    });

  } catch (error: any) {
    console.error("Error fetching job application:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create new job application
app.post("/", zValidator("json", CreateApplicationSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    // If linking to existing candidate, verify it exists
    if (data.candidateId) {
      const table = data.candidateType === 'scraped_candidate' 
        ? 'scraped_candidates' 
        : 'employment_applications';
      
      const candidate = await db.prepare(
        `SELECT id FROM ${table} WHERE id = ?`
      ).bind(data.candidateId).first();

      if (!candidate) {
        return c.json({ error: "Candidate not found" }, 404);
      }
    }

    // Check if job exists
    const job = await db.prepare("SELECT id FROM jobs WHERE id = ?")
      .bind(data.jobId).first();

    if (!job) {
      return c.json({ error: "Job not found" }, 404);
    }

    // Create job application
    const result = await db.prepare(`
      INSERT INTO job_applications (
        job_id, candidate_id, candidate_type, source, source_url,
        application_date, current_stage, status, notes,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, datetime('now'), 'applied', 'active', ?, datetime('now'), datetime('now'))
    `).bind(
      data.jobId,
      data.candidateId || null,
      data.candidateType,
      data.source || null,
      data.sourceUrl || null,
      data.notes || null
    ).run();

    const applicationId = result.meta.last_row_id as number;

    // Create initial funnel stage entry
    await db.prepare(`
      INSERT INTO candidate_funnel_stages (
        job_application_id, stage_name, entered_at, outcome,
        created_at, updated_at
      ) VALUES (?, 'applied', datetime('now'), 'pending', datetime('now'), datetime('now'))
    `).bind(applicationId).run();

    return c.json({
      success: true,
      applicationId,
      message: "Job application created successfully"
    }, 201);

  } catch (error: any) {
    console.error("Error creating job application:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Import scraped candidate as job applicant
app.post("/import-scraped/:candidateId", async (c) => {
  try {
    const candidateId = parseInt(c.req.param("candidateId"));
    const { jobId, source } = await c.req.json();
    const db = c.env.DB;

    // Verify candidate exists
    const candidate = await db.prepare(
      "SELECT * FROM scraped_candidates WHERE id = ?"
    ).bind(candidateId).first();

    if (!candidate) {
      return c.json({ error: "Candidate not found" }, 404);
    }

    // Verify job exists
    const job = await db.prepare("SELECT id FROM jobs WHERE id = ?")
      .bind(jobId).first();

    if (!job) {
      return c.json({ error: "Job not found" }, 404);
    }

    // Check if already applied to this job
    const existing = await db.prepare(`
      SELECT id FROM job_applications 
      WHERE job_id = ? AND candidate_id = ? AND candidate_type = 'scraped_candidate'
    `).bind(jobId, candidateId).first();

    if (existing) {
      return c.json({ 
        error: "Candidate already applied to this job",
        applicationId: existing.id 
      }, 409);
    }

    // Create job application
    const result = await db.prepare(`
      INSERT INTO job_applications (
        job_id, candidate_id, candidate_type, source, source_url,
        application_date, current_stage, status,
        created_at, updated_at
      ) VALUES (?, ?, 'scraped_candidate', ?, ?, datetime('now'), 'applied', 'active', datetime('now'), datetime('now'))
    `).bind(
      jobId,
      candidateId,
      source || candidate.source,
      candidate.source_url
    ).run();

    const applicationId = result.meta.last_row_id as number;

    // Create initial funnel stage
    await db.prepare(`
      INSERT INTO candidate_funnel_stages (
        job_application_id, stage_name, entered_at, outcome,
        created_at, updated_at
      ) VALUES (?, 'applied', datetime('now'), 'pending', datetime('now'), datetime('now'))
    `).bind(applicationId).run();

    // Update scraped candidate status
    await db.prepare(
      "UPDATE scraped_candidates SET status = 'imported', updated_at = datetime('now') WHERE id = ?"
    ).bind(candidateId).run();

    return c.json({
      success: true,
      applicationId,
      message: "Candidate imported as job applicant"
    }, 201);

  } catch (error: any) {
    console.error("Error importing scraped candidate:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Bulk import scraped candidates to a job
app.post("/bulk-import", async (c) => {
  try {
    const { jobId, candidateIds } = await c.req.json();
    const db = c.env.DB;

    const results = {
      imported: 0,
      skipped: 0,
      errors: [] as string[]
    };

    for (const candidateId of candidateIds) {
      try {
        // Check if already applied
        const existing = await db.prepare(`
          SELECT id FROM job_applications 
          WHERE job_id = ? AND candidate_id = ? AND candidate_type = 'scraped_candidate'
        `).bind(jobId, candidateId).first();

        if (existing) {
          results.skipped++;
          continue;
        }

        // Get candidate info
        const candidate = await db.prepare(
          "SELECT source, source_url FROM scraped_candidates WHERE id = ?"
        ).bind(candidateId).first();

        if (!candidate) {
          results.errors.push(`Candidate ${candidateId} not found`);
          continue;
        }

        // Create application
        const result = await db.prepare(`
          INSERT INTO job_applications (
            job_id, candidate_id, candidate_type, source, source_url,
            application_date, current_stage, status,
            created_at, updated_at
          ) VALUES (?, ?, 'scraped_candidate', ?, ?, datetime('now'), 'applied', 'active', datetime('now'), datetime('now'))
        `).bind(jobId, candidateId, candidate.source, candidate.source_url).run();

        const applicationId = result.meta.last_row_id as number;

        // Create initial stage
        await db.prepare(`
          INSERT INTO candidate_funnel_stages (
            job_application_id, stage_name, entered_at, outcome,
            created_at, updated_at
          ) VALUES (?, 'applied', datetime('now'), 'pending', datetime('now'), datetime('now'))
        `).bind(applicationId).run();

        // Update candidate status
        await db.prepare(
          "UPDATE scraped_candidates SET status = 'imported', updated_at = datetime('now') WHERE id = ?"
        ).bind(candidateId).run();

        results.imported++;

      } catch (error: any) {
        results.errors.push(`Candidate ${candidateId}: ${error.message}`);
      }
    }

    return c.json({
      success: true,
      results,
      message: `Imported ${results.imported} candidates, ${results.skipped} skipped`
    });

  } catch (error: any) {
    console.error("Error bulk importing candidates:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update job application
app.put("/:id", zValidator("json", UpdateApplicationSchema), async (c) => {
  try {
    const id = c.req.param("id");
    const data = c.req.valid("json");
    const db = c.env.DB;

    const updates: string[] = [];
    const bindings: any[] = [];

    if (data.currentStage) {
      updates.push("current_stage = ?");
      bindings.push(data.currentStage);
    }

    if (data.status) {
      updates.push("status = ?");
      bindings.push(data.status);
    }

    if (data.notes !== undefined) {
      updates.push("notes = ?");
      bindings.push(data.notes);
    }

    updates.push("updated_at = datetime('now')");
    bindings.push(id);

    await db.prepare(
      `UPDATE job_applications SET ${updates.join(', ')} WHERE id = ?`
    ).bind(...bindings).run();

    return c.json({
      success: true,
      message: "Application updated successfully"
    });

  } catch (error: any) {
    console.error("Error updating job application:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Add funnel stage to application
app.post("/:id/stages", zValidator("json", AddStageSchema), async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const data = c.req.valid("json");
    const db = c.env.DB;

    // Close previous stage if there is one with pending outcome
    const previousStage = await db.prepare(`
      SELECT id FROM candidate_funnel_stages
      WHERE job_application_id = ? AND exited_at IS NULL
      ORDER BY entered_at DESC
      LIMIT 1
    `).bind(id).first();

    if (previousStage) {
      await db.prepare(`
        UPDATE candidate_funnel_stages
        SET exited_at = datetime('now'), updated_at = datetime('now')
        WHERE id = ?
      `).bind(previousStage.id).run();
    }

    // Create new stage
    await db.prepare(`
      INSERT INTO candidate_funnel_stages (
        job_application_id, stage_name, entered_at, outcome,
        rejection_reason, notes, created_at, updated_at
      ) VALUES (?, ?, datetime('now'), ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      id,
      data.stageName,
      data.outcome || 'pending',
      data.rejectionReason || null,
      data.notes || null
    ).run();

    // Update current stage in application
    await db.prepare(`
      UPDATE job_applications
      SET current_stage = ?, updated_at = datetime('now')
      WHERE id = ?
    `).bind(data.stageName, id).run();

    // If rejected, update application status
    if (data.outcome === 'failed') {
      await db.prepare(`
        UPDATE job_applications
        SET status = 'rejected', updated_at = datetime('now')
        WHERE id = ?
      `).bind(id).run();
    }

    return c.json({
      success: true,
      message: "Funnel stage added successfully"
    });

  } catch (error: any) {
    console.error("Error adding funnel stage:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get funnel analytics for a job
app.get("/analytics/:jobId", async (c) => {
  try {
    const jobId = c.req.param("jobId");
    const db = c.env.DB;

    // Get stage counts
    const stageCounts = await db.prepare(`
      SELECT current_stage, COUNT(*) as count
      FROM job_applications
      WHERE job_id = ? AND status = 'active'
      GROUP BY current_stage
    `).bind(jobId).all();

    // Get source breakdown
    const sourceBreakdown = await db.prepare(`
      SELECT source, COUNT(*) as count
      FROM job_applications
      WHERE job_id = ?
      GROUP BY source
    `).bind(jobId).all();

    // Get rejection points
    const rejectionPoints = await db.prepare(`
      SELECT cfs.stage_name, COUNT(*) as count
      FROM candidate_funnel_stages cfs
      JOIN job_applications ja ON cfs.job_application_id = ja.id
      WHERE ja.job_id = ? AND cfs.outcome = 'failed'
      GROUP BY cfs.stage_name
    `).bind(jobId).all();

    // Get conversion rates
    const totalApplicants = await db.prepare(`
      SELECT COUNT(*) as total FROM job_applications WHERE job_id = ?
    `).bind(jobId).first();

    const hired = await db.prepare(`
      SELECT COUNT(*) as total FROM job_applications 
      WHERE job_id = ? AND status = 'hired'
    `).bind(jobId).first();

    const totalCount = (totalApplicants?.total as number) || 0;
    const hiredCount = (hired?.total as number) || 0;

    return c.json({
      stageCounts: stageCounts.results,
      sourceBreakdown: sourceBreakdown.results,
      rejectionPoints: rejectionPoints.results,
      conversionRate: totalCount > 0 
        ? (hiredCount / totalCount) * 100 
        : 0,
      totalApplicants: totalCount,
      totalHired: hiredCount
    });

  } catch (error: any) {
    console.error("Error fetching analytics:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete job application
app.delete("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    // Delete funnel stages first
    await db.prepare(
      "DELETE FROM candidate_funnel_stages WHERE job_application_id = ?"
    ).bind(id).run();

    // Delete application
    await db.prepare("DELETE FROM job_applications WHERE id = ?").bind(id).run();

    return c.json({
      success: true,
      message: "Application deleted successfully"
    });

  } catch (error: any) {
    console.error("Error deleting job application:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
