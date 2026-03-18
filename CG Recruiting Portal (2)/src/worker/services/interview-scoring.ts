/**
 * Interview Scoring System
 * Evaluates all application types with emphasis on compassion, care quality, and red flags
 * Aligned with mission of love and compassionate caregiving
 */

export interface InterviewScores {
  compassionAndEmpathy: number;
  caregivingSkills: number;
  experience: number;
  educationAndCertifications: number;
  workHistory: number;
  redFlags: number;
  overall: number;
}

export interface ScoringResult {
  scores: InterviewScores;
  notes: string[];
  redFlagsList: string[];
}

/**
 * Calculate scores from application data (all types: standard, phone, avatar)
 * Emphasis on compassion, empathy, and red flags
 */
export function calculateInterviewScores(data: any): ScoringResult {
  const scores: InterviewScores = {
    compassionAndEmpathy: 0,
    caregivingSkills: 0,
    experience: 0,
    educationAndCertifications: 0,
    workHistory: 0,
    redFlags: 100, // Start at 100, deduct for each red flag
    overall: 0
  };

  const notes: string[] = [];
  const redFlagsList: string[] = [];

  // ============================================================================
  // RED FLAGS ASSESSMENT (Start at 100, heavily penalized)
  // Criminal background, work authorization issues, negative indicators
  // ============================================================================
  
  // Criminal background - MAJOR red flag
  const hasCriminalRecord = data.has_criminal_record || data.hasCriminalRecord || data.criminal_background === 'Yes' || data.criminal_background === true;
  if (hasCriminalRecord) {
    scores.redFlags -= 60; // Massive penalty
    redFlagsList.push('Criminal background disclosed');
    const explanation = data.criminal_explanation || data.criminalExplanation;
    if (explanation && explanation !== 'NA' && explanation.length > 5) {
      scores.redFlags += 10; // Small recovery if explained
      notes.push('Criminal background explained - requires thorough review');
    } else {
      notes.push('CRITICAL: Criminal background with no/minimal explanation');
    }
  }

  // Work authorization
  const isUSCitizen = data.is_us_citizen || data.isUSCitizen || data.us_citizen === true || data.us_citizen === 'yes';
  if (!isUSCitizen) {
    scores.redFlags -= 20;
    redFlagsList.push('Not a US citizen - verify work authorization');
  }

  // Negative TB test (lack of it is a red flag)
  const hasNegativeTB = data.negative_tb_test || data.negativeTBTest;
  if (hasNegativeTB === false || hasNegativeTB === 'No') {
    scores.redFlags -= 15;
    redFlagsList.push('No negative TB test on file');
  }

  // Transportation issues for home care
  const hasVehicle = data.owns_vehicle || data.ownsVehicle || data.has_vehicle === true || data.has_vehicle === 'yes';
  if (!hasVehicle) {
    scores.redFlags -= 10;
    redFlagsList.push('No personal vehicle - may limit availability');
  }

  // Work history gaps or problems
  const lastLeaveReason = data.last_leave_reason || data.lastLeaveReason || '';
  const suspiciousReasons = ['fired', 'terminated', 'dismissed', 'let go', 'conflict'];
  if (suspiciousReasons.some(term => lastLeaveReason.toLowerCase().includes(term))) {
    scores.redFlags -= 15;
    redFlagsList.push('Concerning previous termination reason');
  }

  scores.redFlags = Math.max(0, scores.redFlags);

  // ============================================================================
  // COMPASSION & EMPATHY (25% weight)
  // Based on specialized care skills showing emotional intelligence and patience
  // ============================================================================
  
  let compassionScore = 0;
  
  // Specialized emotional care skills (phone interview ratings 0-5, or standard form experience levels)
  const dementiaSkill = extractSkillLevel(data, ['dementia_care_rating', 'skill_dementia', 'skillDementia']);
  const endOfLifeSkill = extractSkillLevel(data, ['end_of_life_rating', 'skill_end_of_life', 'skillEndOfLife']);
  const feedingSkill = extractSkillLevel(data, ['feeding_rating', 'skill_feeding', 'skillFeeding']);
  const bathingSkill = extractSkillLevel(data, ['bathing_rating', 'skill_bed_bath', 'skill_shower', 'skillBedBath']);
  
  // Dementia care requires patience and compassion (highest weight)
  compassionScore += dementiaSkill * 30;
  
  // End of life care requires deep empathy
  compassionScore += endOfLifeSkill * 30;
  
  // Personal care tasks (feeding, bathing) show comfort with dignity
  compassionScore += feedingSkill * 20;
  compassionScore += bathingSkill * 20;

  scores.compassionAndEmpathy = Math.min(100, compassionScore);

  if (scores.compassionAndEmpathy >= 80) {
    notes.push('Exceptional compassion and empathy - specialized in sensitive care');
  } else if (scores.compassionAndEmpathy >= 60) {
    notes.push('Good empathy skills with patient care experience');
  } else if (scores.compassionAndEmpathy < 40) {
    notes.push('Limited experience with emotionally demanding care situations');
  }

  // ============================================================================
  // CAREGIVING SKILLS (20% weight)
  // Technical abilities: transfers, medical tasks, mobility assistance
  // ============================================================================
  
  let skillsScore = 0;
  
  const transferSkill = extractSkillLevel(data, ['transferring_rating', 'skill_transferring', 'skillTransferring']);
  const hoyerSkill = extractSkillLevel(data, ['hoyer_lift_rating', 'skill_hoyer_lift', 'skillHoyerLift']);
  const medicationSkill = extractSkillLevel(data, ['skill_medication_reminders', 'skillMedicationReminders']);
  const vitalSignsSkill = extractSkillLevel(data, ['skill_vital_signs', 'skillVitalSigns']);
  const toiletingSkill = extractSkillLevel(data, ['skill_toileting', 'skillToileting']);
  const incontinenceSkill = extractSkillLevel(data, ['skill_incontinence_cleaning', 'skill_change_adult_briefs', 'skillIncontinenceCleaning']);
  
  skillsScore += transferSkill * 18;
  skillsScore += hoyerSkill * 15;
  skillsScore += medicationSkill * 17;
  skillsScore += vitalSignsSkill * 15;
  skillsScore += toiletingSkill * 18;
  skillsScore += incontinenceSkill * 17;

  scores.caregivingSkills = Math.min(100, skillsScore);

  if (scores.caregivingSkills >= 80) {
    notes.push('Highly skilled in essential caregiving tasks');
  } else if (scores.caregivingSkills >= 50) {
    notes.push('Competent caregiver with solid technical abilities');
  } else {
    notes.push('Basic skill level - may need additional training');
  }

  // ============================================================================
  // EXPERIENCE (20% weight)
  // Years in caregiving field
  // ============================================================================
  
  const yearsExp = parseInt(data.years_experience || data.yearsExperience || '0');
  if (yearsExp >= 10) {
    scores.experience = 100;
    notes.push(`${yearsExp}+ years - veteran caregiver`);
  } else if (yearsExp >= 5) {
    scores.experience = 85;
    notes.push(`${yearsExp} years of solid experience`);
  } else if (yearsExp >= 3) {
    scores.experience = 70;
    notes.push(`${yearsExp} years of experience`);
  } else if (yearsExp >= 1) {
    scores.experience = 50;
    notes.push('Some experience in the field');
  } else {
    scores.experience = 25;
    notes.push('Entry-level - will need mentoring');
  }

  // ============================================================================
  // EDUCATION & CERTIFICATIONS (20% weight)
  // CNA, CPR, BLS, First Aid, formal education
  // ============================================================================
  
  let eduScore = 0;
  
  // Check certifications from various field names
  const hasCNA = checkCertification(data, 'CNA');
  const hasCPR = checkCertification(data, 'CPR');
  const hasBLS = checkCertification(data, 'BLS');
  const hasFirstAid = checkCertification(data, 'First Aid');
  
  if (hasCNA) {
    eduScore += 45;
    notes.push('CNA certified - professional credential');
  }
  if (hasCPR) {
    eduScore += 25;
    notes.push('CPR certified');
  }
  if (hasBLS) {
    eduScore += 20;
  }
  if (hasFirstAid) {
    eduScore += 10;
  }

  // Education level
  const education = data.last_year_school || data.lastYearSchool || '';
  if (education.toLowerCase().includes('bachelor') || education.toLowerCase().includes('graduate')) {
    eduScore += 15;
  } else if (education.toLowerCase().includes('associate') || education.toLowerCase().includes('college')) {
    eduScore += 10;
  } else if (education.toLowerCase().includes('high school') || education.toLowerCase().includes('ged')) {
    eduScore += 5;
  }

  scores.educationAndCertifications = Math.min(100, eduScore);

  if (scores.educationAndCertifications >= 75) {
    notes.push('Well-credentialed with multiple certifications');
  } else if (scores.educationAndCertifications < 30) {
    notes.push('Limited formal credentials - certification support recommended');
  }

  // ============================================================================
  // WORK HISTORY (15% weight)
  // Quality and stability of employment history
  // ============================================================================
  
  let workHistoryScore = 60; // Base score
  
  // Check if they have work history
  const hasLastJob = (data.last_company || data.lastCompany) && 
                     (data.last_company !== 'NA') && 
                     (data.lastCompany !== 'NA');
  
  if (hasLastJob) {
    workHistoryScore += 20;
    
    // Positive reason for leaving
    const positiveReasons = ['relocation', 'school', 'family', 'career growth', 'opportunity'];
    if (positiveReasons.some(term => lastLeaveReason.toLowerCase().includes(term))) {
      workHistoryScore += 10;
    }
    
    // Long tenure (calculate from dates if available)
    const lastStartDate = data.last_start_date || data.lastStartDate;
    const lastEndDate = data.last_end_date || data.lastEndDate;
    if (lastStartDate && lastEndDate && lastStartDate !== '01-01-9999' && lastEndDate !== '01-01-9999') {
      // Simple check: if they list dates, give credit for completing the form thoroughly
      workHistoryScore += 10;
    }
  } else {
    workHistoryScore -= 20;
    notes.push('Limited or no work history provided');
  }
  
  // Has supervisor references
  const hasSupervisor = (data.last_supervisor_name || data.lastSupervisorName) && 
                        (data.last_supervisor_name !== 'NA') &&
                        (data.lastSupervisorName !== 'NA');
  if (hasSupervisor) {
    workHistoryScore += 10;
  }

  scores.workHistory = Math.max(0, Math.min(100, workHistoryScore));

  // ============================================================================
  // CALCULATE OVERALL SCORE (weighted average)
  // Red flags can override even good scores
  // ============================================================================
  
  scores.overall = Math.round(
    (scores.compassionAndEmpathy * 0.25) +
    (scores.caregivingSkills * 0.20) +
    (scores.experience * 0.20) +
    (scores.educationAndCertifications * 0.20) +
    (scores.workHistory * 0.15)
  );

  // Apply red flag penalty to overall score
  if (scores.redFlags < 50) {
    // Severe red flags reduce overall score significantly
    const penalty = (50 - scores.redFlags) * 0.5;
    scores.overall = Math.max(0, scores.overall - penalty);
  }

  // ============================================================================
  // GENERATE INTELLIGENT PROS/CONS NOTES
  // ============================================================================
  
  const prosConsNotes: string[] = [];
  
  // Analyze score patterns to generate intelligent observations
  
  // Pattern: High compassion, low skills
  if (scores.compassionAndEmpathy >= 70 && scores.caregivingSkills < 50) {
    prosConsNotes.push('PROS: Very compassionate and empathetic approach to care');
    prosConsNotes.push('CONS: Limited technical caregiving skills - will require training');
  }
  
  // Pattern: High skills, low compassion
  if (scores.caregivingSkills >= 70 && scores.compassionAndEmpathy < 50) {
    prosConsNotes.push('PROS: Strong technical skills in caregiving tasks');
    prosConsNotes.push('CONS: May need coaching on emotional aspects of patient care');
  }
  
  // Pattern: High experience, low certifications
  if (scores.experience >= 70 && scores.educationAndCertifications < 50) {
    prosConsNotes.push('PROS: Experienced caregiver with years in the field');
    prosConsNotes.push('CONS: Lacking formal certifications - consider certification assistance programs');
  }
  
  // Pattern: High certifications, low experience
  if (scores.educationAndCertifications >= 70 && scores.experience < 50) {
    prosConsNotes.push('PROS: Well-credentialed with proper certifications');
    prosConsNotes.push('CONS: Limited hands-on experience - may need mentorship');
  }
  
  // Pattern: Balanced strengths
  if (scores.compassionAndEmpathy >= 70 && scores.caregivingSkills >= 70 && scores.experience >= 60) {
    prosConsNotes.push('PROS: Well-rounded candidate with compassion, skills, and experience');
  }
  
  // Pattern: Strong work history
  if (scores.workHistory >= 75) {
    prosConsNotes.push('PROS: Stable employment history with positive references');
  } else if (scores.workHistory < 50) {
    prosConsNotes.push('CONS: Limited or concerning work history - verify references carefully');
  }
  
  // Red flags analysis
  if (scores.redFlags < 40) {
    prosConsNotes.unshift('⚠️ CRITICAL: Multiple serious red flags identified - thorough background review required');
  } else if (scores.redFlags < 70) {
    prosConsNotes.push('CONS: Some concerns flagged - review background check items carefully');
  } else if (scores.redFlags >= 90) {
    prosConsNotes.push('PROS: Clean background with no significant concerns');
  }
  
  // Criminal background specific note
  if (hasCriminalRecord) {
    prosConsNotes.unshift('⚠️ IMPORTANT: Criminal background disclosed - requires thorough evaluation before proceeding');
  }
  
  // Overall assessment based on total score
  if (scores.overall >= 80) {
    prosConsNotes.unshift('OVERALL: Strong candidate across multiple evaluation areas');
  } else if (scores.overall >= 60) {
    prosConsNotes.unshift('OVERALL: Solid candidate with some areas for development');
  } else if (scores.overall >= 40) {
    prosConsNotes.unshift('OVERALL: Potential candidate requiring significant support and training');
  } else {
    prosConsNotes.unshift('OVERALL: Significant gaps in qualifications - careful consideration needed');
  }
  
  // Combine existing detail notes with pros/cons analysis
  const finalNotes = [...prosConsNotes, ...notes];

  return {
    scores,
    notes: finalNotes,
    redFlagsList
  };
}

