// src/worker/routes/twilio-webhooks.ts
import { Hono } from 'hono';

interface Env {
  DB: D1Database;
  ZAPIER_WEBHOOK_URL?: string;
  DROPBOX_ACCESS_TOKEN?: string;
}
import { 
  generateInterviewTwiML, 
  generateNextQuestionTwiML 
} from '../services/twilio-service';
import {
  parseLastNameAndAliases,
  parseContactInfo,
  parseAddress,
  parseResidency,
  parseEmergencyContact,
  parseTransportAndPay,
  parseEducationExperienceCerts,
  parseSkillRatings,
  parseCaregiverPreferences,
  parseTBAndAccommodations,
  parseWorkHistory,
  parseCriminalHistory,
  parseCitizenshipAndConsent
} from '../utils/interview-parser';
import { normalizeApplicationData, normalizeCertification, normalizeJobHistory, normalizeSkills } from '../utils/data-normalizer';
import { triggerWebhook } from './webhooks';

const app = new Hono<{ Bindings: Env }>();

// Store interview data temporarily (in production, use database)
const interviewSessions: Map<string, any> = new Map();

/**
 * Initial call webhook - starts the interview
 */
app.post('/interview-call', async (c) => {
  const formData = await c.req.formData();
  const callSid = formData.get('CallSid') as string;
  const from = formData.get('From') as string;
  
  console.log('Interview call started:', callSid);

  // Try to get candidate info from database
  let firstName = 'there';
  try {
    const result = await c.env.DB.prepare(
      'SELECT first_name FROM phone_interview_requests WHERE phone_number = ? ORDER BY created_at DESC LIMIT 1'
    ).bind(from).first();
    
    if (result) {
      firstName = result.first_name as string;
    }
  } catch (error) {
    console.error('Failed to fetch candidate info:', error);
  }

  // Initialize session
  interviewSessions.set(callSid, {
    questionIndex: 0,
    responses: [],
    firstName: '',
    startedAt: new Date().toISOString()
  });

  const twiml = generateInterviewTwiML(firstName);
  
  return c.body(twiml, 200, {
    'Content-Type': 'text/xml'
  });
});

/**
 * Handle interview responses and ask next question
 */
app.post('/interview-response', async (c) => {
  const formData = await c.req.formData();
  const callSid = formData.get('CallSid') as string;
  const speechResult = formData.get('SpeechResult') as string;
  const questionIndex = parseInt(c.req.query('question') || '0');
  
  console.log('Interview response:', { callSid, questionIndex, response: speechResult });

  // Get session
  const session = interviewSessions.get(callSid) || {
    questionIndex: 0,
    responses: [],
    firstName: ''
  };

  // Store response
  if (speechResult) {
    // Special handling for first name (questionIndex = -1)
    if (questionIndex === -1) {
      session.firstName = speechResult;
    }
    
    session.responses.push({
      questionIndex,
      response: speechResult,
      timestamp: new Date().toISOString()
    });
  }
  session.questionIndex = questionIndex + 1;
  interviewSessions.set(callSid, session);

  // Save to database if interview complete (22 questions total, 0-21 index)
  if (questionIndex >= 21) {
    try {
      await saveInterviewToDatabase(c.env, callSid, session);
      console.log('Interview saved to database:', callSid);
    } catch (error) {
      console.error('Failed to save interview:', error);
    }
  }

  const twiml = generateNextQuestionTwiML(questionIndex);
  
  return c.body(twiml, 200, {
    'Content-Type': 'text/xml'
  });
});

/**
 * Call status webhook - track call lifecycle
 */
app.post('/call-status', async (c) => {
  const formData = await c.req.formData();
  const callSid = formData.get('CallSid') as string;
  const callStatus = formData.get('CallStatus') as string;
  const callDuration = formData.get('CallDuration') as string;
  
  console.log('Call status update:', { callSid, callStatus, callDuration });

  // Clean up session if call completed
  if (callStatus === 'completed') {
    const session = interviewSessions.get(callSid);
    if (session) {
      try {
        await updateInterviewStatus(c.env, callSid, 'completed', parseInt(callDuration || '0'));
      } catch (error) {
        console.error('Failed to update interview status:', error);
      }
      interviewSessions.delete(callSid);
    }
  }

  return c.text('OK', 200);
});

/**
 * Save interview responses to database
 */
