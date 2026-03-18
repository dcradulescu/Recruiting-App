import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Helper function to detect if two candidates are duplicates
function detectDuplicates(candidate1: any, candidate2: any): { isDuplicate: boolean; matchType: string; confidence: number } {
  // Exact email match (highest confidence)
  if (candidate1.email && candidate2.email && 
      candidate1.email.toLowerCase() === candidate2.email.toLowerCase()) {
    return { isDuplicate: true, matchType: 'exact_email', confidence: 0.95 };
  }

  // Exact phone match
  const phone1 = candidate1.phone_mobile?.replace(/\D/g, '');
  const phone2 = candidate2.phone_mobile?.replace(/\D/g, '');
  if (phone1 && phone2 && phone1.length >= 10 && phone1 === phone2) {
    return { isDuplicate: true, matchType: 'exact_phone', confidence: 0.9 };
  }

  // Similar name with matching email domain
  const name1 = (candidate1.full_name || `${candidate1.first_name} ${candidate1.last_name}`).toLowerCase().trim();
  const name2 = (candidate2.full_name || `${candidate2.first_name} ${candidate2.last_name}`).toLowerCase().trim();
  
  if (name1 === name2) {
    // Same exact name
    if (candidate1.email && candidate2.email) {
      const domain1 = candidate1.email.split('@')[1];
      const domain2 = candidate2.email.split('@')[1];
      if (domain1 === domain2) {
        return { isDuplicate: true, matchType: 'exact_name', confidence: 0.85 };
      }
    }
  }

  return { isDuplicate: false, matchType: '', confidence: 0 };
}

// Helper function to merge candidate data
function mergeCandidateData(primary: any, duplicate: any): any {
  const merged: any = { ...primary };

  // For each field, prefer non-null value from primary, fall back to duplicate
  Object.keys(duplicate).forEach(key => {
    if (key === 'id' || key === 'created_at') return; // Never overwrite these
    
    // If primary field is null/empty and duplicate has value, use duplicate's value
    if ((!merged[key] || merged[key] === '' || merged[key] === 0) && 
        duplicate[key] && duplicate[key] !== '' && duplicate[key] !== 0) {
      merged[key] = duplicate[key];
    }
    
    // For quality score, use the higher value
    if (key === 'quality_score' && duplicate.quality_score > (merged.quality_score || 0)) {
      merged.quality_score = duplicate.quality_score;
    }
  });

  return merged;
}