/**
 * Extract skill level from data (handles both phone interview 0-5 ratings and standard form experience levels)
 */
function extractSkillLevel(data: any, fieldNames: string[]): number {
  for (const field of fieldNames) {
    const value = data[field];
    
    // Phone interview: numeric rating 0-5
    if (typeof value === 'number' && value >= 0 && value <= 5) {
      return value / 5; // Normalize to 0-1
    }
    
    // Standard form: experience level strings
    if (typeof value === 'string') {
      const lower = value.toLowerCase();
      if (lower.includes('expert')) return 1.0;
      if (lower.includes('proficient')) return 0.8;
      if (lower.includes('some experience')) return 0.5;
      if (lower.includes('no experience')) return 0.1;
    }
  }
  
  return 0; // No skill found
}

/**
 * Check if candidate has a certification (handles multiple field structures)
 */
function checkCertification(data: any, certType: string): boolean {
  const certUpper = certType.toUpperCase();
  
  // Phone interview boolean flags
  if (data[`has_${certType.toLowerCase()}_cert`] === true) return true;
  if (data[`has${certType}Cert`] === true) return true;
  
  // Standard form: cert1-4 fields
  for (let i = 1; i <= 4; i++) {
    const certField = data[`cert_${i}`] || data[`cert${i}`];
    const certActive = data[`cert_${i}_active`] || data[`cert${i}Active`];
    
    if (certField && typeof certField === 'string' && certField.toUpperCase().includes(certUpper)) {
      // Check if it's marked as active (if field exists)
      if (certActive === undefined || certActive === true || certActive === 'Yes') {
        return true;
      }
    }
  }
  
  return false;
}

/**
 * Format scores for database storage
 */
export function formatScoresForDB(scores: InterviewScores): string {
  return JSON.stringify(scores);
}

/**
 * Parse scores from database
 */
export function parseScoresFromDB(scoresJSON: string | null): InterviewScores | null {
  if (!scoresJSON) return null;
  try {
    return JSON.parse(scoresJSON);
  } catch {
    return null;
  }
}
