import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Get application by email
app.get("/application", async (c) => {
  try {
    const email = c.req.query("email");
    
    if (!email) {
      return c.json({ error: "Email parameter required" }, 400);
    }

    // Try to find in applications table first (new applications)
    const applicationResult = await c.env.DB.prepare(`
      SELECT 
        a.id,
        a.applicant_id,
        a.application_data,
        a.submitted_at,
        a.pdf_url,
        a.recording_url,
        a.transcript_url,
        a.dropbox_pdf_url,
        a.dropbox_recording_url,
        a.dropbox_transcript_url,
        ap.status,
        ap.first_name,
        ap.last_name,
        ap.email,
        ap.phone
      FROM applications a
      LEFT JOIN applicants ap ON a.applicant_id = ap.id
      WHERE ap.email = ?
      ORDER BY a.submitted_at DESC
      LIMIT 1
    `).bind(email).first();

    if (applicationResult) {
      return c.json({ 
        application: applicationResult,
        found: true 
      });
    }

    // Try scraped_candidates table (from job board scraping)
    const candidateResult = await c.env.DB.prepare(`
      SELECT 
        id,
        candidate_id,
        first_name,
        last_name,
        email,
        phone_mobile,
        city,
        state,
        ats_status,
        years_experience,
        is_cna,
        cpr_certified,
        bls_certified,
        specializations,
        profile_url,
        created_at
      FROM scraped_candidates
      WHERE email = ?
      ORDER BY created_at DESC
      LIMIT 1
    `).bind(email).first();

    if (candidateResult) {
      return c.json({ 
        candidate: candidateResult,
        found: true 
      });
    }

    return c.json({ 
      found: false,
      message: "No application found with this email address" 
    }, 404);
  } catch (error: any) {
    console.error("Error fetching application:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get interviews by email
app.get("/interviews", async (c) => {
  try {
    const email = c.req.query("email");
    
    if (!email) {
      return c.json({ error: "Email parameter required" }, 400);
    }

    const interviews = await c.env.DB.prepare(`
      SELECT 
        i.id,
        i.interview_type,
        i.scheduled_at,
        i.completed_date,
        i.status,
        i.interviewer_notes
      FROM interviews i
      LEFT JOIN applicants ap ON i.applicant_id = ap.id
      WHERE ap.email = ?
      ORDER BY i.scheduled_at DESC
    `).bind(email).all();

    return c.json({ interviews: interviews.results || [] });
  } catch (error: any) {
    console.error("Error fetching interviews:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get documents by email
app.get("/documents", async (c) => {
  try {
    const email = c.req.query("email");
    
    if (!email) {
      return c.json({ error: "Email parameter required" }, 400);
    }

    // Get documents from documents table
    const documents = await c.env.DB.prepare(`
      SELECT 
        d.id,
        d.document_type,
        d.document_name,
        d.file_url,
        d.uploaded_at
      FROM documents d
      LEFT JOIN applications a ON d.application_id = a.id
      LEFT JOIN applicants ap ON a.applicant_id = ap.id
      WHERE ap.email = ?
      ORDER BY d.uploaded_at DESC
    `).bind(email).all();

    return c.json({ documents: documents.results || [] });
  } catch (error: any) {
    console.error("Error fetching documents:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get hiring stage progress
app.get("/progress", async (c) => {
  try {
    const email = c.req.query("email");
    
    if (!email) {
      return c.json({ error: "Email parameter required" }, 400);
    }

    // Get current status from applicants table
    const applicant = await c.env.DB.prepare(`
      SELECT status, created_at, updated_at
      FROM applicants
      WHERE email = ?
      LIMIT 1
    `).bind(email).first();

    if (!applicant) {
      return c.json({ error: "Application not found" }, 404);
    }

    // Map status to stage index
    const statusToStage: Record<string, number> = {
      "application": 0,
      "screening": 1,
      "interview": 2,
      "interviewing": 2,
      "background": 3,
      "offer": 4,
      "hired": 5,
      "onboarding": 5
    };

    const status = applicant.status as string | undefined;
    const currentStage = statusToStage[status?.toLowerCase() || "application"] || 0;

    return c.json({ 
      status: applicant.status,
      currentStage,
      createdAt: applicant.created_at,
      updatedAt: applicant.updated_at
    });
  } catch (error: any) {
    console.error("Error fetching progress:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
