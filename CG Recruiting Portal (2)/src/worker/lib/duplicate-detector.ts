/**
 * Duplicate detection system for candidates
 */

interface CandidateRecord {
  id: number;
  email?: string | null;
  phone_mobile?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  full_name?: string | null;
  [key: string]: any;
}

interface DuplicateMatch {
  candidateId: number;
  matchType: 'email' | 'phone' | 'name';
  confidence: number;
}

/**
 * Normalize phone number for comparison
 */
function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '');
}

/**
 * Normalize name for comparison
 */
function normalizeName(name: string): string {
  return name.toLowerCase().trim().replace(/\s+/g, ' ');
}

/**
 * Calculate name similarity score (0-1)
 */
function calculateNameSimilarity(name1: string, name2: string): number {
  const n1 = normalizeName(name1);
  const n2 = normalizeName(name2);

  if (n1 === n2) return 1.0;

  // Check if one is contained in the other
  if (n1.includes(n2) || n2.includes(n1)) return 0.8;

  // Split into words and check overlap
  const words1 = n1.split(' ');
  const words2 = n2.split(' ');
  const commonWords = words1.filter(w => words2.includes(w)).length;
  const totalWords = Math.max(words1.length, words2.length);

  return commonWords / totalWords;
}

/**
 * Find duplicate candidates in database
 */
export async function findDuplicates(
  candidate: CandidateRecord,
  db: D1Database
): Promise<DuplicateMatch[]> {
  const matches: DuplicateMatch[] = [];

  // Check for email match
  if (candidate.email) {
    const emailMatch = await db.prepare(
      "SELECT id FROM candidates WHERE email = ? AND id != ?"
    ).bind(candidate.email, candidate.id).first();

    if (emailMatch) {
      matches.push({
        candidateId: emailMatch.id as number,
        matchType: 'email',
        confidence: 1.0
      });
    }
  }

  // Check for phone match
  if (candidate.phone_mobile) {
    const normalizedPhone = normalizePhone(candidate.phone_mobile);
    const phoneResults = await db.prepare(
      "SELECT id, phone_mobile FROM candidates WHERE phone_mobile IS NOT NULL AND id != ?"
    ).bind(candidate.id).all();

    for (const row of phoneResults.results || []) {
      if (row.phone_mobile && normalizePhone(row.phone_mobile as string) === normalizedPhone) {
        matches.push({
          candidateId: row.id as number,
          matchType: 'phone',
          confidence: 0.95
        });
      }
    }
  }

  // Check for name match (if high confidence and location matches)
  const fullName = candidate.full_name || 
    [candidate.first_name, candidate.last_name].filter(Boolean).join(' ');

  if (fullName && fullName.split(' ').length >= 2) {
    const nameResults = await db.prepare(`
      SELECT id, full_name, first_name, last_name, city, state 
      FROM candidates 
      WHERE id != ? AND (full_name IS NOT NULL OR (first_name IS NOT NULL AND last_name IS NOT NULL))
    `).bind(candidate.id).all();

    for (const row of nameResults.results || []) {
      const compareName = (row.full_name as string) || 
        [row.first_name, row.last_name].filter(Boolean).join(' ');
      
      const similarity = calculateNameSimilarity(fullName, compareName);
      
      // Require high name similarity
      if (similarity >= 0.9) {
        let confidence = similarity;

        // Boost confidence if location matches
        if (candidate.city && candidate.state && 
            row.city === candidate.city && row.state === candidate.state) {
          confidence = Math.min(1.0, confidence + 0.05);
        }

        if (confidence >= 0.85) {
          matches.push({
            candidateId: row.id as number,
            matchType: 'name',
            confidence
          });
        }
      }
    }
  }

  // Return unique matches sorted by confidence
  const uniqueMatches = new Map<number, DuplicateMatch>();
  for (const match of matches) {
    const existing = uniqueMatches.get(match.candidateId);
    if (!existing || match.confidence > existing.confidence) {
      uniqueMatches.set(match.candidateId, match);
    }
  }

  return Array.from(uniqueMatches.values()).sort((a, b) => b.confidence - a.confidence);
}

/**
 * Mark candidate as duplicate
 */
export async function markAsDuplicate(
  duplicateId: number,
  primaryId: number,
  matchType: string,
  confidence: number,
  db: D1Database
): Promise<void> {
  // Update duplicate candidate
  await db.prepare(`
    UPDATE candidates 
    SET is_duplicate = 1, 
        duplicate_of_candidate_id = ?,
        primary_candidate_id = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(primaryId, primaryId, duplicateId).run();

  // Record in duplicates table
  await db.prepare(`
    INSERT INTO candidate_duplicates 
    (primary_candidate_id, duplicate_candidate_id, match_type, match_confidence, created_at, updated_at)
    VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  `).bind(primaryId, duplicateId, matchType, confidence).run();
}

/**
 * Get all duplicates for a candidate
 */
export async function getDuplicates(
  candidateId: number,
  db: D1Database
): Promise<CandidateRecord[]> {
  const result = await db.prepare(`
    SELECT c.* 
    FROM candidates c
    INNER JOIN candidate_duplicates cd ON c.id = cd.duplicate_candidate_id
    WHERE cd.primary_candidate_id = ?
    ORDER BY cd.match_confidence DESC
  `).bind(candidateId).all();

  return result.results as CandidateRecord[];
}
