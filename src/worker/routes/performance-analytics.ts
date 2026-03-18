import { Hono } from "hono";
import { getFunnelMetrics, getRejectionReasons, getRejectedCandidates } from "../services/performance-analytics";

const app = new Hono<{ Bindings: Env }>();

// Get funnel metrics with date range
app.get("/funnel", async (c) => {
  try {
    const { startDate, endDate } = c.req.query();
    
    const metrics = await getFunnelMetrics(c.env, startDate, endDate);
    
    return c.json(metrics);
  } catch (error: any) {
    console.error("Error getting funnel metrics:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get candidates in a specific stage
app.get("/stage/:stageName", async (c) => {
  try {
    const stageName = c.req.param("stageName");
    const { startDate, endDate } = c.req.query();
    
    const metrics = await getFunnelMetrics(c.env, startDate, endDate);
    const stage = metrics.stages.find(s => s.stage.toLowerCase() === stageName.toLowerCase());
    
    if (!stage) {
      return c.json({ error: "Stage not found" }, 404);
    }
    
    return c.json({
      stage: stage.stage,
      count: stage.count,
      candidates: stage.candidates
    });
  } catch (error: any) {
    console.error("Error getting stage candidates:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get rejection reasons library
app.get("/rejection-reasons", async (c) => {
  try {
    const reasons = await getRejectionReasons(c.env);
    return c.json({ reasons });
  } catch (error: any) {
    console.error("Error getting rejection reasons:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get rejected candidates
app.get("/rejected", async (c) => {
  try {
    const { startDate, endDate } = c.req.query();
    const candidates = await getRejectedCandidates(c.env, startDate, endDate);
    return c.json({ candidates });
  } catch (error: any) {
    console.error("Error getting rejected candidates:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Reject a candidate
app.post("/reject", async (c) => {
  try {
    const { candidateId, candidateType, reasonCode, customNotes } = await c.req.json();
    const db = c.env.DB;
    
    // Get rejection reason details
    const reason = await db.prepare(`
      SELECT * FROM rejection_reasons WHERE reason_code = ?
    `).bind(reasonCode).first();
    
    if (!reason) {
      return c.json({ error: "Invalid rejection reason code" }, 400);
    }
    
    const rejectionText = customNotes || reason.reason_description;
    const now = new Date().toISOString();
    
    // Update the candidate/applicant
    if (candidateType === 'candidate') {
      await db.prepare(`
        UPDATE candidates 
        SET rejected_at = ?, rejection_reason = ?, pipeline_stage = 'rejected'
        WHERE id = ?
      `).bind(now, rejectionText, candidateId).run();
      
      // Record in history
      await db.prepare(`
        INSERT INTO pipeline_stage_history (candidate_id, from_stage, to_stage, notes, created_at)
        SELECT pipeline_stage, 'rejected', ?, ? FROM candidates WHERE id = ?
      `).bind(rejectionText, now, candidateId).run();
    } else {
      await db.prepare(`
        UPDATE applicants 
        SET rejected_at = ?, rejection_reason = ?, pipeline_stage = 'rejected'
        WHERE id = ?
      `).bind(now, rejectionText, candidateId).run();
      
      // Record in history
      await db.prepare(`
        INSERT INTO pipeline_stage_history (applicant_id, from_stage, to_stage, notes, created_at)
        SELECT pipeline_stage, 'rejected', ?, ? FROM applicants WHERE id = ?
      `).bind(rejectionText, now, candidateId).run();
    }
    
    // TODO: Send rejection email using email template from reason.email_template
    
    return c.json({ 
      success: true,
      message: "Candidate rejected successfully" 
    });
  } catch (error: any) {
    console.error("Error rejecting candidate:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update candidate pipeline stage
app.post("/update-stage", async (c) => {
  try {
    const { candidateId, candidateType, stage, notes } = await c.req.json();
    const db = c.env.DB;
    const now = new Date().toISOString();
    
    // Map stage to timestamp field
    const stageFieldMap: Record<string, string> = {
      'contact': 'contacted_at',
      'application': 'application_completed_at',
      'interview1': 'interview1_completed_at',
      'background_check': 'background_check_completed_at',
      'interview2': 'interview2_completed_at',
      'hired': 'hired_at'
    };
    
    const timestampField = stageFieldMap[stage];
    if (!timestampField) {
      return c.json({ error: "Invalid stage" }, 400);
    }
    
    if (candidateType === 'candidate') {
      await db.prepare(`
        UPDATE candidates 
        SET pipeline_stage = ?, ${timestampField} = ?
        WHERE id = ?
      `).bind(stage, now, candidateId).run();
      
      await db.prepare(`
        INSERT INTO pipeline_stage_history (candidate_id, to_stage, notes, created_at)
        VALUES (?, ?, ?, ?)
      `).bind(candidateId, stage, notes || '', now).run();
    } else {
      await db.prepare(`
        UPDATE applicants 
        SET pipeline_stage = ?, ${timestampField} = ?
        WHERE id = ?
      `).bind(stage, now, candidateId).run();
      
      await db.prepare(`
        INSERT INTO pipeline_stage_history (applicant_id, to_stage, notes, created_at)
        VALUES (?, ?, ?, ?)
      `).bind(candidateId, stage, notes || '', now).run();
    }
    
    return c.json({ 
      success: true,
      message: "Stage updated successfully" 
    });
  } catch (error: any) {
    console.error("Error updating stage:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
