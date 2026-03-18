type Env = {
  DB: D1Database;
};

export interface FunnelStageData {
  stage: string;
  count: number;
  percentage: number;
  conversionRate?: number;
  candidates: CandidateInStage[];
}

export interface CandidateInStage {
  id: number;
  name: string;
  email: string;
  phone: string;
  enteredStageAt: string;
  daysInStage: number;
  source: 'scraped' | 'application';
}

export interface FunnelMetrics {
  dateRange: {
    startDate: string;
    endDate: string;
  };
  stages: FunnelStageData[];
  overallConversionRate: number;
  totalContacts: number;
  totalHires: number;
  averageTimeToHire: number;
}

export async function getFunnelMetrics(
  env: Env,
  startDate?: string,
  endDate?: string
): Promise<FunnelMetrics> {
  const db = env.DB;
  
  // Default to last 30 days if no date range provided
  const end = endDate || new Date().toISOString().split('T')[0];
  const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const stages: FunnelStageData[] = [];

  // Stage 1: Contact (all candidates + applicants in date range)
  const contactsQuery = `
    SELECT 
      'scraped' as source_type,
      id,
      COALESCE(first_name || ' ' || last_name, full_name) as name,
      email,
      phone,
      created_at as entered_at,
      'contact' as current_stage
    FROM scraped_candidates
    WHERE DATE(created_at) >= DATE(?) AND DATE(created_at) <= DATE(?)
    
    UNION ALL
    
    SELECT 
      'applicant' as source_type,
      id,
      first_name || ' ' || last_name as name,
      email,
      phone,
      created_at as entered_at,
      'contact' as current_stage
    FROM applicants
    WHERE DATE(created_at) >= DATE(?) AND DATE(created_at) <= DATE(?)
      AND (rejected_at IS NULL OR DATE(rejected_at) > DATE(?))
  `;
  
  const contacts = await db.prepare(contactsQuery)
    .bind(start, end, start, end, end)
    .all();

  const contactCandidates: CandidateInStage[] = (contacts.results || []).map((row: any) => ({
    id: row.id,
    name: row.name || 'Unknown',
    email: row.email || '',
    phone: row.phone || '',
    enteredStageAt: row.entered_at,
    daysInStage: Math.floor((Date.now() - new Date(row.entered_at).getTime()) / (1000 * 60 * 60 * 24)),
    source: row.source_type === 'candidate' ? 'scraped' : 'application'
  }));

  stages.push({
    stage: 'Contact',
    count: contactCandidates.length,
    percentage: 100,
    candidates: contactCandidates
  });

  // Stage 2: Application (those with application_completed_at)
  const applicationsQuery = `
    SELECT 
      'applicant' as source_type,
      a.id,
      a.first_name || ' ' || a.last_name as name,
      a.email,
      a.phone,
      app.submitted_at as entered_at
    FROM applicants a
    JOIN applications app ON app.applicant_id = a.id
    WHERE DATE(a.created_at) >= DATE(?) AND DATE(a.created_at) <= DATE(?)
      AND app.submitted_at IS NOT NULL
      AND (a.rejected_at IS NULL OR DATE(a.rejected_at) > DATE(?))
  `;

  const applications = await db.prepare(applicationsQuery)
    .bind(start, end, end)
    .all();

  const applicationCandidates: CandidateInStage[] = (applications.results || []).map((row: any) => ({
    id: row.id,
    name: row.name || 'Unknown',
    email: row.email || '',
    phone: row.phone || '',
    enteredStageAt: row.entered_at,
    daysInStage: Math.floor((Date.now() - new Date(row.entered_at).getTime()) / (1000 * 60 * 60 * 24)),
    source: row.source_type === 'candidate' ? 'scraped' : 'application'
  }));

  const appPercentage = contactCandidates.length > 0 
    ? (applicationCandidates.length / contactCandidates.length) * 100 
    : 0;

  stages.push({
    stage: 'Application',
    count: applicationCandidates.length,
    percentage: appPercentage,
    conversionRate: appPercentage,
    candidates: applicationCandidates
  });

  // Stage 3: Interview 1 (those with interview1_completed_at)
  const interview1Query = `
    SELECT 
      'applicant' as source_type,
      id,
      first_name || ' ' || last_name as name,
      email,
      phone,
      interview1_completed_at as entered_at
    FROM applicants
    WHERE DATE(created_at) >= DATE(?) AND DATE(created_at) <= DATE(?)
      AND interview1_completed_at IS NOT NULL
      AND (rejected_at IS NULL OR DATE(rejected_at) > DATE(?))
  `;

  const interview1s = await db.prepare(interview1Query)
    .bind(start, end, end)
    .all();

  const interview1Candidates: CandidateInStage[] = (interview1s.results || []).map((row: any) => ({
    id: row.id,
    name: row.name || 'Unknown',
    email: row.email || '',
    phone: row.phone || '',
    enteredStageAt: row.entered_at,
    daysInStage: Math.floor((Date.now() - new Date(row.entered_at).getTime()) / (1000 * 60 * 60 * 24)),
    source: row.source_type === 'candidate' ? 'scraped' : 'application'
  }));

  const int1Percentage = applicationCandidates.length > 0 
    ? (interview1Candidates.length / applicationCandidates.length) * 100 
    : 0;

  stages.push({
    stage: 'Interview 1',
    count: interview1Candidates.length,
    percentage: contactCandidates.length > 0 ? (interview1Candidates.length / contactCandidates.length) * 100 : 0,
    conversionRate: int1Percentage,
    candidates: interview1Candidates
  });

  // Stage 4: Background Check
  const bgCheckQuery = `
    SELECT 
      'applicant' as source_type,
      id,
      first_name || ' ' || last_name as name,
      email,
      phone,
      background_check_completed_at as entered_at
    FROM applicants
    WHERE DATE(created_at) >= DATE(?) AND DATE(created_at) <= DATE(?)
      AND background_check_completed_at IS NOT NULL
      AND (rejected_at IS NULL OR DATE(rejected_at) > DATE(?))
  `;

  const bgChecks = await db.prepare(bgCheckQuery)
    .bind(start, end, end)
    .all();

  const bgCheckCandidates: CandidateInStage[] = (bgChecks.results || []).map((row: any) => ({
    id: row.id,
    name: row.name || 'Unknown',
    email: row.email || '',
    phone: row.phone || '',
    enteredStageAt: row.entered_at,
    daysInStage: Math.floor((Date.now() - new Date(row.entered_at).getTime()) / (1000 * 60 * 60 * 24)),
    source: row.source_type === 'candidate' ? 'scraped' : 'application'
  }));

  const bgPercentage = interview1Candidates.length > 0 
    ? (bgCheckCandidates.length / interview1Candidates.length) * 100 
    : 0;

  stages.push({
    stage: 'Background Check',
    count: bgCheckCandidates.length,
    percentage: contactCandidates.length > 0 ? (bgCheckCandidates.length / contactCandidates.length) * 100 : 0,
    conversionRate: bgPercentage,
    candidates: bgCheckCandidates
  });

  // Stage 5: Interview 2
  const interview2Query = `
    SELECT 
      'applicant' as source_type,
      id,
      first_name || ' ' || last_name as name,
      email,
      phone,
      interview2_completed_at as entered_at
    FROM applicants
    WHERE DATE(created_at) >= DATE(?) AND DATE(created_at) <= DATE(?)
      AND interview2_completed_at IS NOT NULL
      AND (rejected_at IS NULL OR DATE(rejected_at) > DATE(?))
  `;

  const interview2s = await db.prepare(interview2Query)
    .bind(start, end, end)
    .all();

  const interview2Candidates: CandidateInStage[] = (interview2s.results || []).map((row: any) => ({
    id: row.id,
    name: row.name || 'Unknown',
    email: row.email || '',
    phone: row.phone || '',
    enteredStageAt: row.entered_at,
    daysInStage: Math.floor((Date.now() - new Date(row.entered_at).getTime()) / (1000 * 60 * 60 * 24)),
    source: row.source_type === 'candidate' ? 'scraped' : 'application'
  }));

  const int2Percentage = bgCheckCandidates.length > 0 
    ? (interview2Candidates.length / bgCheckCandidates.length) * 100 
    : 0;

  stages.push({
    stage: 'Interview 2',
    count: interview2Candidates.length,
    percentage: contactCandidates.length > 0 ? (interview2Candidates.length / contactCandidates.length) * 100 : 0,
    conversionRate: int2Percentage,
    candidates: interview2Candidates
  });

  // Stage 6: Hired
  const hiredQuery = `
    SELECT 
      'applicant' as source_type,
      id,
      first_name || ' ' || last_name as name,
      email,
      phone,
      hired_at as entered_at
    FROM applicants
    WHERE DATE(created_at) >= DATE(?) AND DATE(created_at) <= DATE(?)
      AND hired_at IS NOT NULL
  `;

  const hired = await db.prepare(hiredQuery)
    .bind(start, end)
    .all();

  const hiredCandidates: CandidateInStage[] = (hired.results || []).map((row: any) => ({
    id: row.id,
    name: row.name || 'Unknown',
    email: row.email || '',
    phone: row.phone || '',
    enteredStageAt: row.entered_at,
    daysInStage: Math.floor((Date.now() - new Date(row.entered_at).getTime()) / (1000 * 60 * 60 * 24)),
    source: row.source_type === 'candidate' ? 'scraped' : 'application'
  }));

  const hiredPercentage = interview2Candidates.length > 0 
    ? (hiredCandidates.length / interview2Candidates.length) * 100 
    : 0;

  stages.push({
    stage: 'Hired',
    count: hiredCandidates.length,
    percentage: contactCandidates.length > 0 ? (hiredCandidates.length / contactCandidates.length) * 100 : 0,
    conversionRate: hiredPercentage,
    candidates: hiredCandidates
  });

  // Calculate overall metrics
  const overallConversionRate = contactCandidates.length > 0 
    ? (hiredCandidates.length / contactCandidates.length) * 100 
    : 0;

  // Calculate average time to hire
  let totalTimeToHire = 0;
  for (const candidate of hiredCandidates) {
    const contactDate = contactCandidates.find(c => c.id === candidate.id)?.enteredStageAt;
    if (contactDate) {
      const days = Math.floor((new Date(candidate.enteredStageAt).getTime() - new Date(contactDate).getTime()) / (1000 * 60 * 60 * 24));
      totalTimeToHire += days;
    }
  }
  const averageTimeToHire = hiredCandidates.length > 0 ? totalTimeToHire / hiredCandidates.length : 0;

  return {
    dateRange: {
      startDate: start,
      endDate: end
    },
    stages,
    overallConversionRate,
    totalContacts: contactCandidates.length,
    totalHires: hiredCandidates.length,
    averageTimeToHire
  };
}

export async function getRejectionReasons(env: Env): Promise<any[]> {
  const db = env.DB;
  const result = await db.prepare(`
    SELECT * FROM rejection_reasons WHERE is_active = 1 ORDER BY reason_title
  `).all();
  return result.results || [];
}

export async function getRejectedCandidates(
  env: Env,
  startDate?: string,
  endDate?: string
): Promise<any[]> {
  const db = env.DB;
  
  const end = endDate || new Date().toISOString().split('T')[0];
  const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const query = `
    SELECT 
      'applicant' as source_type,
      id,
      first_name || ' ' || last_name as name,
      email,
      phone,
      rejected_at,
      rejection_reason
    FROM applicants
    WHERE rejected_at IS NOT NULL
      AND DATE(rejected_at) >= DATE(?) AND DATE(rejected_at) <= DATE(?)
    
    ORDER BY rejected_at DESC
  `;

  const result = await db.prepare(query)
    .bind(start, end)
    .all();

  return result.results || [];
}
