import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Get recruiting funnel metrics by source
app.get("/recruiting-analytics/funnel", async (c) => {
  try {
    const db = c.env.DB;
    const timeframe = c.req.query("timeframe") || "30"; // days

    // Get candidates by source and stage (using correct column names)
    const candidatesBySource = await db.prepare(`
      SELECT 
        source_platform as source,
        ats_status as status,
        COUNT(*) as count
      FROM candidates
      WHERE created_at >= datetime('now', '-' || ? || ' days')
      GROUP BY source_platform, ats_status
    `).bind(timeframe).all();

    // Get application stats by job and source (using job_applications table)
    const applicationStats = await db.prepare(`
      SELECT 
        j.title as job_title,
        c.source_platform as source,
        COUNT(DISTINCT ja.id) as applications,
        COUNT(DISTINCT CASE WHEN ja.status = 'hired' THEN ja.id END) as hires,
        COUNT(DISTINCT CASE WHEN ja.current_stage = 'interview' THEN ja.id END) as interviewed
      FROM job_applications ja
      JOIN candidates c ON ja.candidate_id = c.id
      JOIN jobs j ON ja.job_id = j.id
      WHERE ja.created_at >= datetime('now', '-' || ? || ' days')
      GROUP BY j.title, c.source_platform
    `).bind(timeframe).all();

    // Get job board performance
    const boardPerformance = await db.prepare(`
      SELECT 
        jb.name as board_name,
        COUNT(DISTINCT jbp.id) as postings,
        SUM(jbp.views_count) as total_views,
        SUM(jbp.applications_count) as total_applications,
        COUNT(DISTINCT CASE WHEN c.created_at >= datetime('now', '-' || ? || ' days') THEN c.id END) as candidates_scraped
      FROM job_boards jb
      LEFT JOIN job_board_postings jbp ON jb.id = jbp.job_board_id
      LEFT JOIN candidates c ON c.source_platform = jb.name
      GROUP BY jb.id, jb.name
    `).bind(timeframe).all();

    // Calculate conversion rates
    const sourceMetrics: Record<string, Record<string, number>> = {};

    for (const row of candidatesBySource.results) {
      const source = (row.source as string) || 'Direct';
      if (!sourceMetrics[source]) {
        sourceMetrics[source] = {
          new: 0,
          contacted: 0,
          screening: 0,
          interviewed: 0,
          offered: 0,
          hired: 0,
          rejected: 0
        };
      }
      const status = (row.status as string) || 'new';
      sourceMetrics[source][status] = (sourceMetrics[source][status] || 0) + (row.count as number);
    }

    // Calculate funnel conversion rates for each source
    const conversionRates: Record<string, any> = {};
    for (const source in sourceMetrics) {
      const metrics = sourceMetrics[source];
      const total = Object.values(metrics).reduce((sum: number, val) => sum + (val as number), 0) as number;
      
      conversionRates[source] = {
        total_candidates: total,
        contact_rate: total > 0 ? ((metrics.contacted + metrics.screening + metrics.interviewed + metrics.offered + metrics.hired) / total * 100).toFixed(1) : 0,
        screen_rate: total > 0 ? ((metrics.screening + metrics.interviewed + metrics.offered + metrics.hired) / total * 100).toFixed(1) : 0,
        interview_rate: total > 0 ? ((metrics.interviewed + metrics.offered + metrics.hired) / total * 100).toFixed(1) : 0,
        offer_rate: total > 0 ? ((metrics.offered + metrics.hired) / total * 100).toFixed(1) : 0,
        hire_rate: total > 0 ? (metrics.hired / total * 100).toFixed(1) : 0
      };
    }

    return c.json({
      timeframe: parseInt(timeframe),
      sourceMetrics,
      conversionRates,
      applicationStats: applicationStats.results,
      boardPerformance: boardPerformance.results
    });

  } catch (error: any) {
    console.error("Error getting recruiting analytics:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get source quality metrics
app.get("/recruiting-analytics/source-quality", async (c) => {
  try {
    const db = c.env.DB;
    const timeframe = c.req.query("timeframe") || "90"; // days

    const sourceQuality = await db.prepare(`
      SELECT 
        c.source_platform as source,
        COUNT(DISTINCT c.id) as total_candidates,
        COUNT(DISTINCT ja.id) as applications,
        COUNT(DISTINCT CASE WHEN ja.current_stage = 'interview' THEN ja.id END) as interviews,
        COUNT(DISTINCT CASE WHEN ja.current_stage = 'offer' THEN ja.id END) as offers,
        COUNT(DISTINCT CASE WHEN ja.status = 'hired' THEN ja.id END) as hires,
        AVG(CASE 
          WHEN ja.status = 'hired' THEN 
            CAST((julianday(ja.updated_at) - julianday(ja.created_at)) AS REAL)
          ELSE NULL 
        END) as avg_time_to_hire
      FROM candidates c
      LEFT JOIN job_applications ja ON c.id = ja.candidate_id
      WHERE c.created_at >= datetime('now', '-' || ? || ' days')
      GROUP BY c.source_platform
      ORDER BY hires DESC
    `).bind(timeframe).all();

    // Calculate quality scores
    const qualityScores = sourceQuality.results.map((row: any) => {
      const applicationRate = row.total_candidates > 0 ? (row.applications / row.total_candidates) : 0;
      const interviewRate = row.applications > 0 ? (row.interviews / row.applications) : 0;
      const offerRate = row.interviews > 0 ? (row.offers / row.interviews) : 0;
      const hireRate = row.offers > 0 ? (row.hires / row.offers) : 0;
      
      // Quality score: weighted average of conversion rates
      const qualityScore = (
        (applicationRate * 0.2) +
        (interviewRate * 0.25) +
        (offerRate * 0.25) +
        (hireRate * 0.3)
      ) * 100;

      return {
        source: row.source || 'Direct',
        totalCandidates: row.total_candidates,
        applications: row.applications,
        interviews: row.interviews,
        offers: row.offers,
        hires: row.hires,
        applicationRate: (applicationRate * 100).toFixed(1),
        interviewRate: (interviewRate * 100).toFixed(1),
        offerRate: (offerRate * 100).toFixed(1),
        hireRate: (hireRate * 100).toFixed(1),
        qualityScore: qualityScore.toFixed(1),
        avgTimeToHire: row.avg_time_to_hire ? row.avg_time_to_hire.toFixed(1) : null
      };
    });

    return c.json({
      timeframe: parseInt(timeframe),
      sources: qualityScores
    });

  } catch (error: any) {
    console.error("Error getting source quality analytics:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get job performance analytics
app.get("/recruiting-analytics/job-performance", async (c) => {
  try {
    const db = c.env.DB;
    const timeframe = c.req.query("timeframe") || "30"; // days

    const jobPerformance = await db.prepare(`
      SELECT 
        j.id,
        j.title,
        j.status,
        j.posted_at,
        COUNT(DISTINCT jbp.id) as board_count,
        SUM(jbp.views_count) as total_views,
        SUM(jbp.applications_count) as total_applications,
        COUNT(DISTINCT ja.id) as internal_applications,
        COUNT(DISTINCT CASE WHEN ja.current_stage = 'interview' THEN ja.id END) as interviews,
        COUNT(DISTINCT CASE WHEN ja.status = 'hired' THEN ja.id END) as hires,
        AVG(CASE 
          WHEN ja.status = 'hired' THEN 
            CAST((julianday(ja.updated_at) - julianday(j.posted_at)) AS REAL)
          ELSE NULL 
        END) as avg_time_to_fill
      FROM jobs j
      LEFT JOIN job_board_postings jbp ON j.id = jbp.job_id
      LEFT JOIN job_applications ja ON j.id = ja.job_id
      WHERE j.created_at >= datetime('now', '-' || ? || ' days')
      GROUP BY j.id
      ORDER BY j.created_at DESC
    `).bind(timeframe).all();

    const jobs = jobPerformance.results.map((row: any) => {
      const views = row.total_views || 0;
      const apps = (row.total_applications || 0) + (row.internal_applications || 0);
      
      return {
        id: row.id,
        title: row.title,
        status: row.status,
        postedAt: row.posted_at,
        boardCount: row.board_count,
        totalViews: views,
        totalApplications: apps,
        interviews: row.interviews,
        hires: row.hires,
        viewToAppRate: views > 0 ? ((apps / views) * 100).toFixed(2) : '0',
        appToInterviewRate: apps > 0 ? ((row.interviews / apps) * 100).toFixed(1) : '0',
        interviewToHireRate: row.interviews > 0 ? ((row.hires / row.interviews) * 100).toFixed(1) : '0',
        avgTimeToFill: row.avg_time_to_fill ? row.avg_time_to_fill.toFixed(1) : null
      };
    });

    return c.json({
      timeframe: parseInt(timeframe),
      jobs
    });

  } catch (error: any) {
    console.error("Error getting job performance analytics:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get overview metrics
app.get("/recruiting-analytics/overview", async (c) => {
  try {
    const db = c.env.DB;
    const timeframe = c.req.query("timeframe") || "30"; // days

    const candidateCount = await db.prepare(`
      SELECT COUNT(*) as count FROM candidates 
      WHERE created_at >= datetime('now', '-' || ? || ' days')
    `).bind(timeframe).first();

    const applicationCount = await db.prepare(`
      SELECT COUNT(*) as count FROM job_applications 
      WHERE created_at >= datetime('now', '-' || ? || ' days')
    `).bind(timeframe).first();

    const hireCount = await db.prepare(`
      SELECT COUNT(*) as count FROM job_applications 
      WHERE status = 'hired' 
      AND updated_at >= datetime('now', '-' || ? || ' days')
    `).bind(timeframe).first();

    const activeJobs = await db.prepare(`
      SELECT COUNT(*) as count FROM jobs WHERE status = 'active'
    `).first();

    const activePosts = await db.prepare(`
      SELECT COUNT(*) as count FROM job_board_postings WHERE status = 'active'
    `).first();

    const totalViews = await db.prepare(`
      SELECT SUM(views_count) as total FROM job_board_postings
    `).first();

    return c.json({
      timeframe: parseInt(timeframe),
      candidates: candidateCount?.count || 0,
      applications: applicationCount?.count || 0,
      hires: hireCount?.count || 0,
      activeJobs: activeJobs?.count || 0,
      activePostings: activePosts?.count || 0,
      totalViews: totalViews?.total || 0
    });

  } catch (error: any) {
    console.error("Error getting overview metrics:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
