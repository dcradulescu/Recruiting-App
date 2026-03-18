import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Get recruiting analytics
app.get("/analytics/recruiting", async (c) => {
  try {
    const db = c.env.DB;
    
    // Time to hire metrics
    const timeToHire = await db.prepare(`
      SELECT 
        AVG(JULIANDAY(updated_at) - JULIANDAY(submitted_at)) as avg_days
      FROM employment_applications
      WHERE status = 'hired'
    `).first();

    // Application volume over time
    const volumeByDay = await db.prepare(`
      SELECT 
        DATE(submitted_at) as date,
        COUNT(*) as count
      FROM employment_applications
      WHERE is_submitted = 1
        AND submitted_at >= DATE('now', '-30 days')
      GROUP BY DATE(submitted_at)
      ORDER BY date ASC
    `).all();

    // Conversion rates by status
    const conversionRates = await db.prepare(`
      SELECT 
        status,
        COUNT(*) as count,
        ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM employment_applications WHERE is_submitted = 1), 2) as percentage
      FROM employment_applications
      WHERE is_submitted = 1
      GROUP BY status
    `).all();

    // Application mode effectiveness
    const modeEffectiveness = await db.prepare(`
      SELECT 
        application_mode,
        COUNT(*) as total,
        SUM(CASE WHEN status = 'hired' THEN 1 ELSE 0 END) as hired,
        ROUND(SUM(CASE WHEN status = 'hired' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) as hire_rate
      FROM employment_applications
      WHERE is_submitted = 1
      GROUP BY application_mode
    `).all();

    // Top referral sources
    const referralSources = await db.prepare(`
      SELECT 
        referral_source,
        COUNT(*) as count
      FROM employment_applications
      WHERE is_submitted = 1 AND referral_source IS NOT NULL
      GROUP BY referral_source
      ORDER BY count DESC
      LIMIT 10
    `).all();

    return c.json({
      timeToHire: {
        avgDays: timeToHire?.avg_days ? Math.round(Number(timeToHire.avg_days)) : 0
      },
      volumeByDay: volumeByDay.results,
      conversionRates: conversionRates.results,
      modeEffectiveness: modeEffectiveness.results,
      referralSources: referralSources.results
    });
  } catch (error: any) {
    console.error("Error fetching analytics:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get interview analytics
app.get("/analytics/interviews", async (c) => {
  try {
    const db = c.env.DB;
    
    // Interview completion rate
    const completionRate = await db.prepare(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'no_show' THEN 1 ELSE 0 END) as no_show,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled
      FROM interviews
    `).first();

    // Interviews by type
    const byType = await db.prepare(`
      SELECT 
        interview_type,
        COUNT(*) as count
      FROM interviews
      GROUP BY interview_type
    `).all();

    // Upcoming interviews
    const upcoming = await db.prepare(`
      SELECT COUNT(*) as count
      FROM interviews
      WHERE status = 'scheduled' AND scheduled_at > datetime('now')
    `).first();

    return c.json({
      completionRate: {
        total: Number(completionRate?.total) || 0,
        completed: Number(completionRate?.completed) || 0,
        noShow: Number(completionRate?.no_show) || 0,
        cancelled: Number(completionRate?.cancelled) || 0,
        rate: completionRate?.total 
          ? Math.round((Number(completionRate.completed) / Number(completionRate.total)) * 100) 
          : 0
      },
      byType: byType.results,
      upcomingCount: upcoming?.count || 0
    });
  } catch (error: any) {
    console.error("Error fetching interview analytics:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get skills gap analysis
app.get("/analytics/skills", async (c) => {
  try {
    const db = c.env.DB;
    
    // Count candidates with each skill
    const skills = await db.prepare(`
      SELECT 
        SUM(skill_ambulation) as ambulation,
        SUM(skill_bed_bath) as bed_bath,
        SUM(skill_shower) as shower,
        SUM(skill_tub_bath) as tub_bath,
        SUM(skill_dressing) as dressing,
        SUM(skill_incontinence_cleaning) as incontinence_cleaning,
        SUM(skill_change_adult_briefs) as change_adult_briefs,
        SUM(skill_feeding) as feeding,
        SUM(skill_catheter_care) as catheter_care,
        SUM(skill_medication_reminders) as medication_reminders,
        SUM(skill_oral_hygiene) as oral_hygiene,
        SUM(skill_dentures) as dentures,
        SUM(skill_oxygen) as oxygen,
        SUM(skill_repositioning) as repositioning,
        SUM(skill_bed_bound) as bed_bound,
        SUM(skill_toileting) as toileting,
        SUM(skill_transferring) as transferring,
        SUM(skill_gate_belt) as gate_belt,
        SUM(skill_hoyer_lift) as hoyer_lift,
        SUM(skill_transfer_board) as transfer_board,
        SUM(skill_diabetes) as diabetes,
        SUM(skill_stroke) as stroke,
        SUM(skill_chf) as chf,
        SUM(skill_parkinsons) as parkinsons,
        SUM(skill_end_of_life) as end_of_life,
        SUM(skill_vital_signs) as vital_signs,
        SUM(skill_fall_precautions) as fall_precautions
      FROM employment_applications
      WHERE is_submitted = 1
    `).first();

    const totalCandidates = await db.prepare(`
      SELECT COUNT(*) as count FROM employment_applications WHERE is_submitted = 1
    `).first();

    const total = Number(totalCandidates?.count) || 1;

    // Convert to array format
    const skillsArray = skills ? Object.entries(skills).map(([skill, count]) => {
      const numCount = Number(count) || 0;
      return {
        skill: skill.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        count: numCount,
        percentage: Math.round(numCount / total * 100)
      };
    }).sort((a, b) => b.count - a.count) : [];

    return c.json({
      skills: skillsArray,
      totalCandidates: total
    });
  } catch (error: any) {
    console.error("Error fetching skills analytics:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
