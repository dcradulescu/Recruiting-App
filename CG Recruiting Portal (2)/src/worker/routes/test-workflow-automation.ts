/**
 * Test endpoint for workflow automation system
 * Simulates the complete flow: candidate creation → status assignment → workflow trigger → email sending
 */

import { Hono } from "hono";
import { StatusManager } from "../services/status-manager";
import { WorkflowProcessor } from "../services/workflow-processor";

const app = new Hono<{ Bindings: Env }>();

/**
 * Test the complete workflow automation
 */
app.post("/run", async (c) => {
  try {
    const results: any = {
      step1_workflows_initialized: false,
      step2_test_candidate_created: false,
      step3_status_assigned: false,
      step4_workflow_triggered: false,
      step5_workflow_processed: false,
      test_candidate_id: null,
      workflow_execution_id: null,
      emails_sent: [],
      errors: []
    };

    // Step 1: Initialize status workflows (if not already done)
    try {
      const { initializeStatusWorkflows } = await import("../services/workflow-templates");
      await initializeStatusWorkflows(c.env.DB);
      results.step1_workflows_initialized = true;
    } catch (error: any) {
      results.errors.push(`Workflow initialization: ${error.message}`);
    }

    // Step 2: Create a test candidate
    try {
      const testCandidate = {
        candidate_id: `TEST-${Date.now()}`,
        source_platform: 'test',
        first_name: 'Test',
        last_name: 'Candidate',
        full_name: 'Test Candidate',
        email: 'test@example.com', // Using test email
        phone_mobile: '555-0100',
        city: 'Test City',
        state: 'TS',
        is_cna: 1,
        years_experience: 3
      };

      const insertResult = await c.env.DB.prepare(`
        INSERT INTO candidates (
          candidate_id, source_platform, first_name, last_name, full_name,
          email, phone_mobile, city, state, is_cna, years_experience,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `).bind(
        testCandidate.candidate_id,
        testCandidate.source_platform,
        testCandidate.first_name,
        testCandidate.last_name,
        testCandidate.full_name,
        testCandidate.email,
        testCandidate.phone_mobile,
        testCandidate.city,
        testCandidate.state,
        testCandidate.is_cna,
        testCandidate.years_experience
      ).run();

      results.test_candidate_id = insertResult.meta.last_row_id;
      results.step2_test_candidate_created = true;
    } catch (error: any) {
      results.errors.push(`Candidate creation: ${error.message}`);
      return c.json(results, 500);
    }

    // Step 3: Assign CG-candidate status using StatusManager
    try {
      const statusManager = new StatusManager(c.env.DB);
      await statusManager.changeStatus(
        results.test_candidate_id,
        'CG-candidate',
        'Test automation - simulating job board scrape',
        'system'
      );
      results.step3_status_assigned = true;
    } catch (error: any) {
      results.errors.push(`Status assignment: ${error.message}`);
    }

    // Step 4: Verify workflow was triggered
    try {
      const workflowExecution = await c.env.DB.prepare(`
        SELECT * FROM workflow_executions
        WHERE entity_id = ? AND status = 'pending'
        ORDER BY id DESC
        LIMIT 1
      `).bind(results.test_candidate_id).first() as any;

      if (workflowExecution) {
        results.step4_workflow_triggered = true;
        results.workflow_execution_id = workflowExecution.id;
      } else {
        results.errors.push('No workflow execution was created');
      }
    } catch (error: any) {
      results.errors.push(`Workflow verification: ${error.message}`);
    }

    // Step 5: Process the workflow (send first email)
    if (results.workflow_execution_id) {
      try {
        // Create a safe env object without the EMAILS binding for dev mode
        const safeEnv = { ...c.env };
        if (!c.env.EMAILS) {
          // In dev mode, EMAILS binding may not exist
          console.log('[DEV MODE] Email service binding not available, workflow will run without sending emails');
        }
        
        const processor = new WorkflowProcessor(c.env.DB, safeEnv);
        const processResult = await processor.processPendingWorkflows();
        
        results.step5_workflow_processed = true;
        results.processing_summary = processResult;

        // Get the communications that were sent
        const communications = await c.env.DB.prepare(`
          SELECT * FROM communications
          WHERE workflow_execution_id = ?
          ORDER BY created_at DESC
        `).bind(results.workflow_execution_id).all();

        results.emails_sent = communications.results.map((comm: any) => ({
          subject: comm.subject,
          channel: comm.channel,
          status: comm.status,
          sent_at: comm.sent_at
        }));
      } catch (error: any) {
        // Check if this is the email service binding error
        if (error.message && error.message.includes('emails-service')) {
          results.errors.push('Email service binding not available in dev environment - this is expected');
          results.dev_mode_note = 'Email sending is disabled in development. Emails will work in production.';
        } else {
          results.errors.push(`Workflow processing: ${error.message}`);
        }
      }
    }

    // Step 6: Get workflow execution details
    try {
      const execution = await c.env.DB.prepare(`
        SELECT we.*, wt.name as workflow_name
        FROM workflow_executions we
        LEFT JOIN workflow_templates wt ON wt.id = we.workflow_id
        WHERE we.id = ?
      `).bind(results.workflow_execution_id).first();

      results.workflow_details = execution;

      // Get step logs
      const stepLogs = await c.env.DB.prepare(`
        SELECT wsl.*, ws.step_name, ws.action_type
        FROM workflow_step_logs wsl
        LEFT JOIN workflow_steps ws ON ws.id = wsl.step_id
        WHERE wsl.execution_id = ?
        ORDER BY wsl.created_at DESC
      `).bind(results.workflow_execution_id).all();

      results.step_logs = stepLogs.results;
    } catch (error: any) {
      results.errors.push(`Details retrieval: ${error.message}`);
    }

    // Final status
    results.success = results.step1_workflows_initialized 
      && results.step2_test_candidate_created 
      && results.step3_status_assigned 
      && results.step4_workflow_triggered 
      && results.step5_workflow_processed;

    return c.json(results);
  } catch (error: any) {
    console.error("Test workflow automation error:", error);
    return c.json({
      success: false,
      error: error.message,
      stack: error.stack
    }, 500);
  }
});

