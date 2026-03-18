import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Get source quality metrics
app.get("/job-applications/source-metrics", async (c) => {
  try {
    const db = c.env.DB;
    const days = c.req.query("days");
    
    let dateFilter = "";
    if (days) {
      dateFilter = `AND ja.created_at >= datetime('now', '-${days} days')`;
    }

    const result = await db.prepare(`
      SELECT 
        COALESCE(ja.source, 'Unknown') as source,
        COUNT(DISTINCT ja.id) as total_candidates,
        COUNT(DISTINCT CASE WHEN ja.status = 'active' THEN ja.id END) as active_count,
        COUNT(DISTINCT CASE WHEN ja.status = 'hired' THEN ja.id END) as hired_count,
        COUNT(DISTINCT CASE WHEN ja.status = 'rejected' THEN ja.id END) as rejected_count,
        CAST(COUNT(DISTINCT CASE WHEN ja.status = 'hired' THEN ja.id END) AS REAL) / 
          NULLIF(COUNT(DISTINCT ja.id), 0) * 100 as conversion_rate
      FROM job_applications ja
      WHERE 1=1 ${dateFilter}
      GROUP BY ja.source
      ORDER BY conversion_rate DESC, total_candidates DESC
    `).all();

    const sources = result.results.map((row: any) => ({
      source: row.source,
      totalCandidates: row.total_candidates || 0,
      activeCount: row.active_count || 0,
      hiredCount: row.hired_count || 0,
      rejectedCount: row.rejected_count || 0,
      conversionRate: row.conversion_rate || 0,
      avgTimeToHire: 0 // Could be calculated with funnel stage data
    }));

    return c.json({ sources });

  } catch (error: any) {
    console.error("Error fetching source metrics:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get rejection points for a specific source
app.get("/job-applications/rejection-points", async (c) => {
  try {
    const db = c.env.DB;
    const source = c.req.query("source");
    const days = c.req.query("days");
    
    if (!source) {
      return c.json({ error: "Source parameter required" }, 400);
    }

    let dateFilter = "";
    if (days) {
      dateFilter = `AND ja.created_at >= datetime('now', '-${days} days')`;
    }

    const result = await db.prepare(`
      SELECT 
        cfs.stage_name,
        COUNT(*) as count
      FROM candidate_funnel_stages cfs
      JOIN job_applications ja ON cfs.job_application_id = ja.id
      WHERE ja.source = ? 
        AND cfs.outcome = 'failed'
        ${dateFilter}
      GROUP BY cfs.stage_name
      ORDER BY count DESC
    `).bind(source).all();

    const totalRejections = result.results.reduce((sum, row: any) => sum + row.count, 0);

    const rejectionPoints = result.results.map((row: any) => ({
      stage: row.stage_name,
      count: row.count,
      percentage: totalRejections > 0 ? (row.count / totalRejections) * 100 : 0
    }));

    return c.json({ rejectionPoints });

  } catch (error: any) {
    console.error("Error fetching rejection points:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
