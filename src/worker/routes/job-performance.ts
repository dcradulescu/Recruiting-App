import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Get job performance metrics
app.get("/jobs/performance", async (c) => {
  try {
    const db = c.env.DB;
    const days = c.req.query("days");
    
    let dateFilter = "";
    if (days) {
      dateFilter = `AND j.created_at >= datetime('now', '-${days} days')`;
    }

    const result = await db.prepare(`
      SELECT 
        j.id,
        j.title,
        j.status,
        j.posted_at,
        j.expires_at,
        j.location,
        j.created_at,
        COUNT(DISTINCT ja.id) as total_applications,
        COUNT(DISTINCT CASE WHEN ja.status = 'active' THEN ja.id END) as active_applications,
        COUNT(DISTINCT CASE WHEN ja.current_stage = 'hired' THEN ja.id END) as hired_count,
        COUNT(DISTINCT CASE WHEN ja.status = 'rejected' THEN ja.id END) as rejected_count,
        CAST(COUNT(DISTINCT CASE WHEN ja.current_stage = 'hired' THEN ja.id END) AS REAL) / 
          NULLIF(COUNT(DISTINCT ja.id), 0) * 100 as conversion_rate,
        julianday('now') - julianday(j.posted_at) as days_active
      FROM jobs j
      LEFT JOIN job_applications ja ON j.id = ja.job_id
      WHERE 1=1 ${dateFilter}
      GROUP BY j.id, j.title, j.status, j.posted_at, j.expires_at, j.location, j.created_at
      ORDER BY j.created_at DESC
    `).all();

    const jobs = result.results.map((job: any) => ({
      id: job.id,
      title: job.title,
      status: job.status,
      postedAt: job.posted_at,
      expiresAt: job.expires_at,
      location: job.location,
      totalApplications: job.total_applications || 0,
      activeApplications: job.active_applications || 0,
      hiredCount: job.hired_count || 0,
      rejectedCount: job.rejected_count || 0,
      conversionRate: job.conversion_rate || 0,
      avgTimeToHire: 0, // Would need stage tracking data
      costPerHire: 0,
      qualityScore: 0,
      daysActive: Math.round(job.days_active || 0)
    }));

    return c.json({ jobs });

  } catch (error: any) {
    console.error("Error fetching job performance:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