/**
 * Check the status of all workflow executions
 */
app.get("/status", async (c) => {
  try {
    // Get counts by status
    const statusCounts = await c.env.DB.prepare(`
      SELECT status, COUNT(*) as count
      FROM workflow_executions
      GROUP BY status
    `).all();

    // Get recent executions
    const recentExecutions = await c.env.DB.prepare(`
      SELECT we.*, wt.name as workflow_name
      FROM workflow_executions we
      LEFT JOIN workflow_templates wt ON wt.id = we.workflow_id
      ORDER BY we.started_at DESC
      LIMIT 10
    `).all();

    // Get pending executions with details
    const pendingExecutions = await c.env.DB.prepare(`
      SELECT we.*, wt.name as workflow_name, c.first_name, c.last_name, c.email
      FROM workflow_executions we
      LEFT JOIN workflow_templates wt ON wt.id = we.workflow_id
      LEFT JOIN candidates c ON c.id = we.entity_id
      WHERE we.status IN ('pending', 'running')
      ORDER BY we.started_at ASC
    `).all();

    // Get recent communications
    const recentEmails = await c.env.DB.prepare(`
      SELECT * FROM communications
      WHERE workflow_execution_id IS NOT NULL
      ORDER BY created_at DESC
      LIMIT 10
    `).all();

    return c.json({
      status_counts: statusCounts.results,
      recent_executions: recentExecutions.results,
      pending_executions: pendingExecutions.results,
      recent_emails: recentEmails.results,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error("Status check error:", error);
    return c.json({
      success: false,
      error: error.message
    }, 500);
  }
});

/**
 * Clean up test data
 */
app.post("/cleanup", async (c) => {
  try {
    // Delete test candidates and their related data
    await c.env.DB.prepare(`
      DELETE FROM workflow_executions
      WHERE entity_id IN (
        SELECT id FROM candidates WHERE candidate_id LIKE 'TEST-%'
      )
    `).run();

    await c.env.DB.prepare(`
      DELETE FROM communications
      WHERE application_id IN (
        SELECT id FROM candidates WHERE candidate_id LIKE 'TEST-%'
      )
    `).run();

    const deleteResult = await c.env.DB.prepare(`
      DELETE FROM candidates WHERE candidate_id LIKE 'TEST-%'
    `).run();

    return c.json({
      success: true,
      message: "Test data cleaned up",
      candidates_deleted: deleteResult.meta.changes
    });
  } catch (error: any) {
    console.error("Cleanup error:", error);
    return c.json({
      success: false,
      error: error.message
    }, 500);
  }
});

export default app;
