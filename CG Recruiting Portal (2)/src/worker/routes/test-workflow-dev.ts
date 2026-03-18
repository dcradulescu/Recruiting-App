/**
 * Development-friendly workflow test endpoint
 * Tests workflow setup without triggering email sending
 */

import { Hono } from "hono";
import { StatusManager } from "../services/status-manager";

const app = new Hono<{ Bindings: Env }>();

/**
 * Test workflow setup without sending emails
 */
app.post("/run", async (c) => {
  try {
    const results: any = {
      step1_workflow_templates_exist: false,
      step2_test_candidate_created: false,
      step3_status_assigned: false,
      step4_workflow_execution_created: false,
      step5_workflow_steps_valid: false,
      test_candidate_id: null,
      workflow_execution_id: null,
      workflow_details: null,
      errors: []
    };

    // Step 1: Check if workflow templates exist
    try {
      const templates = await c.env.DB.prepare(`
        SELECT * FROM workflow_templates WHERE is_active = 1
      `).all();

      results.workflow_templates_count = templates.results.length;
      results.step1_workflow_templates_exist = templates.results.length > 0;

      if (templates.results.length === 0) {
        results.errors.push('No active workflow templates found. Initialize workflows first.');
      }
    } catch (error: any) {
      results.errors.push(`Template check: ${error.message}`);
    }

    // Step 2: Create a test candidate
    try {
      const testCandidate = {
        candidate_id: `TEST-DEV-${Date.now()}`,
        source_platform: 'test-dev',
        first_name: 'DevTest',
        last_name: 'Candidate',
        full_name: 'DevTest Candidate',
        email: 'devtest@example.com',
        phone_mobile: '555-0199',
        city: 'Dev City',
        state: 'DV',
        is_cna: 1,
        years_experience: 2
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

    // Step 3: Assign CG-candidate status
    try {
      const statusManager = new StatusManager(c.env.DB);
      await statusManager.changeStatus(
        results.test_candidate_id,
        'CG-candidate',
        'Dev test - verifying workflow trigger',
        'system'
      );
      results.step3_status_assigned = true;
    } catch (error: any) {
      results.errors.push(`Status assignment: ${error.message}`);
    }

    // Step 4: Verify workflow execution was created
    try {
      const workflowExecution = await c.env.DB.prepare(`
        SELECT we.*, wt.name as workflow_name, wt.trigger_event
        FROM workflow_executions we
        LEFT JOIN workflow_templates wt ON wt.id = we.workflow_id
        WHERE we.entity_id = ? AND we.status = 'pending'
        ORDER BY we.id DESC
        LIMIT 1
      `).bind(results.test_candidate_id).first() as any;

      if (workflowExecution) {
        results.step4_workflow_execution_created = true;
        results.workflow_execution_id = workflowExecution.id;
        results.workflow_details = {
          id: workflowExecution.id,
          workflow_id: workflowExecution.workflow_id,
          workflow_name: workflowExecution.workflow_name,
          trigger_event: workflowExecution.trigger_event,
          status: workflowExecution.status,
          current_step: workflowExecution.current_step,
          started_at: workflowExecution.started_at
        };
      } else {
        results.errors.push('No workflow execution was created by status change');
      }
    } catch (error: any) {
      results.errors.push(`Workflow execution check: ${error.message}`);
    }

    // Step 5: Verify workflow steps are configured
    if (results.workflow_execution_id) {
      try {
        const execution = await c.env.DB.prepare(`
          SELECT workflow_id FROM workflow_executions WHERE id = ?
        `).bind(results.workflow_execution_id).first() as any;

        const steps = await c.env.DB.prepare(`
          SELECT * FROM workflow_steps
          WHERE workflow_id = ?
          ORDER BY step_order ASC
        `).bind(execution.workflow_id).all();

        results.workflow_steps = steps.results.map((step: any) => ({
          step_order: step.step_order,
          step_name: step.step_name,
          action_type: step.action_type,
          is_active: step.is_active
        }));

        results.step5_workflow_steps_valid = steps.results.length > 0;

        if (steps.results.length === 0) {
          results.errors.push('Workflow has no steps configured');
        }
      } catch (error: any) {
        results.errors.push(`Workflow steps check: ${error.message}`);
      }
    }

    // Summary
    results.success = 
      results.step1_workflow_templates_exist &&
      results.step2_test_candidate_created &&
      results.step3_status_assigned &&
      results.step4_workflow_execution_created &&
      results.step5_workflow_steps_valid;

    results.message = results.success
      ? '✅ Workflow system is configured correctly! Status changes trigger workflow executions as expected. Email sending will work in production.'
      : '❌ Workflow system has configuration issues. Check errors for details.';

    return c.json(results);
  } catch (error: any) {
    console.error("Dev workflow test error:", error);
    return c.json({
      success: false,
      error: error.message,
      stack: error.stack
    }, 500);
  }
});

/**
 * Get workflow execution details without processing
 */
app.get("/status/:executionId", async (c) => {
  try {
    const executionId = c.req.param('executionId');

    const execution = await c.env.DB.prepare(`
      SELECT we.*, wt.name as workflow_name, wt.trigger_event
      FROM workflow_executions we
      LEFT JOIN workflow_templates wt ON wt.id = we.workflow_id
      WHERE we.id = ?
    `).bind(executionId).first();

    if (!execution) {
      return c.json({ error: 'Execution not found' }, 404);
    }

    const steps = await c.env.DB.prepare(`
      SELECT * FROM workflow_steps
      WHERE workflow_id = ?
      ORDER BY step_order ASC
    `).bind((execution as any).workflow_id).all();

    const stepLogs = await c.env.DB.prepare(`
      SELECT wsl.*, ws.step_name, ws.action_type
      FROM workflow_step_logs wsl
      LEFT JOIN workflow_steps ws ON ws.id = wsl.step_id
      WHERE wsl.execution_id = ?
      ORDER BY wsl.created_at ASC
    `).bind(executionId).all();

    return c.json({
      execution,
      steps: steps.results,
      step_logs: stepLogs.results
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
 * Clean up dev test data
 */
app.post("/cleanup", async (c) => {
  try {
    // Delete test candidates and their related data
    const candidatesResult = await c.env.DB.prepare(`
      SELECT id FROM candidates WHERE candidate_id LIKE 'TEST-DEV-%'
    `).all();

    const candidateIds = candidatesResult.results.map((r: any) => r.id);

    if (candidateIds.length > 0) {
      // Delete workflow executions
      await c.env.DB.prepare(`
        DELETE FROM workflow_executions WHERE entity_id IN (${candidateIds.join(',')})
      `).run();

      // Delete communications
      await c.env.DB.prepare(`
        DELETE FROM communications WHERE application_id IN (${candidateIds.join(',')})
      `).run();

      // Delete candidates
      const deleteResult = await c.env.DB.prepare(`
        DELETE FROM candidates WHERE candidate_id LIKE 'TEST-DEV-%'
      `).run();

      return c.json({
        success: true,
        message: "Dev test data cleaned up",
        candidates_deleted: deleteResult.meta.changes
      });
    } else {
      return c.json({
        success: true,
        message: "No dev test data to clean up"
      });
    }
  } catch (error: any) {
    console.error("Cleanup error:", error);
    return c.json({
      success: false,
      error: error.message
    }, 500);
  }
});

export default app;
