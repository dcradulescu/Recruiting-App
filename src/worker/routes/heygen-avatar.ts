import { Hono } from 'hono';

type Env = {
  HEYGEN_API_KEY: string;
  OPENAI_API_KEY: string;
  DB: D1Database;
};

const app = new Hono<{ Bindings: Env }>();

/**
 * HeyGen Interactive Avatar Integration
 * Creates streaming sessions with realistic AI avatars for video interviews
 * Matches the comprehensive 22-question structure of the phone interview
 */

// Comprehensive interview questions matching phone interview (22 questions)
const INTERVIEW_QUESTIONS = [
  "Hi! Thank you for your interest in joining Visiting Angels. I'm excited to learn more about you. Let's start with your full name - what's your first, middle, and last name? Also, if you've gone by any other names or aliases in the past, please share those too.",
  
  "Great! Now, what's the best phone number and email address to reach you at? And what's your date of birth?",
  
  "Perfect. Where do you currently live? Please share your complete street address, city, state, and zip code.",
  
  "Thanks. Have you lived in South Carolina for at least 12 months? And have you ever lived in New York?",
  
  "Who should we contact in case of an emergency? Please provide their full name, phone number, and relationship to you.",
  
  "Do you have reliable transportation? Tell me if you own a vehicle and what hourly pay rate you're looking for.",
  
  "Now let's talk about your education and certifications. What's the highest level of education you've completed? How many years of caregiving experience do you have? And do you have any certifications like CNA, CPR, BLS, or First Aid? For each certification, please tell me the type, which state issued it, and whether it's currently active.",
  
  "Excellent. I'd like to understand your hands-on caregiving skills. On a scale of 0 to 5, where 0 is no experience and 5 is expert level, how would you rate your experience with bathing clients?",
  
  "And on the same scale, how would you rate your experience with feeding clients?",
  
  "What about transferring clients - moving them from bed to wheelchair, for example?",
  
  "Do you have experience using a Hoyer lift or similar mechanical lifts?",
  
  "And finally for skills, how experienced are you with dementia care and memory support?",
  
  "Great. What type of caregiving are you most comfortable with - companion care, personal care, or total care? Are you willing to do light housekeeping? And are there any situations you prefer not to work with, like pets or smoking environments?",
  
  "Do you have a negative TB test? And do you require any workplace accommodations?",
  
  "Now, let's talk about work history. Can you tell me about your most recent caregiving or healthcare job? Include the employer name, your job title, when you worked there, your pay rate, and your supervisor's contact information.",
  
  "And can you share information about your previous job before that one? Same details - employer, position, dates, pay, and supervisor contact.",
  
  "In terms of scheduling, are you available for day shifts, night shifts, or both? And are you looking for full-time or part-time work?",
  
  "Are you a U.S. citizen or otherwise authorized to work in the United States?",
  
  "Have you ever been convicted of a crime? If yes, please briefly explain. This won't automatically disqualify you - we just need to know.",
  
  "What's your Social Security Number for the background check? And what's your gender and ethnicity?",
  
  "Almost done! Tell me about your ideal work situation - how many hours per week, when can you start, and are you available on weekends?",
  
  "Wonderful! That completes our interview. Thank you so much for your time!"
];

