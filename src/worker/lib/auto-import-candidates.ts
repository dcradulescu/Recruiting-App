/**
 * Automatic candidate import system
 * Handles autonomous importing of scraped candidates into the main candidates table
 */

import { calculateQualityScore, getQualityRating } from './quality-scorer';
import { findDuplicates } from './duplicate-detector';

interface ScrapedCandidate {
  id: number;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  location: string | null;
  city?: string | null;
  state?: string | null;
  certifications: string | null;
  years_experience?: number | null;
  experience_years?: number | null;
  availability: string | null;
  source: string;
  source_url: string;
  raw_data: string | null;
  [key: string]: any;
}

export interface AutoImportResult {
  imported: number;
  skippedDuplicates: number;
  mergedDuplicates: number;
  errors: number;
  candidateIds: number[];
}

/**
 * Auto-import scraped candidates into the main candidates table
 */
export async function autoImportScrapedCandidates(
  db: D1Database,
  minQualityScore: number = 30
): Promise<AutoImportResult> {
  const result: AutoImportResult = {
    imported: 0,
    skippedDuplicates: 0,
    mergedDuplicates: 0,
    errors: 0,
    candidateIds: []
  };

  try {
    // Get all unprocessed scraped candidates
    const scrapedCandidates = await db.prepare(`
      SELECT * FROM scraped_candidates 
      WHERE status IN ('new', 'pending')
      ORDER BY created_at DESC
      LIMIT 100
    `).all();

    console.log(`[Auto-Import] Processing ${scrapedCandidates.results?.length || 0} scraped candidates`);

    for (const scraped of scrapedCandidates.results || []) {
      const scrapedCandidate = scraped as any as ScrapedCandidate;

      try {
        // Convert scraped candidate to standard candidate format
        const candidateData = convertScrapedToCandidate(scrapedCandidate);

        // Calculate quality score
        const qualityScore = calculateQualityScore(candidateData);
        const qualityRating = getQualityRating(qualityScore.overall);

        // Skip low-quality candidates
        if (qualityScore.overall < minQualityScore) {
          console.log(`[Auto-Import] Skipping candidate ${scrapedCandidate.id} - quality score ${qualityScore.overall} below threshold`);
          await db.prepare(`
            UPDATE scraped_candidates 
            SET status = 'rejected_low_quality', 
                notes = 'Quality score too low for auto-import',
                updated_at = datetime('now')
            WHERE id = ?
          `).bind(scrapedCandidate.id).run();
          continue;
        }

        // Check for duplicates
        const duplicates = await findDuplicates(candidateData, db);

        if (duplicates.length > 0) {
          // Found duplicate - handle automatically
          const primaryDuplicate = duplicates[0];
          
          console.log(`[Auto-Import] Found duplicate for ${scrapedCandidate.first_name} ${scrapedCandidate.last_name} - candidate ${primaryDuplicate.candidateId}`);

          // Get the existing candidate
          const existingCandidate = await db.prepare(
            'SELECT * FROM candidates WHERE id = ?'
          ).bind(primaryDuplicate.candidateId).first();

          if (existingCandidate) {
            // Compare quality scores - if scraped candidate is higher quality, merge new data into existing
            const existingQuality = calculateQualityScore(existingCandidate as any);

            if (qualityScore.overall > existingQuality.overall) {
              // New candidate has better data - update existing record with new info
              await updateCandidateWithBetterData(db, primaryDuplicate.candidateId, candidateData, existingCandidate as any);
              console.log(`[Auto-Import] Updated existing candidate ${primaryDuplicate.candidateId} with better data`);
            }

            // Mark scraped candidate as duplicate
            await db.prepare(`
              UPDATE scraped_candidates 
              SET status = 'duplicate', 
                  notes = ?,
                  updated_at = datetime('now')
              WHERE id = ?
            `).bind(`Duplicate of candidate ID ${primaryDuplicate.candidateId}`, scrapedCandidate.id).run();

            result.skippedDuplicates++;
          }
          
          continue;
        }

        // No duplicates - import as new candidate
        const insertResult = await insertCandidate(db, candidateData, qualityScore, qualityRating);

        // Mark scraped candidate as imported
        await db.prepare(`
          UPDATE scraped_candidates 
          SET status = 'imported', 
              notes = ?,
              updated_at = datetime('now')
          WHERE id = ?
        `).bind(`Imported as candidate ID ${insertResult.candidateId}`, scrapedCandidate.id).run();

        result.imported++;
        result.candidateIds.push(insertResult.candidateId);

        console.log(`[Auto-Import] Imported candidate ${insertResult.candidateId} - ${candidateData.full_name} (quality: ${qualityScore.overall})`);

      } catch (error: any) {
        console.error(`[Auto-Import] Error processing scraped candidate ${scrapedCandidate.id}:`, error);
        
        await db.prepare(`
          UPDATE scraped_candidates 
          SET status = 'error', 
              notes = ?,
              updated_at = datetime('now')
          WHERE id = ?
        `).bind(`Import error: ${error.message}`, scrapedCandidate.id).run();

        result.errors++;
      }
    }

  } catch (error: any) {
    console.error('[Auto-Import] Fatal error in auto-import process:', error);
    throw error;
  }

  return result;
}