// Get duplicates list
app.get("/candidate-duplicates", async (c) => {
  const db = c.env.DB;
  const status = c.req.query("status") || "pending";

  try {
    let query = `
      SELECT 
        cd.id,
        cd.primary_candidate_id,
        cd.duplicate_candidate_id,
        cd.match_type,
        cd.match_confidence,
        cd.merged_at,
        cd.merged_by,
        cd.created_at,
        cd.updated_at
      FROM candidate_duplicates cd
      JOIN candidates c1 ON cd.primary_candidate_id = c1.id
      JOIN candidates c2 ON cd.duplicate_candidate_id = c2.id
    `;

    if (status === "pending") {
      query += " WHERE cd.merged_at IS NULL";
    } else if (status === "merged") {
      query += " WHERE cd.merged_at IS NOT NULL";
    }

    query += " ORDER BY cd.match_confidence DESC, cd.created_at DESC";

    const result = await db.prepare(query).all();

    // Fetch full candidate data for each duplicate pair
    const duplicates = [];
    for (const row of result.results || []) {
      const dupRow = row as any;
      
      const primary = await db
        .prepare("SELECT * FROM candidates WHERE id = ?")
        .bind(dupRow.primary_candidate_id)
        .first();

      const duplicate = await db
        .prepare("SELECT * FROM candidates WHERE id = ?")
        .bind(dupRow.duplicate_candidate_id)
        .first();

      if (primary && duplicate) {
        duplicates.push({
          id: dupRow.id,
          primary_candidate_id: dupRow.primary_candidate_id,
          duplicate_candidate_id: dupRow.duplicate_candidate_id,
          match_type: dupRow.match_type,
          match_confidence: dupRow.match_confidence,
          merged_at: dupRow.merged_at,
          merged_by: dupRow.merged_by,
          created_at: dupRow.created_at,
          updated_at: dupRow.updated_at,
          primary,
          duplicate,
        });
      }
    }

    return c.json({ duplicates });
  } catch (error: any) {
    console.error("Error fetching duplicates:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Scan for duplicates
app.post("/candidate-duplicates/scan", async (c) => {
  const db = c.env.DB;

  try {
    // Get all active candidates (not already marked as duplicates)
    const candidates = await db
      .prepare("SELECT * FROM candidates WHERE (is_duplicate = 0 OR is_duplicate IS NULL)")
      .all();
    const candidateList = candidates.results as any[];

    let duplicatesFound = 0;

    // Compare each candidate with others
    for (let i = 0; i < candidateList.length; i++) {
      for (let j = i + 1; j < candidateList.length; j++) {
        const candidate1 = candidateList[i];
        const candidate2 = candidateList[j];

        // Check for duplicates using the detector
        const duplicateResult = detectDuplicates(candidate1, candidate2);

        if (duplicateResult.isDuplicate) {
          // Check if this duplicate pair already exists
          const existing = await db
            .prepare(
              `SELECT id FROM candidate_duplicates 
               WHERE merged_at IS NULL
               AND ((primary_candidate_id = ? AND duplicate_candidate_id = ?)
                  OR (primary_candidate_id = ? AND duplicate_candidate_id = ?))`
            )
            .bind(candidate1.id, candidate2.id, candidate2.id, candidate1.id)
            .first();

          if (!existing) {
            // Insert new duplicate record
            await db
              .prepare(
                `INSERT INTO candidate_duplicates 
                 (primary_candidate_id, duplicate_candidate_id, match_type, match_confidence, created_at, updated_at)
                 VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`
              )
              .bind(
                candidate1.id,
                candidate2.id,
                duplicateResult.matchType,
                duplicateResult.confidence
              )
              .run();

            duplicatesFound++;
          }
        }
      }
    }

    return c.json({
      success: true,
      candidatesScanned: candidateList.length,
      duplicatesFound,
    });
  } catch (error: any) {
    console.error("Error scanning for duplicates:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get merge preview
app.get("/candidate-duplicates/:id/preview", async (c) => {
  const db = c.env.DB;
  const duplicateId = c.req.param("id");

  try {
    // Get the duplicate record
    const dupRecord = await db
      .prepare("SELECT * FROM candidate_duplicates WHERE id = ?")
      .bind(duplicateId)
      .first() as any;

    if (!dupRecord) {
      return c.json({ error: "Duplicate record not found" }, 404);
    }

    // Get both candidates
    const primary = await db
      .prepare("SELECT * FROM candidates WHERE id = ?")
      .bind(dupRecord.primary_candidate_id)
      .first() as any;

    const duplicate = await db
      .prepare("SELECT * FROM candidates WHERE id = ?")
      .bind(dupRecord.duplicate_candidate_id)
      .first() as any;

    if (!primary || !duplicate) {
      return c.json({ error: "Candidate records not found" }, 404);
    }

    // Create merged data preview
    const merged = mergeCandidateData(primary, duplicate);

    return c.json({
      preview: {
        primary,
        duplicate,
        merged,
      },
    });
  } catch (error: any) {
    console.error("Error generating preview:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Merge candidates
app.post("/candidate-duplicates/:id/merge", async (c) => {
  const db = c.env.DB;
  const duplicateId = c.req.param("id");
  const body = await c.req.json();
  const keepPrimary = body.keep_primary !== false; // Default to keeping primary

  try {
    // Get the duplicate record with full candidate data
    const dupRecord = (await db
      .prepare("SELECT * FROM candidate_duplicates WHERE id = ?")
      .bind(duplicateId)
      .first()) as any;

    if (!dupRecord) {
      return c.json({ error: "Duplicate record not found" }, 404);
    }

    // Get both full candidate records
    const primary = (await db
      .prepare("SELECT * FROM candidates WHERE id = ?")
      .bind(dupRecord.primary_candidate_id)
      .first()) as any;

    const duplicate = (await db
      .prepare("SELECT * FROM candidates WHERE id = ?")
      .bind(dupRecord.duplicate_candidate_id)
      .first()) as any;

    if (!primary || !duplicate) {
      return c.json({ error: "Candidate records not found" }, 404);
    }

    // Determine which to keep as primary
    const keepId = keepPrimary ? primary.id : duplicate.id;
    const removeId = keepPrimary ? duplicate.id : primary.id;

    // Merge the data - prefer values from the candidate we're keeping
    const mergedData = mergeCandidateData(
      keepPrimary ? primary : duplicate,
      keepPrimary ? duplicate : primary
    );

    // Update the kept candidate with merged data
    const updateFields = Object.keys(mergedData)
      .filter((k) => k !== "id" && k !== "created_at")
      .map((key) => `${key} = ?`)
      .join(", ");
    const updateValues = Object.keys(mergedData)
      .filter((k) => k !== "id" && k !== "created_at")
      .map((k) => (mergedData as any)[k]);

    if (updateFields) {
      await db
        .prepare(
          `UPDATE candidates SET ${updateFields}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
        )
        .bind(...updateValues, keepId)
        .run();
    }

    // Mark the removed candidate as merged
    await db
      .prepare(
        `UPDATE candidates 
         SET is_duplicate = 1, 
             duplicate_of_candidate_id = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`
      )
      .bind(keepId, removeId)
      .run();

    // Mark the duplicate record as merged
    await db
      .prepare(
        `UPDATE candidate_duplicates 
         SET merged_at = CURRENT_TIMESTAMP,
             merged_by = 'user',
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`
      )
      .bind(duplicateId)
      .run();

    return c.json({ success: true, mergedCandidateId: keepId });
  } catch (error: any) {
    console.error("Error merging candidates:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Dismiss duplicate (mark as not a duplicate)
app.post("/candidate-duplicates/:id/dismiss", async (c) => {
  const db = c.env.DB;
  const duplicateId = c.req.param("id");

  try {
    // Delete the duplicate record
    await db
      .prepare("DELETE FROM candidate_duplicates WHERE id = ?")
      .bind(duplicateId)
      .run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error dismissing duplicate:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