// Create a new HeyGen streaming session
app.post('/create-session', async (c) => {
  try {
    const apiKey = c.env.HEYGEN_API_KEY;
    
    if (!apiKey) {
      return c.json({ error: 'HeyGen API key not configured' }, 500);
    }

    // Create streaming session with HeyGen
    const response = await fetch('https://api.heygen.com/v1/streaming.new', {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        quality: 'high',
        avatar_name: 'Angela-inblackskirt-20220820',
        voice: {
          voice_id: 'af3c3f2c2f4d4e9c8d7e6f5a4b3c2d1e',
          rate: 1.0,
          emotion: 'friendly'
        }
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('HeyGen session creation failed:', error);
      return c.json({ error: 'Failed to create avatar session' }, 500);
    }

    const data = await response.json() as {
      session_id: string;
      url: string;
      access_token: string;
      ice_servers?: any[];
    };
    
    return c.json({
      sessionId: data.session_id,
      serverUrl: data.url,
      accessToken: data.access_token,
      iceServers: data.ice_servers || []
    });
  } catch (error) {
    console.error('HeyGen session error:', error);
    return c.json({ error: 'Failed to initialize avatar session' }, 500);
  }
});

// Send text for avatar to speak
app.post('/speak', async (c) => {
  try {
    const { sessionId, text } = await c.req.json();
    const apiKey = c.env.HEYGEN_API_KEY;

    const response = await fetch(`https://api.heygen.com/v1/streaming.task`, {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session_id: sessionId,
        text: text,
        task_type: 'talk'
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('HeyGen speak failed:', error);
      return c.json({ error: 'Failed to make avatar speak' }, 500);
    }

    const data = await response.json() as any;
    return c.json(data);
  } catch (error) {
    console.error('HeyGen speak error:', error);
    return c.json({ error: 'Failed to process speech' }, 500);
  }
});

// Stop streaming session
app.post('/stop-session', async (c) => {
  try {
    const { sessionId } = await c.req.json();
    const apiKey = c.env.HEYGEN_API_KEY;

    const response = await fetch(`https://api.heygen.com/v1/streaming.stop`, {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session_id: sessionId
      })
    });

    if (!response.ok) {
      console.error('HeyGen stop session failed');
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('HeyGen stop session error:', error);
    return c.json({ error: 'Failed to stop session' }, 500);
  }
});

// Get next interview question
app.post('/next-question', async (c) => {
  try {
    const { questionIndex } = await c.req.json();
    
    if (questionIndex >= INTERVIEW_QUESTIONS.length) {
      return c.json({
        question: "Thank you so much for completing the interview! We really appreciate you taking the time to share your experience and background with us. Our team will review your application and be in touch soon. Have a wonderful day!",
        isComplete: true,
        questionIndex
      });
    }

    return c.json({
      question: INTERVIEW_QUESTIONS[questionIndex],
      isComplete: false,
      questionIndex
    });
  } catch (error) {
    console.error('Error getting next question:', error);
    return c.json({ error: 'Failed to get next question' }, 500);
  }
});

// Save completed avatar interview
app.post('/save-interview', async (c) => {
  try {
    const body = await c.req.json();
    const { sessionId, responses, formData } = body;

    if (!sessionId || !formData) {
      return c.json({ error: 'Session ID and form data required' }, 400);
    }

    // Parse the interview responses using the same parser as phone interview
    const {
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
    } = await import('../utils/interview-parser');

    const parsedData: any = {
      application_mode: 'avatar',
      session_id: sessionId,
      ats_status: 'new',
      submitted_at: new Date().toISOString()
    };

    // Parse Q0: Name and aliases
    if (responses[0]) {
      const nameData = parseLastNameAndAliases(responses[0]);
      parsedData.first_name = formData.firstName || '';
      parsedData.last_name = nameData.lastName;
      parsedData.maiden_name = nameData.maidenName;
      parsedData.aliases = nameData.aliases;
    }

    // Parse Q1: Contact info (phone, email, DOB)
    if (responses[1]) {
      const contactData = parseContactInfo(responses[1]);
      parsedData.cell_phone = contactData.cellPhone || formData.cellPhone;
      parsedData.email = formData.email || contactData.email;
      parsedData.home_phone = contactData.homePhone;
      parsedData.birth_date = contactData.birthDate;
    }

    // Parse Q2: Address
    if (responses[2]) {
      const addressData = parseAddress(responses[2]);
      parsedData.current_address_1 = addressData.street;
      parsedData.current_city = addressData.city;
      parsedData.current_state = addressData.state;
      parsedData.current_zip = addressData.zip;
    }

    // Parse Q3: SC/NY residency
    if (responses[3]) {
      const residencyData = parseResidency(responses[3]);
      parsedData.lived_in_sc_12_months = residencyData.livedInSC12Months;
      parsedData.lived_in_ny = residencyData.livedInNY;
    }

    // Parse Q4: Emergency contact
    if (responses[4]) {
      const emergencyData = parseEmergencyContact(responses[4]);
      parsedData.emergency_first_name = emergencyData.emergencyFirstName;
      parsedData.emergency_last_name = emergencyData.emergencyLastName;
      parsedData.emergency_phone = emergencyData.emergencyPhone;
      parsedData.emergency_relationship = emergencyData.emergencyRelationship;
    }

    // Parse Q5: Transportation and pay
    if (responses[5]) {
      const transportData = parseTransportAndPay(responses[5]);
      parsedData.owns_vehicle = transportData.ownsVehicle;
      parsedData.desired_hourly_pay = transportData.desiredHourlyPay;
    }

    // Parse Q6: Education, experience, and certifications
    if (responses[6]) {
      const eduData = parseEducationExperienceCerts(responses[6]);
      parsedData.last_year_school = eduData.lastYearSchool;
      parsedData.years_experience = eduData.yearsExperience;
      parsedData.cert_1 = eduData.cert1;
      parsedData.cert_1_state = eduData.cert1State;
      parsedData.cert_1_active = eduData.cert1Active;
      parsedData.cert_2 = eduData.cert2;
      parsedData.cert_2_state = eduData.cert2State;
      parsedData.cert_2_active = eduData.cert2Active;
      parsedData.cert_3 = eduData.cert3;
      parsedData.cert_3_state = eduData.cert3State;
      parsedData.cert_3_active = eduData.cert3Active;
      parsedData.cert_4 = eduData.cert4;
      parsedData.cert_4_state = eduData.cert4State;
      parsedData.cert_4_active = eduData.cert4Active;
    }

    // Parse Q7-11: Skill ratings
    const skillResponses = responses.slice(7, 12);
    const skillRatings = parseSkillRatings(skillResponses.join(' '));
    parsedData.skill_bed_bath = skillRatings[0] || '0';
    parsedData.skill_feeding = skillRatings[1] || '0';
    parsedData.skill_transferring = skillRatings[2] || '0';
    parsedData.skill_hoyer_lift = skillRatings[3] || '0';
    parsedData.skill_dementia = skillRatings[4] || '0';

    // Parse Q12: Caregiver preferences
    if (responses[12]) {
      const prefData = parseCaregiverPreferences(responses[12]);
      parsedData.caregiver_category = prefData.caregiverCategory;
      parsedData.light_housekeeping_ok = prefData.lightHousekeeping;
      parsedData.do_not_work_with = prefData.doNotWorkWith;
    }

    // Parse Q13: TB and accommodations
    if (responses[13]) {
      const tbData = parseTBAndAccommodations(responses[13]);
      parsedData.negative_tb_test = tbData.negativeTBTest;
      parsedData.accommodation_needed = tbData.accommodationNeeded;
      parsedData.accommodation_details = tbData.accommodationDetails;
    }

    // Parse Q14-15: Work history
    if (responses[14]) {
      const lastJobData = parseWorkHistory(responses[14]);
      parsedData.last_company = lastJobData.company;
      parsedData.last_position = lastJobData.position;
      parsedData.last_start_date = lastJobData.startDate;
      parsedData.last_end_date = lastJobData.endDate;
      parsedData.last_starting_pay = lastJobData.startingPay;
      parsedData.last_ending_pay = lastJobData.endingPay;
      parsedData.last_supervisor_name = lastJobData.supervisorName;
      parsedData.last_supervisor_phone = lastJobData.supervisorPhone;
    }

    if (responses[15]) {
      const prevJobData = parseWorkHistory(responses[15]);
      parsedData.prev_company = prevJobData.company;
      parsedData.prev_position = prevJobData.position;
      parsedData.prev_start_date = prevJobData.startDate;
      parsedData.prev_end_date = prevJobData.endDate;
      parsedData.prev_starting_pay = prevJobData.startingPay;
      parsedData.prev_ending_pay = prevJobData.endingPay;
      parsedData.prev_supervisor_name = prevJobData.supervisorName;
      parsedData.prev_supervisor_phone = prevJobData.supervisorPhone;
    }

    // Parse Q16: Shift preferences
    if (responses[16]) {
      const responseLower = responses[16].toLowerCase();
      parsedData.days_or_nights = responseLower.includes('day') ? 'Days' : 
                                   responseLower.includes('night') ? 'Nights' : 'Flexible';
      parsedData.full_or_part_time = responseLower.includes('full') ? 'Full Time' : 
                                      responseLower.includes('part') ? 'Part Time' : 'Either';
    }

    // Parse Q17-19: Citizenship and background
    if (responses[17]) {
      const citizenData = parseCitizenshipAndConsent(responses[17]);
      parsedData.is_us_citizen = citizenData.isUSCitizen;
    }

    if (responses[18]) {
      const criminalData = parseCriminalHistory(responses[18]);
      parsedData.has_criminal_record = criminalData.hasCriminalRecord;
      parsedData.criminal_explanation = criminalData.criminalDetails;
    }

    // Parse Q19: SSN, gender, ethnicity
    if (responses[19]) {
      const ssnMatch = responses[19].match(/\d{3}-?\d{2}-?\d{4}/);
      if (ssnMatch) {
        parsedData.ssn = ssnMatch[0];
      }
      // Gender and ethnicity parsing
      const genders = ['male', 'female', 'non-binary', 'other'];
      const responseLower = responses[19].toLowerCase();
      for (const gender of genders) {
        if (responseLower.includes(gender)) {
          parsedData.gender = gender.charAt(0).toUpperCase() + gender.slice(1);
          break;
        }
      }
    }

    // Parse Q20: Availability details
    if (responses[20]) {
      const responseLower = responses[20].toLowerCase();
      const hoursMatch = responses[20].match(/(\d+)\s*hours/i);
      if (hoursMatch) {
        parsedData.ideal_hours_per_week = hoursMatch[1];
      }
      parsedData.available_weekends = responseLower.includes('yes') || responseLower.includes('weekend') ? 'Yes' : 'No';
      parsedData.true_availability = responses[20];
    }

    // Insert into database - build SQL dynamically based on fields
    const fields = Object.keys(parsedData);
    const placeholders = fields.map(() => '?').join(', ');
    const values = fields.map(key => parsedData[key]);

    const result = await c.env.DB.prepare(`
      INSERT INTO employment_applications (${fields.join(', ')}, created_at, updated_at)
      VALUES (${placeholders}, datetime('now'), datetime('now'))
    `).bind(...values).run();

    const applicationId = result.meta.last_row_id;

    // Send webhook to Zapier (matching phone interview structure)
    try {
      const webhookUrl = 'https://hooks.zapier.com/hooks/catch/20588296/21jb803/';
      
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'avatar_interview_completed',
          application_id: applicationId,
          timestamp: new Date().toISOString(),
          ...parsedData
        })
      });
    } catch (webhookError) {
      console.error('Webhook error:', webhookError);
    }

    // Send confirmation email to applicant
    // Note: Email sending handled by webhook in production
    console.log('Avatar interview completed for:', parsedData.email);

    return c.json({ 
      success: true, 
      applicationId,
      message: 'Interview saved successfully'
    });
  } catch (error) {
    console.error('Error saving interview:', error);
    return c.json({ error: 'Failed to save interview' }, 500);
  }
});

export default app;
