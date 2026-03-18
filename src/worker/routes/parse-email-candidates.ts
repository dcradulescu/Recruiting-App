import { Hono } from "hono";
import { applyFieldMappings, transformDataTypes, extractAdditionalData, getDefaultHealthcareMappings, validateCriticalFields } from "../lib/field-mapper";
import { calculateQualityScore, getQualityRating } from "../lib/quality-scorer";
import { findDuplicates } from "../lib/duplicate-detector";

const app = new Hono<{ Bindings: Env }>();

// Parse candidate emails
app.post("/parse-email-candidates", async (c) => {
  try {
    const body = await c.req.json();
    const { email_subject, email_from, email_body } = body;

    if (!email_body) {
      return c.json({ error: "email_body is required" }, 400);
    }

    const db = c.env.DB;

    // Store the email import record
    const importRecord = await db.prepare(`
      INSERT INTO email_candidate_imports (
        email_subject, email_from, email_body, import_status, created_at, updated_at
      ) VALUES (?, ?, ?, 'processing', datetime('now'), datetime('now'))
    `).bind(email_subject || null, email_from || null, email_body).run();

    const importId = importRecord.meta.last_row_id;

    try {
      // Use OpenAI to parse the email and extract candidate information
      const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${c.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: `You are an expert at parsing emails from corporate offices that contain candidate information. Extract all candidate details from the email and return them as a JSON array. Each candidate should have fields like: first_name, last_name, full_name, email, phone_mobile, city, state, zip_code, years_experience, certifications (CNA, CPR, BLS, etc.), and any other relevant information mentioned. If information is not available, omit the field. Return ONLY a valid JSON array, no other text.`
            },
            {
              role: "user",
              content: `Parse this email and extract all candidate information:\n\n${email_body}`
            }
          ],
          response_format: { type: "json_object" },
          temperature: 0.3
        }),
      });

      if (!openaiResponse.ok) {
        const errorText = await openaiResponse.text();
        throw new Error(`OpenAI API error: ${errorText}`);
      }

      const openaiData = await openaiResponse.json() as any;
      const content = openaiData.choices[0].message.content;
      const parsed = JSON.parse(content);

      // Handle both array and object with candidates array
      let candidates = Array.isArray(parsed) ? parsed : (parsed.candidates || []);

      if (!Array.isArray(candidates)) {
        candidates = [parsed];
      }

      const importedCandidates = [];

      // Get field mappings (use default healthcare mappings)
      const fieldMappings = getDefaultHealthcareMappings();

      // Insert each candidate into the database
      for (const candidateData of candidates) {
        // Apply field mappings
        const mappedData = applyFieldMappings(candidateData, fieldMappings);
        const transformedData = transformDataTypes(mappedData);

        // Validate critical fields
        if (!validateCriticalFields(transformedData)) {
          console.log('Skipping candidate - no contact info');
          continue;
        }

        // Generate candidate_id
        const timestamp = Date.now();
        const platform = "EMAIL";
        const namePart = transformedData.first_name 
          ? transformedData.first_name.toUpperCase() 
          : "UNKNOWN";
        const candidate_id = `${platform}-${namePart}-${timestamp}`;

        // Prepare candidate object
        const candidateRecord = {
          candidate_id,
          source_platform: "Email Import",
          ats_status: "New",
          internal_notes: `Imported from email: ${email_subject || "No subject"}`,
          ...transformedData,
          full_name: transformedData.full_name || 
            [transformedData.first_name, transformedData.last_name].filter(Boolean).join(' '),
        };

        // Check for duplicates
        const duplicates = await findDuplicates(candidateRecord as any, db);
        
        if (duplicates.length > 0) {
          const primaryDuplicate = duplicates[0];
          console.log(`Found duplicate - skipping (duplicate of candidate ${primaryDuplicate.candidateId})`);
          
          importedCandidates.push({
            id: primaryDuplicate.candidateId,
            candidate_id: `DUPLICATE-${primaryDuplicate.candidateId}`,
            name: candidateRecord.full_name || "Unknown",
            is_duplicate: true,
          });
          continue;
        }

        // Calculate quality score
        const qualityScore = calculateQualityScore(candidateRecord);
        const qualityRating = getQualityRating(qualityScore.overall);

        // Extract additional data
        const additionalData = extractAdditionalData(candidateData, fieldMappings);

        // Build insert query dynamically based on available fields
        const fields = Object.keys(candidateRecord).filter(
          k => candidateRecord[k as keyof typeof candidateRecord] !== null && 
               candidateRecord[k as keyof typeof candidateRecord] !== undefined
        );
        
        fields.push('quality_score', 'completeness_score', 'source_quality_rating', 'additional_data', 'last_quality_check_at');
        
        const placeholders = fields.map(() => "?").join(", ");
        const values = fields.slice(0, -5).map(k => candidateRecord[k as keyof typeof candidateRecord]);
        values.push(
          qualityScore.overall,
          qualityScore.completeness,
          qualityRating,
          JSON.stringify(additionalData),
          new Date().toISOString()
        );

        const insertQuery = `
          INSERT INTO candidates (${fields.join(", ")}, created_at, updated_at)
          VALUES (${placeholders}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        `;

        const result = await db.prepare(insertQuery).bind(...values).run();

        importedCandidates.push({
          id: result.meta.last_row_id,
          candidate_id,
          name: candidateRecord.full_name || "Unknown",
          quality_score: qualityScore.overall,
          is_duplicate: false,
        });
      }

      // Update import record as completed
      await db.prepare(`
        UPDATE email_candidate_imports 
        SET import_status = 'completed', 
            parsed_candidates_count = ?,
            updated_at = datetime('now')
        WHERE id = ?
      `).bind(importedCandidates.length, importId).run();

      return c.json({
        success: true,
        importId,
        candidatesImported: importedCandidates.length,
        candidates: importedCandidates,
      }, 201);

    } catch (error: any) {
      // Update import record as failed
      await db.prepare(`
        UPDATE email_candidate_imports 
        SET import_status = 'failed', 
            error_message = ?,
            updated_at = datetime('now')
        WHERE id = ?
      `).bind(error.message, importId).run();

      throw error;
    }

  } catch (error: any) {
    console.error("Error parsing email candidates:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get email import history
app.get("/email-imports", async (c) => {
  try {
    const db = c.env.DB;
    const result = await db.prepare(`
      SELECT * FROM email_candidate_imports 
      ORDER BY created_at DESC 
      LIMIT 50
    `).all();

    return c.json({ imports: result.results || [] });
  } catch (error: any) {
    console.error("Error fetching email imports:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
