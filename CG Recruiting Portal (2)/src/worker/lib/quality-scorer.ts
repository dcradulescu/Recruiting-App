/**
 * Quality scoring system for candidates
 */

interface CandidateData {
  first_name?: string | null;
  last_name?: string | null;
  full_name?: string | null;
  email?: string | null;
  phone_mobile?: string | null;
  city?: string | null;
  state?: string | null;
  zip_code?: string | null;
  years_experience?: number | null;
  is_cna?: boolean | null;
  cpr_certified?: boolean | null;
  bls_certified?: boolean | null;
  first_aid_certified?: boolean | null;
  desired_hourly_rate?: number | null;
  available_shifts?: string | null;
  specializations?: string | null;
  created_at?: string | null;
  profile_checked_in_date?: string | null;
  [key: string]: any;
}

interface QualityScore {
  overall: number;
  completeness: number;
  recency: number;
  engagement: number;
  details: {
    hasName: boolean;
    hasEmail: boolean;
    hasPhone: boolean;
    hasLocation: boolean;
    hasCertifications: boolean;
    hasExperience: boolean;
    hasAvailability: boolean;
    hasPayExpectations: boolean;
    daysOld: number;
  };
}

/**
 * Calculate completeness score based on filled fields
 */
function calculateCompleteness(candidate: CandidateData): number {
  const criticalFields = [
    candidate.first_name || candidate.last_name || candidate.full_name,
    candidate.email,
    candidate.phone_mobile,
  ];

  const importantFields = [
    candidate.city,
    candidate.state,
    candidate.years_experience,
    candidate.is_cna || candidate.cpr_certified || candidate.bls_certified,
    candidate.available_shifts,
  ];

  const bonusFields = [
    candidate.zip_code,
    candidate.desired_hourly_rate,
    candidate.specializations,
  ];

  const criticalScore = criticalFields.filter(Boolean).length / criticalFields.length * 50;
  const importantScore = importantFields.filter(Boolean).length / importantFields.length * 35;
  const bonusScore = bonusFields.filter(Boolean).length / bonusFields.length * 15;

  return Math.round(criticalScore + importantScore + bonusScore);
}

/**
 * Calculate recency score based on profile age
 */
function calculateRecency(candidate: CandidateData): number {
  const dateStr = candidate.profile_checked_in_date || candidate.created_at;
  if (!dateStr) return 50; // neutral score if no date

  const date = new Date(dateStr);
  const now = new Date();
  const daysOld = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

  if (daysOld < 7) return 100;
  if (daysOld < 30) return 90;
  if (daysOld < 60) return 75;
  if (daysOld < 90) return 60;
  if (daysOld < 180) return 40;
  return 20;
}

/**
 * Calculate engagement score based on interaction history
 */
function calculateEngagement(candidate: CandidateData): number {
  let score = 50; // baseline

  // Has been contacted
  if (candidate.last_contacted_at) score += 20;

  // Has application history
  if (candidate.application_date) score += 15;

  // Has updated profile recently
  if (candidate.updated_at && candidate.created_at) {
    const created = new Date(candidate.created_at);
    const updated = new Date(candidate.updated_at);
    if (updated > created) score += 15;
  }

  return Math.min(100, score);
}

/**
 * Calculate overall quality score for a candidate
 */
export function calculateQualityScore(candidate: CandidateData): QualityScore {
  const completeness = calculateCompleteness(candidate);
  const recency = calculateRecency(candidate);
  const engagement = calculateEngagement(candidate);

  // Weighted average: completeness (50%), recency (30%), engagement (20%)
  const overall = Math.round(
    completeness * 0.5 + 
    recency * 0.3 + 
    engagement * 0.2
  );

  const dateStr = candidate.profile_checked_in_date || candidate.created_at;
  const daysOld = dateStr 
    ? Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  return {
    overall,
    completeness,
    recency,
    engagement,
    details: {
      hasName: !!(candidate.first_name || candidate.last_name || candidate.full_name),
      hasEmail: !!candidate.email,
      hasPhone: !!candidate.phone_mobile,
      hasLocation: !!(candidate.city && candidate.state),
      hasCertifications: !!(candidate.is_cna || candidate.cpr_certified || candidate.bls_certified),
      hasExperience: !!candidate.years_experience,
      hasAvailability: !!candidate.available_shifts,
      hasPayExpectations: !!candidate.desired_hourly_rate,
      daysOld,
    }
  };
}

/**
 * Determine quality rating category
 */
export function getQualityRating(score: number): string {
  if (score >= 80) return 'excellent';
  if (score >= 60) return 'good';
  if (score >= 40) return 'fair';
  return 'poor';
}

/**
 * Check if candidate meets quality threshold
 */
export function meetsQualityThreshold(candidate: CandidateData, threshold: number = 50): boolean {
  const score = calculateQualityScore(candidate);
  return score.overall >= threshold;
}
