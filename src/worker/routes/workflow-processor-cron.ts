/**
 * Scheduled worker to process pending workflow executions
 * This should be triggered periodically (e.g., every 15 minutes via Cloudflare Cron Triggers)
 */

import { Hono } from "hono";
import { WorkflowProcessor } from "../services/workflow-processor";

const app = new Hono<{ Bindings: Env }>();

/**
 * Manual trigger endpoint for processing workflows
 * Can be called directly for testing or manual processing
 */
app.post("/process", async (c) => {
  try {
    const processor = new WorkflowProcessor(c.env.DB, c.env);
    const result = await processor.processPendingWorkflows();

    return c.json({
      success: true,
      message: "Workflow processing complete",
      processed: result.processed,
      errors: result.errors,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error("Error processing workflows:", error);
    return c.json({
      success: false,
      error: error.message
    }, 500);
  }
});

/**
 * Status endpoint to check how many workflows are pending
 */
app.get("/status", async (c) => {
  try {
    const pending = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM workflow_executions
      WHERE status IN ('pending', 'running')
    `).first() as any;

    const recentCompleted = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM workflow_executions
      WHERE status = 'completed'
      AND completed_at > datetime('now', '-1 hour')
    `).first() as any;

    const recentFailed = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM workflow_executions
      WHERE status = 'failed'
      AND completed_at > datetime('now', '-1 hour')
    `).first() as any;

    return c.json({
      pending: pending?.count || 0,
      completed_last_hour: recentCompleted?.count || 0,
      failed_last_hour: recentFailed?.count || 0,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error("Error checking workflow status:", error);
    return c.json({
      success: false,
      error: error.message
    }, 500);
  }
});

export default app;
