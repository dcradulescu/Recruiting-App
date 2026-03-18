import { Hono } from "hono";
import { autoImportScrapedCandidates } from "../lib/auto-import-candidates";

const app = new Hono<{ Bindings: Env }>();

// Manually trigger auto-import (for testing or manual runs)
app.post("/trigger-auto-import", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json().catch(() => ({}));
    const minQualityScore = body.min_quality_score || 30;

    console.log('[Manual] Triggering auto-import with min quality score:', minQualityScore);

    const result = await autoImportScrapedCandidates(db, minQualityScore);

    return c.json({
      success: true,
      message: 'Auto-import completed',
      results: result
    });

  } catch (error: any) {
    console.error('Error in manual auto-import:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Get auto-import statistics
app.get("/auto-import-stats", async (c) => {
  try {
    const db = c.env.DB;

    // Get counts from scraped_candidates by status
    const statusCounts = await db.prepare(`
      SELECT status, COUNT(*) as count
      FROM scraped_candidates
      GROUP BY status
    `).all();

    // Get recent activity
    const recentActivity = await db.prepare(`
      SELECT * FROM activity_log
      WHERE action = 'automated_mycnajobs_scrape'
      ORDER BY created_at DESC
      LIMIT 10
    `).all();

    return c.json({
      statusCounts: statusCounts.results || [],
      recentActivity: recentActivity.results || []
    });

  } catch (error: any) {
    console.error('Error fetching auto-import stats:', error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
