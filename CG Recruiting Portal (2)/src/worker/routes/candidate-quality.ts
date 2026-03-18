import { Hono } from "hono";
import { calculateQualityScore, getQualityRating } from "../lib/quality-scorer";

const app = new Hono<{ Bindings: Env }>();

// Recalculate quality scores for all candidates
app.post("/candidates/recalculate-quality", async (c) => {
  try {
    const db = c.env.DB;
    
    const candidates = await db.prepare(
      "SELECT * FROM candidates WHERE is_duplicate = 0 OR is_duplicate IS NULL"
    ).all();

    let updated = 0;
    
    for (const candidate of candidates.results || []) {
      const qualityScore = calculateQualityScore(candidate);
      const qualityRating = getQualityRating(qualityScore.overall);
      
      await db.prepare(`
        UPDATE candidates 
        SET quality_score = ?,
            completeness_score = ?,
            source_quality_rating = ?,
            last_quality_check_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).bind(
        qualityScore.overall,
        qualityScore.completeness,
        qualityRating,
        candidate.id
      ).run();
      
      updated++;
    }

    return c.json({ 
      success: true, 
      updated,
      message: `Updated quality scores for ${updated} candidates`
    });
  } catch (error: any) {
    console.error("Error recalculating quality scores:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get quality score for a specific candidate
app.get("/candidates/:id/quality", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    
    const candidate = await db.prepare(
      "SELECT * FROM candidates WHERE id = ?"
    ).bind(id).first();

    if (!candidate) {
      return c.json({ error: "Candidate not found" }, 404);
    }

    const qualityScore = calculateQualityScore(candidate);
    
    return c.json({ 
      qualityScore,
      rating: getQualityRating(qualityScore.overall)
    });
  } catch (error: any) {
    console.error("Error calculating quality score:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get quality distribution
app.get("/candidates/quality/distribution", async (c) => {
  try {
    const db = c.env.DB;
    
    const distribution = await db.prepare(`
      SELECT 
        source_quality_rating as rating,
        COUNT(*) as count
      FROM candidates
      WHERE is_duplicate = 0 OR is_duplicate IS NULL
      GROUP BY source_quality_rating
    `).all();

    const avgScore = await db.prepare(`
      SELECT AVG(quality_score) as avg_score
      FROM candidates
      WHERE is_duplicate = 0 OR is_duplicate IS NULL
    `).first();

    return c.json({ 
      distribution: distribution.results || [],
      averageScore: avgScore?.avg_score || 0
    });
  } catch (error: any) {
    console.error("Error fetching quality distribution:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