async function saveInterviewToDatabase(env: Env, callSid: string, session: any) {
  const responses = session.responses;
  
  // Get first name from session (captured in initial greeting)
  const firstName = session.firstName || '';
  
  // Question 0: Last name, maiden name, aliases
  const { lastName, maidenName, aliases } = parseLastNameAndAliases(responses[0]?.response || '');
  
  // Question 1: Contact info (cell, email, home phone, DOB)
  const { cellPhone, email, homePhone, birthDate } = parseContactInfo(responses[1]?.response || '');
  
  // Question 2: Referral source
  const referralSource = responses[2]?.response || '';
  
  // Question 3: Current address
  const currentAddress = parseAddress(responses[3]?.response || '');
  
  // Question 4: Previous address
  const previousAddress = parseAddress(responses[4]?.response || '');
  
  // Question 5: SC/NY residency
  const { livedInSC12Months, livedInNY } = parseResidency(responses[5]?.response || '');
  
  // Question 6: Emergency contact
  const { emergencyFirstName, emergencyLastName, emergencyPhone, emergencyRelationship } = 
    parseEmergencyContact(responses[6]?.response || '');
  
  // Question 7: Transportation and pay
  const { ownsVehicle, desiredHourlyPay } = parseTransportAndPay(responses[7]?.response || '');
  
  // Question 8: Education, experience, certifications
  const { 
    lastYearSchool, yearsExperience,
    cert1, cert1State, cert1Active,
    cert2, cert2State, cert2Active,
    cert3, cert3State, cert3Active,
    cert4, cert4State, cert4Active
  } = parseEducationExperienceCerts(responses[8]?.response || '');
  
  // Question 9: Special training
  const specialTraining = responses[9]?.response || '';
  
  // Question 10-15: Skills (27 total across 6 questions)
  const personalCareSkills = parseSkillRatings(responses[10]?.response || ''); // 5 skills
  const mobilitySkills = parseSkillRatings(responses[11]?.response || ''); // 5 skills
  const toiletingSkills = parseSkillRatings(responses[12]?.response || ''); // 4 skills
  const medicalSkills = parseSkillRatings(responses[13]?.response || ''); // 5 skills
  const feedingSpecializedSkills = parseSkillRatings(responses[14]?.response || ''); // 5 skills
  const advancedCareSkills = parseSkillRatings(responses[15]?.response || ''); // 3 skills
  
  // Map skills to database columns
  const skillShower = personalCareSkills[0] || '0';
  const skillBedBath = personalCareSkills[1] || '0';
  const skillTubBath = personalCareSkills[2] || '0';
  const skillDressing = personalCareSkills[3] || '0';
  const skillOralHygiene = personalCareSkills[4] || '0';
  
  const skillAmbulation = mobilitySkills[0] || '0';
  const skillTransferring = mobilitySkills[1] || '0';
  const skillGateBelt = mobilitySkills[2] || '0';
  const skillHoyerLift = mobilitySkills[3] || '0';
  const skillTransferBoard = mobilitySkills[4] || '0';
  
  const skillToileting = toiletingSkills[0] || '0';
  const skillIncontinenceCleaning = toiletingSkills[1] || '0';
  const skillChangeAdultBriefs = toiletingSkills[2] || '0';
  const skillRepositioning = toiletingSkills[3] || '0';
  
  const skillMedicationReminders = medicalSkills[0] || '0';
  const skillVitalSigns = medicalSkills[1] || '0';
  const skillCatheterCare = medicalSkills[2] || '0';
  const skillOxygen = medicalSkills[3] || '0';
  const skillFallPrecautions = medicalSkills[4] || '0';
  
  const skillFeeding = feedingSpecializedSkills[0] || '0';
  const skillDiabetes = feedingSpecializedSkills[1] || '0';
  const skillStroke = feedingSpecializedSkills[2] || '0';
  const skillCHF = feedingSpecializedSkills[3] || '0';
  const skillParkinsons = feedingSpecializedSkills[4] || '0';
  
  const skillBedBound = advancedCareSkills[0] || '0';
  const skillAlzheimers = advancedCareSkills[1] || '0';
  const skillEndOfLife = advancedCareSkills[2] || '0';
  
  // Question 16: Caregiver preferences
  const { caregiverCategory, lightHousekeeping, doNotWorkWith } = 
    parseCaregiverPreferences(responses[16]?.response || '');
  
  // Question 17: TB test and accommodations
  const { negativeTBTest, accommodationNeeded, accommodationDetails } = 
    parseTBAndAccommodations(responses[17]?.response || '');
  
  // Question 18-19: Work history
  const workHistory1 = parseWorkHistory(responses[18]?.response || '');
  const workHistory2 = parseWorkHistory(responses[19]?.response || '');
  
  // Question 20: Criminal history
  const { hasCriminalRecord, criminalDetails } = parseCriminalHistory(responses[20]?.response || '');
  
  // Question 21: Citizenship and consent
  const { isUSCitizen, consentBackgroundCheck } = parseCitizenshipAndConsent(responses[21]?.response || '');

  // Prepare webhook data with all structured information
  const webhookData = normalizeApplicationData({
    callSid,
    firstName,
    lastName,
    maidenName,
    aliases,
    cellPhone,
    homePhone,
    email,
    birthDate,
    referralSource,
    currentAddress: {
      street: currentAddress.street,
      city: currentAddress.city,
      state: currentAddress.state,
      zip: currentAddress.zip
    },
    previousAddress: {
      street: previousAddress.street,
      city: previousAddress.city,
      state: previousAddress.state,
      zip: previousAddress.zip
    },
    livedInSC12Months,
    livedInNY,
    emergencyContact: {
      firstName: emergencyFirstName,
      lastName: emergencyLastName,
      phone: emergencyPhone,
      relationship: emergencyRelationship
    },
    transportation: {
      ownsVehicle,
      desiredHourlyPay
    },
    education: {
      lastYearSchool,
      yearsExperience
    },
    certifications: [
      normalizeCertification({ type: cert1, state: cert1State, active: cert1Active }),
      normalizeCertification({ type: cert2, state: cert2State, active: cert2Active }),
      normalizeCertification({ type: cert3, state: cert3State, active: cert3Active }),
      normalizeCertification({ type: cert4, state: cert4State, active: cert4Active })
    ].filter(c => c !== null),
    specialTraining,
    skills: normalizeSkills({
      personalCare: {
        shower: skillShower,
        bedBath: skillBedBath,
        tubBath: skillTubBath,
        dressing: skillDressing,
        oralHygiene: skillOralHygiene
      },
      mobility: {
        ambulation: skillAmbulation,
        transferring: skillTransferring,
        gateBelt: skillGateBelt,
        hoyerLift: skillHoyerLift,
        transferBoard: skillTransferBoard
      },
      medical: {
        toileting: skillToileting,
        incontinenceCleaning: skillIncontinenceCleaning,
        changeAdultBriefs: skillChangeAdultBriefs,
        repositioning: skillRepositioning,
        medicationReminders: skillMedicationReminders,
        vitalSigns: skillVitalSigns,
        catheterCare: skillCatheterCare,
        oxygen: skillOxygen,
        fallPrecautions: skillFallPrecautions
      },
      specializedCare: {
        feeding: skillFeeding,
        diabetes: skillDiabetes,
        stroke: skillStroke,
        chf: skillCHF,
        parkinsons: skillParkinsons,
        bedBound: skillBedBound,
        alzheimers: skillAlzheimers,
        endOfLife: skillEndOfLife
      }
    }),
    caregiverCategory,
    lightHousekeeping,
    doNotWorkWith,
    healthScreening: {
      negativeTBTest,
      accommodationNeeded,
      accommodationDetails
    },
    workHistory: [
      normalizeJobHistory(workHistory1),
      normalizeJobHistory(workHistory2)
    ].filter(w => w !== null),
    background: {
      hasCriminalRecord,
      criminalDetails,
      isUSCitizen,
      consentBackgroundCheck
    },
    applicationMethod: 'phone',
    submittedAt: new Date().toISOString(),
    // Recording/Transcript URLs will be populated by recording-callback
    recordingUrl: null,
    dropboxRecordingUrl: null,
    transcriptUrl: null,
    dropboxTranscriptUrl: null
  });

  // Trigger webhook immediately after interview completes
  try {
    await triggerWebhook(env as any, 'phone_interview_completed', webhookData);
    console.log('Phone interview completion data sent to Zapier');
  } catch (webhookError) {
    console.error('Webhook trigger error:', webhookError);
    // Don't fail the save if webhook fails
  }

  // Insert into applications table with all fields
  await env.DB.prepare(`
    INSERT INTO applications (
      first_name, last_name, maiden_name, aliases, cell_phone, home_phone, email, birth_date, referral_source,
      current_address_1, current_city, current_state, current_zip,
      previous_address_1, previous_city, previous_state, previous_zip,
      lived_in_sc_12_months, lived_in_ny,
      emergency_first_name, emergency_last_name, emergency_phone, emergency_relationship,
      owns_vehicle, desired_hourly_pay,
      last_year_school, years_experience,
      cert_1, cert_1_state, cert_1_active,
      cert_2, cert_2_state, cert_2_active,
      cert_3, cert_3_state, cert_3_active,
      cert_4, cert_4_state, cert_4_active,
      special_training,
      skill_shower, skill_bed_bath, skill_tub_bath, skill_dressing, skill_oral_hygiene,
      skill_ambulation, skill_transferring, skill_gate_belt, skill_hoyer_lift, skill_transfer_board,
      skill_toileting, skill_incontinence_cleaning, skill_change_adult_briefs, skill_repositioning,
      skill_medication_reminders, skill_vital_signs, skill_catheter_care, skill_oxygen, skill_fall_precautions,
      skill_feeding, skill_diabetes, skill_stroke, skill_chf, skill_parkinsons,
      skill_bed_bound, skill_alzheimers, skill_end_of_life,
      caregiver_category, light_housekeeping, do_not_work_with,
      negative_tb_test, accommodation_needed, accommodation_details,
      company_1, position_1, start_date_1, end_date_1, starting_pay_1, ending_pay_1, supervisor_name_1, supervisor_phone_1,
      company_2, position_2, start_date_2, end_date_2, starting_pay_2, ending_pay_2, supervisor_name_2, supervisor_phone_2,
      has_criminal_record, criminal_history,
      is_us_citizen, consent_background_check,
      application_mode, signature, submitted_at, ats_status,
      created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?,
      ?, ?, ?, ?,
      ?, ?,
      ?, ?,
      ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?,
      ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?,
      ?, ?,
      'phone', ?, ?, 'new',
      datetime('now'), datetime('now')
    )
  `).bind(
    firstName, lastName, maidenName, aliases, cellPhone, homePhone, email, birthDate, referralSource,
    currentAddress.street, currentAddress.city, currentAddress.state, currentAddress.zip,
    previousAddress.street, previousAddress.city, previousAddress.state, previousAddress.zip,
    livedInSC12Months, livedInNY,
    emergencyFirstName, emergencyLastName, emergencyPhone, emergencyRelationship,
    ownsVehicle, desiredHourlyPay,
    lastYearSchool, yearsExperience,
    cert1, cert1State, cert1Active,
    cert2, cert2State, cert2Active,
    cert3, cert3State, cert3Active,
    cert4, cert4State, cert4Active,
    specialTraining,
    skillShower, skillBedBath, skillTubBath, skillDressing, skillOralHygiene,
    skillAmbulation, skillTransferring, skillGateBelt, skillHoyerLift, skillTransferBoard,
    skillToileting, skillIncontinenceCleaning, skillChangeAdultBriefs, skillRepositioning,
    skillMedicationReminders, skillVitalSigns, skillCatheterCare, skillOxygen, skillFallPrecautions,
    skillFeeding, skillDiabetes, skillStroke, skillCHF, skillParkinsons,
    skillBedBound, skillAlzheimers, skillEndOfLife,
    caregiverCategory, lightHousekeeping, doNotWorkWith,
    negativeTBTest, accommodationNeeded, accommodationDetails,
    workHistory1.company, workHistory1.position, workHistory1.startDate, workHistory1.endDate, 
    workHistory1.startingPay, workHistory1.endingPay, workHistory1.supervisorName, workHistory1.supervisorPhone,
    workHistory2.company, workHistory2.position, workHistory2.startDate, workHistory2.endDate,
    workHistory2.startingPay, workHistory2.endingPay, workHistory2.supervisorName, workHistory2.supervisorPhone,
    hasCriminalRecord, criminalDetails,
    isUSCitizen, consentBackgroundCheck,
    `Phone Interview - Call ${callSid}`, new Date().toISOString()
  ).run();
}

/**
 * Update interview status
 */
async function updateInterviewStatus(
  env: Env,
  callSid: string,
  status: string,
  duration: number
) {
  await env.DB.prepare(`
    UPDATE applications 
    SET notes = ?, updated_at = datetime('now')
    WHERE signature LIKE ?
  `).bind(
    `Call completed - Duration: ${duration}s - Status: ${status}`,
    `%${callSid}%`
  ).run();
}

export default app;
