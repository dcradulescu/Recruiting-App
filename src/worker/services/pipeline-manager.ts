/**
 * Pipeline Manager Service
 * Automatically updates candidate pipeline stages based on actions taken
 */

type Env = {
  DB: D1Database;
};

export interface PipelineStageUpdate {
  applicantId?: number;
  scrapedCandidateId?: number;
  newStage: string;
  timestamp?: string;
  notes?: string;
}

/**
 * Update pipeline stage for an applicant
 */
export async function updateApplicantStage(
  env: Env,
  applicantId: number,
  stage: 'contacted' | 'application' | 'interview1' | 'background_check' | 'interview2' | 'hired',
  notes?: string
): Promise<void> {
  const db = env.DB;
  const now = new Date().toISOString();
  
  // Map stage to timestamp field
  const stageFieldMap: Record<string, string> = {
    'contacted': 'contacted_at',
    'application': 'application_completed_at',
    'interview1': 'interview1_completed_at',
    'background_check': 'background_check_completed_at',
    'interview2': 'interview2_completed_at',
    'hired': 'hired_at'
  };
  
  const timestampField = stageFieldMap[stage];
  if (!timestampField) {
    console.error(`Invalid stage: ${stage}`);
    return;
  }
  
  // Update applicant record
  await db.prepare(`
    UPDATE applicants 
    SET pipeline_stage = ?,
        ${timestampField} = ?,
        updated_at = ?
    WHERE id = ?
  `).bind(stage, now, now, applicantId).run();
  
  // Record in pipeline history
  const fromStage = await db.prepare(`
    SELECT pipeline_stage FROM applicants WHERE id = ?
  `).bind(applicantId).first();
  
  await db.prepare(`
    INSERT INTO pipeline_stage_history (applicant_id, from_stage, to_stage, notes, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).bind(
    applicantId,
    (fromStage as any)?.pipeline_stage || null,
    stage,
    notes || null,
    now
  ).run();
  
  console.log(`Applicant ${applicantId} moved to stage: ${stage}`);
}

/**
 * Update pipeline stage for a scraped candidate
 */
export async function updateScrapedCandidateStage(
  env: Env,
  candidateId: number,
  status: 'new' | 'contacted' | 'application' | 'interview1' | 'background_check' | 'interview2' | 'hired' | 'rejected'
): Promise<void> {
  const db = env.DB;
  const now = new Date().toISOString();
  
  // Update scraped_candidates record
  await db.prepare(`
    UPDATE scraped_candidates 
    SET status = ?,
        ats_status = ?,
        updated_at = ?,
        last_contacted_at = ?
    WHERE id = ?
  `).bind(status, status, now, status === 'contacted' ? now : null, candidateId).run();
  
  console.log(`Scraped candidate ${candidateId} moved to status: ${status}`);
}

/**
 * Create applicant from scraped candidate when they apply
 */
export async function convertScrapedToApplicant(
  env: Env,
  scrapedCandidateId: number,
  email: string,
  phone: string,
  firstName: string,
  lastName: string
): Promise<number> {
  const db = env.DB;
  const now = new Date().toISOString();
  
  // Check if applicant already exists
  const existing = await db.prepare(`
    SELECT id FROM applicants WHERE email = ?
  `).bind(email).first() as { id: number } | null;
  
  if (existing) {
    // Update existing applicant to application stage
    await updateApplicantStage(env, existing.id, 'application', 'Application submitted');
    return existing.id;
  }
  
  // Create new applicant
  const result = await db.prepare(`
    INSERT INTO applicants (
      first_name, last_name, email, phone,
      status, pipeline_stage, application_completed_at,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, 'application', 'application', ?, ?, ?)
  `).bind(firstName, lastName, email, phone, now, now, now).run();
  
  const applicantId = result.meta.last_row_id;
  
  // Update scraped candidate to link to applicant
  await db.prepare(`
    UPDATE scraped_candidates 
    SET status = 'application',
        ats_status = 'application',
        updated_at = ?
    WHERE id = ?
  `).bind(now, scrapedCandidateId).run();
  
  console.log(`Converted scraped candidate ${scrapedCandidateId} to applicant ${applicantId}`);
  
  return applicantId;
}

/**
 * Mark application as completed (for traditional form submissions)
 */
export async function completeApplication(
  env: Env,
  applicantId: number
): Promise<void> {
  await updateApplicantStage(env, applicantId, 'application', 'Standard application completed');
}

/**
 * Mark interview 1 as completed (phone or avatar)
 */
export async function completeInterview1(
  env: Env,
  applicantId: number,
  interviewType: 'phone' | 'avatar'
): Promise<void> {
  await updateApplicantStage(
    env, 
    applicantId, 
    'interview1', 
    `${interviewType === 'phone' ? 'Phone' : 'Avatar'} interview completed`
  );
}

/**
 * Mark background check as started
 */
export async function startBackgroundCheck(
  env: Env,
  applicantId: number
): Promise<void> {
  const db = env.DB;
  const now = new Date().toISOString();
  
  await db.prepare(`
    UPDATE applicants 
    SET background_check_started_at = ?,
        updated_at = ?
    WHERE id = ?
  `).bind(now, now, applicantId).run();
  
  console.log(`Background check started for applicant ${applicantId}`);
}

/**
 * Mark background check as completed
 */
export async function completeBackgroundCheck(
  env: Env,
  applicantId: number,
  result: 'pass' | 'fail'
): Promise<void> {
  if (result === 'pass') {
    await updateApplicantStage(env, applicantId, 'background_check', 'Background check passed');
  } else {
    // Reject if background check fails
    const db = env.DB;
    const now = new Date().toISOString();
    
    await db.prepare(`
      UPDATE applicants 
      SET rejected_at = ?,
          rejection_reason = 'Background check failed',
          updated_at = ?
      WHERE id = ?
    `).bind(now, now, applicantId).run();
    
    console.log(`Applicant ${applicantId} rejected due to failed background check`);
  }
}

/**
 * Mark interview 2 as completed
 */
export async function completeInterview2(
  env: Env,
  applicantId: number
): Promise<void> {
  await updateApplicantStage(env, applicantId, 'interview2', 'Second interview completed');
}

/**
 * Mark candidate as hired
 */
export async function hireCandidate(
  env: Env,
  applicantId: number
): Promise<void> {
  await updateApplicantStage(env, applicantId, 'hired', 'Candidate hired');
}

/**
 * Reject a candidate
 */
export async function rejectCandidate(
  env: Env,
  applicantId: number,
  reason: string
): Promise<void> {
  const db = env.DB;
  const now = new Date().toISOString();
  
  await db.prepare(`
    UPDATE applicants 
    SET rejected_at = ?,
        rejection_reason = ?,
        updated_at = ?
    WHERE id = ?
  `).bind(now, reason, now, applicantId).run();
  
  console.log(`Applicant ${applicantId} rejected: ${reason}`);
}