/**
 * Convert scraped candidate format to standard candidate format
 */
function convertScrapedToCandidate(scraped: ScrapedCandidate): any {
  // Parse certifications if stored as JSON
  let certifications: string[] = [];
  if (scraped.certifications) {
    try {
      certifications = JSON.parse(scraped.certifications);
    } catch {
      certifications = scraped.certifications.split(',').map(c => c.trim());
    }
  }

  // Parse raw data if available for additional fields
  let rawData: any = {};
  if (scraped.raw_data) {
    try {
      rawData = JSON.parse(scraped.raw_data);
    } catch {
      rawData = {};
    }
  }

  // Extract city and state from location if not separate
  let city = scraped.city;
  let state = scraped.state;
  if (!city && !state && scraped.location) {
    const parts = scraped.location.split(',').map(p => p.trim());
    if (parts.length >= 2) {
      city = parts[0];
      state = parts[1];
    }
  }

  const timestamp = Date.now();
  const platform = scraped.source.toUpperCase().replace(/[^A-Z]/g, '');
  const namePart = scraped.first_name ? scraped.first_name.toUpperCase() : 'UNKNOWN';
  const candidate_id = `${platform}-${namePart}-${timestamp}`;

  return {
    candidate_id,
    source_platform: scraped.source,
    first_name: scraped.first_name,
    last_name: scraped.last_name,
    full_name: `${scraped.first_name} ${scraped.last_name}`.trim(),
    email: scraped.email,
    phone_mobile: scraped.phone,
    city,
    state,
    years_experience: scraped.years_experience || scraped.experience_years || 0,
    is_cna: certifications.some(c => c.toLowerCase().includes('cna')),
    cpr_certified: certifications.some(c => c.toLowerCase().includes('cpr')),
    bls_certified: certifications.some(c => c.toLowerCase().includes('bls')),
    first_aid_certified: certifications.some(c => c.toLowerCase().includes('first aid')),
    employment_type_preference: scraped.availability,
    profile_url: scraped.source_url,
    ats_status: 'New',
    internal_notes: 'Auto-imported from scraper',
    // Include any additional fields from raw data
    ...rawData
  };
}

/**
 * Insert new candidate into database
 */
async function insertCandidate(
  db: D1Database,
  candidateData: any,
  qualityScore: any,
  qualityRating: string
): Promise<{ candidateId: number }> {
  const fields = [
    'candidate_id', 'source_platform', 'first_name', 'last_name', 'full_name',
    'email', 'phone_mobile', 'city', 'state', 'years_experience',
    'is_cna', 'cpr_certified', 'bls_certified', 'first_aid_certified',
    'employment_type_preference', 'profile_url', 'ats_status', 'internal_notes',
    'quality_score', 'completeness_score', 'recency_score', 'engagement_score',
    'source_quality_rating', 'last_quality_check_at'
  ];

  const values = [
    candidateData.candidate_id,
    candidateData.source_platform,
    candidateData.first_name,
    candidateData.last_name,
    candidateData.full_name,
    candidateData.email,
    candidateData.phone_mobile,
    candidateData.city,
    candidateData.state,
    candidateData.years_experience,
    candidateData.is_cna ? 1 : 0,
    candidateData.cpr_certified ? 1 : 0,
    candidateData.bls_certified ? 1 : 0,
    candidateData.first_aid_certified ? 1 : 0,
    candidateData.employment_type_preference,
    candidateData.profile_url,
    candidateData.ats_status,
    candidateData.internal_notes,
    qualityScore.overall,
    qualityScore.completeness,
    qualityScore.recency,
    qualityScore.engagement,
    qualityRating,
    new Date().toISOString()
  ];

  const placeholders = values.map(() => '?').join(', ');
  const query = `
    INSERT INTO candidates (${fields.join(', ')}, created_at, updated_at)
    VALUES (${placeholders}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  `;

  const result = await db.prepare(query).bind(...values).run();

  return { candidateId: result.meta.last_row_id as number };
}

/**
 * Update existing candidate with better data from new scraped profile
 */
async function updateCandidateWithBetterData(
  db: D1Database,
  candidateId: number,
  newData: any,
  existingData: any
): Promise<void> {
  const updates: string[] = [];
  const values: any[] = [];

  // Compare fields and update if new data is better (non-null/non-empty)
  const fieldsToCheck = [
    'email', 'phone_mobile', 'city', 'state', 'years_experience',
    'employment_type_preference', 'profile_url'
  ];

  for (const field of fieldsToCheck) {
    const newValue = newData[field];
    const existingValue = existingData[field];

    if (newValue && (!existingValue || existingValue === '')) {
      updates.push(`${field} = ?`);
      values.push(newValue);
    }
  }

  // Update boolean fields if new data has them true and existing doesn't
  const boolFields = ['is_cna', 'cpr_certified', 'bls_certified', 'first_aid_certified'];
  for (const field of boolFields) {
    if (newData[field] && !existingData[field]) {
      updates.push(`${field} = ?`);
      values.push(1);
    }
  }

  if (updates.length > 0) {
    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(candidateId);

    const query = `UPDATE candidates SET ${updates.join(', ')} WHERE id = ?`;
    await db.prepare(query).bind(...values).run();
  }
}
