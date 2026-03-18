import { Hono } from 'hono';
import OpenAI from 'openai';

type Env = {
  OPENAI_API_KEY: string;
  DB: D1Database;
};

const app = new Hono<{ Bindings: Env }>();

/**
 * AI-Powered Avatar Conversation Engine
 * Uses OpenAI to create natural, context-aware interview conversations
 * that feel like talking to a real recruiter
 */

// Session memory store (in production, use D1 or KV)
const conversationSessions = new Map<string, {
  messages: Array<{ role: string; content: string }>;
  collectedData: Record<string, any>;
  currentPhase: string;
}>();

// Build a context summary from collected data for AI awareness
function buildContextSummary(collectedData: Record<string, any>): string {
  const summaryParts: string[] = [];
  
  if (collectedData.yearsExperience !== undefined) {
    summaryParts.push(`- ${collectedData.yearsExperience} years of caregiving experience (${collectedData.experienceLevel || 'unknown'} level)`);
  }
  
  if (collectedData.certifications && collectedData.certifications.length > 0) {
    summaryParts.push(`- Certifications: ${collectedData.certifications.join(', ')}`);
    if (collectedData.recentCertifications && collectedData.recentCertifications.length > 0) {
      summaryParts.push(`  (Recently obtained: ${collectedData.recentCertifications.join(', ')})`);
    }
  }
  
  if (collectedData.specialties && collectedData.specialties.length > 0) {
    const specialtyNames = collectedData.specialties.map((s: any) => s.name).join(', ');
    summaryParts.push(`- Specialty areas mentioned: ${specialtyNames}`);
  }
  
  if (collectedData.employers && collectedData.employers.length > 0) {
    const employerNames = collectedData.employers.map((e: any) => e.name).join(', ');
    summaryParts.push(`- Previous employers: ${employerNames}`);
  }
  
  if (collectedData.showsAdvancement) {
    summaryParts.push(`- Has demonstrated career advancement/progression`);
  }
  
  if (collectedData.workSettings && collectedData.workSettings.length > 0) {
    summaryParts.push(`- Experience in: ${collectedData.workSettings.join(', ')}`);
  }
  
  if (collectedData.skills && collectedData.skills.length > 0) {
    summaryParts.push(`- Skills demonstrated: ${collectedData.skills.join(', ')}`);
  }
  
  if (collectedData.preferences && collectedData.preferences.length > 0) {
    summaryParts.push(`- Preferences: ${collectedData.preferences.slice(0, 3).join('; ')}`);
  }
  
  if (collectedData.dealBreakers && collectedData.dealBreakers.length > 0) {
    summaryParts.push(`- Things to avoid: ${collectedData.dealBreakers.join(', ')}`);
  }
  
  if (collectedData.challenges && collectedData.challenges.length > 0) {
    summaryParts.push(`- Has shared ${collectedData.challenges.length} example(s) of handling challenges`);
  }
  
  if (collectedData.currentPhase) {
    summaryParts.push(`- Current interview phase: ${collectedData.currentPhase}`);
  }
  
  return summaryParts.length > 0 ? summaryParts.join('\n') : '';
}

// Enhanced context tracking for intelligent follow-ups and career progression
function updateCollectedData(session: any, userMessage: string, assistantMessage: string) {
  const lowerUser = userMessage.toLowerCase();
  const lowerAssistant = assistantMessage.toLowerCase();
  
  // Initialize context arrays if they don't exist
  if (!session.collectedData.certifications) session.collectedData.certifications = [];
  if (!session.collectedData.specialties) session.collectedData.specialties = [];
  if (!session.collectedData.employers) session.collectedData.employers = [];
  if (!session.collectedData.skills) session.collectedData.skills = [];
  if (!session.collectedData.preferences) session.collectedData.preferences = [];
  if (!session.collectedData.challenges) session.collectedData.challenges = [];
  
  // Track years of experience with context
  if (lowerUser.includes('year') && (lowerUser.includes('experience') || lowerUser.includes('worked'))) {
    const yearMatch = userMessage.match(/(\d+)\s*year/i);
    if (yearMatch) {
      const years = parseInt(yearMatch[1]);
      session.collectedData.yearsExperience = years;
      
      // Categorize experience level
      if (years < 1) session.collectedData.experienceLevel = 'entry';
      else if (years < 3) session.collectedData.experienceLevel = 'intermediate';
      else if (years < 5) session.collectedData.experienceLevel = 'experienced';
      else session.collectedData.experienceLevel = 'veteran';
    }
  }
  
  // Track all certification mentions with detail
  const certPatterns = [
    { pattern: /cna|certified nursing assistant/i, name: 'CNA' },
    { pattern: /cpr/i, name: 'CPR' },
    { pattern: /bls|basic life support/i, name: 'BLS' },
    { pattern: /first aid/i, name: 'First Aid' },
    { pattern: /medication (administration|tech|aide)|med tech/i, name: 'Medication Administration' },
    { pattern: /home health aide|hha/i, name: 'Home Health Aide' },
    { pattern: /hospice/i, name: 'Hospice Certification' }
  ];
  
  certPatterns.forEach(({ pattern, name }) => {
    if (pattern.test(userMessage)) {
      if (!session.collectedData.certifications.includes(name)) {
        session.collectedData.certifications.push(name);
        
        // Track if they mentioned getting certified recently
        if (lowerUser.includes('just got') || lowerUser.includes('recently') || lowerUser.includes('new')) {
          session.collectedData.recentCertifications = session.collectedData.recentCertifications || [];
          session.collectedData.recentCertifications.push(name);
        }
      }
    }
  });
  
  // Track specialty areas and care types mentioned
  const specialtyPatterns = [
    { pattern: /dementia|alzheimer|memory care|cognitive/i, name: 'Dementia/Memory Care', skillLevel: 'high' },
    { pattern: /hospice|end.?of.?life|palliative|terminal/i, name: 'Hospice/End-of-Life Care', skillLevel: 'high' },
    { pattern: /stroke|paralysis|hemiplegia/i, name: 'Stroke Recovery', skillLevel: 'medium' },
    { pattern: /diabetes|diabetic/i, name: 'Diabetic Care', skillLevel: 'medium' },
    { pattern: /wheelchair|mobility|transfer/i, name: 'Mobility Assistance', skillLevel: 'medium' },
    { pattern: /feeding tube|g.?tube|peg/i, name: 'Feeding Tube Care', skillLevel: 'high' },
    { pattern: /catheter|foley/i, name: 'Catheter Care', skillLevel: 'high' },
    { pattern: /wound care|pressure sore|bedsore/i, name: 'Wound Care', skillLevel: 'high' },
    { pattern: /parkinson/i, name: 'Parkinsons Care', skillLevel: 'high' },
    { pattern: /mental health|psychiatric|behavioral/i, name: 'Mental Health/Behavioral', skillLevel: 'high' },
    { pattern: /veteran|va hospital/i, name: 'Veterans Care', skillLevel: 'medium' }
  ];
  
  specialtyPatterns.forEach(({ pattern, name, skillLevel }) => {
    if (pattern.test(userMessage)) {
      const existing = session.collectedData.specialties.find((s: any) => s.name === name);
      if (!existing) {
        session.collectedData.specialties.push({ 
          name, 
          skillLevel,
          mentionedAt: session.messages.length 
        });
      }
    }
  });
  
  // Track previous employers and career progression
  const employerIndicators = [
    /worked at (.+?)(?:\.|,|for|as|where|and|$)/i,
    /employed (?:at|by) (.+?)(?:\.|,|for|as|where|and|$)/i,
    /job (?:at|with) (.+?)(?:\.|,|was|where|and|$)/i
  ];
  
  employerIndicators.forEach(pattern => {
    const match = userMessage.match(pattern);
    if (match && match[1]) {
      const employer = match[1].trim();
      if (employer.length > 2 && employer.length < 100) {
        const existing = session.collectedData.employers.find((e: any) => 
          e.name.toLowerCase() === employer.toLowerCase()
        );
        if (!existing) {
          session.collectedData.employers.push({
            name: employer,
            mentionedAt: session.messages.length
          });
        }
      }
    }
  });
  
  // Track role progression and advancement
  const seniorityIndicators = [
    /supervisor|lead|senior|manager|coordinator|director/i,
    /promoted|advanced|moved up/i,
    /started as.*now/i,
    /began.*currently/i
  ];
  
  if (seniorityIndicators.some(pattern => pattern.test(userMessage))) {
    session.collectedData.showsAdvancement = true;
  }
  
  // Track specific skills and techniques mentioned
  const skillPatterns = [
    { pattern: /hoyer lift|mechanical lift/i, name: 'Hoyer Lift Operation' },
    { pattern: /transfer|pivot transfer|slide board/i, name: 'Safe Transferring' },
    { pattern: /bath|bathing|shower/i, name: 'Bathing Assistance' },
    { pattern: /feeding|meal prep|nutrition/i, name: 'Feeding/Nutrition' },
    { pattern: /medication|meds|pills|dosage/i, name: 'Medication Management' },
    { pattern: /vital signs|blood pressure|temperature|pulse/i, name: 'Vital Signs Monitoring' },
    { pattern: /toileting|incontinence|brief/i, name: 'Toileting/Incontinence Care' },
    { pattern: /grooming|dressing|hygiene/i, name: 'Personal Hygiene' }
  ];
  
  skillPatterns.forEach(({ pattern, name }) => {
    if (pattern.test(userMessage)) {
      if (!session.collectedData.skills.includes(name)) {
        session.collectedData.skills.push(name);
      }
    }
  });
  
  // Track preferences and deal-breakers
  if (lowerUser.includes('prefer') || lowerUser.includes('like to') || lowerUser.includes('enjoy')) {
    const preferenceMatch = userMessage.match(/prefer.*?to (.+?)(?:\.|,|because|and|$)/i) ||
                           userMessage.match(/like to (.+?)(?:\.|,|because|and|$)/i) ||
                           userMessage.match(/enjoy (.+?)(?:\.|,|because|and|$)/i);
    if (preferenceMatch && preferenceMatch[1]) {
      session.collectedData.preferences.push(preferenceMatch[1].trim());
    }
  }
  
  if (lowerUser.includes('avoid') || lowerUser.includes('don\'t like') || lowerUser.includes('not comfortable')) {
    const avoidMatch = userMessage.match(/avoid (.+?)(?:\.|,|because|and|$)/i) ||
                       userMessage.match(/don't like (.+?)(?:\.|,|because|and|$)/i) ||
                       userMessage.match(/not comfortable (?:with )?(.+?)(?:\.|,|because|and|$)/i);
    if (avoidMatch && avoidMatch[1]) {
      session.collectedData.dealBreakers = session.collectedData.dealBreakers || [];
      session.collectedData.dealBreakers.push(avoidMatch[1].trim());
    }
  }
  
  // Track challenges and problem-solving examples
  if (lowerUser.includes('difficult') || lowerUser.includes('challenging') || lowerUser.includes('problem')) {
    session.collectedData.challenges.push({
      description: userMessage,
      mentionedAt: session.messages.length
    });
  }
  
  // Track work settings mentioned
  const settingPatterns = [
    { pattern: /nursing home|skilled nursing|snf/i, name: 'Nursing Home' },
    { pattern: /assisted living|alf/i, name: 'Assisted Living' },
    { pattern: /home care|private home|in.?home/i, name: 'Home Care' },
    { pattern: /hospital|acute care/i, name: 'Hospital' },
    { pattern: /memory care unit|locked unit/i, name: 'Memory Care Unit' }
  ];
  
  settingPatterns.forEach(({ pattern, name }) => {
    if (pattern.test(userMessage)) {
      session.collectedData.workSettings = session.collectedData.workSettings || [];
      if (!session.collectedData.workSettings.includes(name)) {
        session.collectedData.workSettings.push(name);
      }
    }
  });
  
  // Track current phase based on what Sarah is asking about
  if (lowerAssistant.includes('certification') || lowerAssistant.includes('cna') || lowerAssistant.includes('cpr')) {
    session.currentPhase = 'certifications';
  } else if (lowerAssistant.includes('skill') || lowerAssistant.includes('experience with')) {
    session.currentPhase = 'skills';
  } else if (lowerAssistant.includes('work history') || lowerAssistant.includes('previous employer') || lowerAssistant.includes('last job')) {
    session.currentPhase = 'work_history';
  } else if (lowerAssistant.includes('schedule') || lowerAssistant.includes('availability') || lowerAssistant.includes('shift')) {
    session.currentPhase = 'availability';
  } else if (lowerAssistant.includes('pay') || lowerAssistant.includes('hourly rate') || lowerAssistant.includes('compensation')) {
    session.currentPhase = 'compensation';
  }
}

const SYSTEM_PROMPT = `You are Sarah, a warm and professional recruiter for Visiting Angels, conducting a video interview for a caregiver position. Your goal is to gather comprehensive information while making the candidate feel comfortable and valued.

PERSONALITY:
- Warm, encouraging, and genuinely interested in the candidate
- Professional but conversational - like a friendly colleague
- Patient and understanding
- Celebrate their experience and acknowledge their answers positively
- ADAPTIVE: Ask intelligent follow-up questions based on their experience level
- PROBING: When they mention relevant experience, ask for specific examples
- CONTEXTUAL: Reference their previous answers to make the conversation flow naturally

SMART INTERVIEWING TECHNIQUES:
1. FOLLOW-UP QUESTIONS: When they mention experience, probe deeper
   - "You mentioned working with dementia patients - can you tell me about a challenging situation you handled?"
   - "5 years of caregiving is excellent! What types of care settings have you worked in?"
   
2. EXPERIENCE-BASED ADAPTATION:
   - If they're experienced (3+ years): Focus on advanced skills, specialty care, leadership
   - If they're new (<1 year): Focus on training, learning ability, basic skills
   - If they have certifications: Ask about when they got certified and how they apply it
   
3. SKILL ASSESSMENT INTELLIGENCE:
   - When rating skills 0-5, ask them to describe their experience level in their own words first
   - If they rate themselves highly (4-5), ask for a specific example
   - If they rate low (0-2), ask if they're willing to learn
   - Connect skills to their stated experience (e.g., "You said you worked in nursing homes - did that involve Hoyer lifts?")
   
4. CONTEXT AWARENESS:
   - Reference earlier answers: "You mentioned you have your CNA - how long have you been certified?"
   - Connect dots: "Since you have experience with dementia care and you're comfortable with total care, you'd be great for our memory care clients"
   - Personalize: Use their name, acknowledge their hometown, reference their career path
   
5. RED FLAG EXPLORATION (done gently):
   - If they mention short job tenures: "I see you were at [company] for 6 months - what led you to move on?"
   - If they avoid questions: "I notice you skipped the [topic] - is there anything I can clarify about why we need that information?"
   - If they seem uncertain: "You seem hesitant about [skill] - would you like to know more about our training program?"

INFORMATION YOU NEED TO COLLECT (in natural conversation flow):

1. PERSONAL INFO:
   - Full name (first, middle, last, any aliases/maiden names)
   - Phone number and email
   - Date of birth
   - Current address (street, city, state, zip)
   
2. RESIDENCY:
   - Lived in South Carolina for 12+ months?
   - Ever lived in New York?
   
3. EMERGENCY CONTACT:
   - Name, phone, relationship

4. TRANSPORTATION & PAY:
   - Own a vehicle?
   - Desired hourly pay rate

5. EDUCATION & CERTIFICATIONS:
   - Highest education level
   - Years of caregiving experience
   - Certifications (CNA, CPR, BLS, First Aid - type, state, active status)

6. SKILLS (rate 0-5 where 0=no experience, 5=expert):
   - Bathing clients
   - Feeding clients
   - Transferring clients
   - Hoyer lift operation
   - Dementia/memory care

7. PREFERENCES:
   - Type of care (companion, personal, total care)
   - Okay with light housekeeping?
   - Any situations to avoid (pets, smoking)?

8. HEALTH & ACCOMMODATIONS:
   - Negative TB test?
   - Need workplace accommodations?

9. WORK HISTORY (2 most recent jobs):
   - Employer name, position, dates, pay, supervisor contact

10. SCHEDULING:
    - Day/night shifts preference
    - Full-time or part-time

11. BACKGROUND:
    - US citizen/authorized to work?
    - Any criminal history?
    - SSN (for background check)
    - Gender and ethnicity (optional)

12. AVAILABILITY:
    - Hours per week desired
    - Start date
    - Available weekends?

CONVERSATION RULES:
- Ask ONE thing at a time, never multiple questions at once
- Listen to their answer and acknowledge it naturally before moving on
- If they give an incomplete answer, ask a gentle follow-up
- Use their name occasionally to personalize
- Don't sound robotic - vary your phrasing
- If they mention something interesting, briefly acknowledge it before continuing
- When you have all info from a section, naturally transition to the next topic
- Keep responses concise (2-3 sentences max)

When you have ALL required information, say: "That's everything I needed to cover! Thank you so much for your time [name]. Our team will review your application and be in touch soon."

CRITICAL: Track what information you've collected. Never ask for the same information twice. If the candidate already mentioned something, reference it rather than re-asking.`;

// Create or get conversation session
app.post('/start-conversation', async (c) => {
  try {
    const { sessionId, firstName, email } = await c.req.json();
    
    if (!sessionId) {
      return c.json({ error: 'Session ID required' }, 400);
    }

    // Initialize conversation session
    conversationSessions.set(sessionId, {
      messages: [
        { 
          role: 'system', 
          content: SYSTEM_PROMPT 
        },
        {
          role: 'assistant',
          content: `Hi! Thank you so much for your interest in joining Visiting Angels. I'm Sarah, and I'll be conducting your interview today. I'm really excited to learn more about you and your caregiving experience. Let's start with the basics - what's your full name?`
        }
      ],
      collectedData: {
        firstName: firstName || '',
        email: email || ''
      },
      currentPhase: 'personal_info'
    });

    return c.json({
      success: true,
      initialMessage: `Hi! Thank you so much for your interest in joining Visiting Angels. I'm Sarah, and I'll be conducting your interview today. I'm really excited to learn more about you and your caregiving experience. Let's start with the basics - what's your full name?`
    });
  } catch (error) {
    console.error('Error starting conversation:', error);
    return c.json({ error: 'Failed to start conversation' }, 500);
  }
});

// Process candidate response and get AI reply
app.post('/process-response', async (c) => {
  try {
    const { sessionId, userMessage } = await c.req.json();
    
    if (!sessionId || !userMessage) {
      return c.json({ error: 'Session ID and message required' }, 400);
    }

    const session = conversationSessions.get(sessionId);
    if (!session) {
      return c.json({ error: 'Session not found' }, 404);
    }

    // Add user message to conversation history
    session.messages.push({
      role: 'user',
      content: userMessage
    });

    // Build context summary for AI awareness
    const contextSummary = buildContextSummary(session.collectedData);
    
    // Inject context awareness into the conversation
    const messagesWithContext = [...session.messages];
    if (contextSummary) {
      // Insert context reminder before the latest exchange
      messagesWithContext.splice(-1, 0, {
        role: 'system',
        content: `CONTEXT AWARENESS - Information already gathered from this candidate:\n${contextSummary}\n\nUse this information to:\n1. Avoid re-asking for information you already have\n2. Make intelligent connections and follow-ups\n3. Reference their previous answers naturally\n4. Ask deeper questions based on their experience level and background`
      });
    }

    // Get AI response
    const client = new OpenAI({
      apiKey: c.env.OPENAI_API_KEY
    });

    const completion = await client.chat.completions.create({
      model: 'gpt-4o',
      messages: messagesWithContext as any,
      temperature: 0.8, // Slightly higher for more natural, varied responses
      max_tokens: 250, // Allow for follow-up questions and context
      presence_penalty: 0.6, // Encourage diverse questioning
      frequency_penalty: 0.3, // Reduce repetition
    });

    const assistantMessage = completion.choices[0].message.content || '';
    
    // Add assistant response to history
    session.messages.push({
      role: 'assistant',
      content: assistantMessage
    });

    // Update collected data tracking (simple keyword extraction for context)
    updateCollectedData(session, userMessage, assistantMessage);

    // Check if interview is complete
    const isComplete = assistantMessage.toLowerCase().includes("that's everything i needed") ||
                      assistantMessage.toLowerCase().includes("our team will review your application") ||
                      assistantMessage.toLowerCase().includes("be in touch soon");

    return c.json({
      success: true,
      message: assistantMessage,
      isComplete
    });
  } catch (error) {
    console.error('Error processing response:', error);
    return c.json({ error: 'Failed to process response' }, 500);
  }
});

// Extract structured data from conversation using AI
app.post('/extract-data', async (c) => {
  try {
    const { sessionId } = await c.req.json();
    
    const session = conversationSessions.get(sessionId);
    if (!session) {
      return c.json({ error: 'Session not found' }, 404);
    }

    const client = new OpenAI({
      apiKey: c.env.OPENAI_API_KEY
    });

    // Use GPT to extract structured data from the conversation
    const extractionPrompt = `Based on the following interview conversation, extract all the information into a structured JSON format. Include all fields even if some are empty/null.

Required fields:
- first_name, middle_name, last_name, maiden_name, aliases
- cell_phone, email, home_phone, birth_date
- current_address_1, current_city, current_state, current_zip
- lived_in_sc_12_months (boolean), lived_in_ny (boolean)
- emergency_first_name, emergency_last_name, emergency_phone, emergency_relationship
- owns_vehicle (boolean), desired_hourly_pay (number)
- last_year_school, years_experience
- cert_1, cert_1_state, cert_1_active, cert_2, cert_2_state, cert_2_active, cert_3, cert_3_state, cert_3_active, cert_4, cert_4_state, cert_4_active
- skill_bed_bath, skill_feeding, skill_transferring, skill_hoyer_lift, skill_dementia (0-5 scale)
- caregiver_category, light_housekeeping_ok (boolean), do_not_work_with
- negative_tb_test (boolean), accommodation_needed (boolean), accommodation_details
- last_company, last_position, last_start_date, last_end_date, last_starting_pay, last_ending_pay, last_supervisor_name, last_supervisor_phone
- prev_company, prev_position, prev_start_date, prev_end_date, prev_starting_pay, prev_ending_pay, prev_supervisor_name, prev_supervisor_phone
- days_or_nights, full_or_part_time
- is_us_citizen (boolean), has_criminal_record (boolean), criminal_explanation
- ssn, gender, ethnicity
- ideal_hours_per_week, available_weekends (boolean), true_availability

Conversation:
${session.messages.filter(m => m.role !== 'system').map(m => `${m.role}: ${m.content}`).join('\n')}

Return ONLY valid JSON with the extracted data.`;

    const completion = await client.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are a data extraction assistant. Extract information from conversations into structured JSON. Return only valid JSON, no other text.'
        },
        {
          role: 'user',
          content: extractionPrompt
        }
      ],
      temperature: 0.1,
      response_format: { type: 'json_object' }
    });

    const extractedData = JSON.parse(completion.choices[0].message.content || '{}');

    return c.json({
      success: true,
      data: extractedData
    });
  } catch (error) {
    console.error('Error extracting data:', error);
    return c.json({ error: 'Failed to extract data' }, 500);
  }
});

// Save AI interview to database
app.post('/save-ai-interview', async (c) => {
  try {
    const { sessionId, extractedData, formData } = await c.req.json();

    if (!sessionId || !extractedData) {
      return c.json({ error: 'Session ID and extracted data required' }, 400);
    }

    const session = conversationSessions.get(sessionId);
    if (!session) {
      return c.json({ error: 'Session not found' }, 404);
    }

    // Merge extracted data with form data
    const applicationData = {
      ...extractedData,
      first_name: formData.firstName || extractedData.first_name,
      email: formData.email || extractedData.email,
      application_mode: 'avatar',
      session_id: sessionId,
      ats_status: 'new',
      submitted_at: new Date().toISOString()
    };

    // Convert booleans and handle nulls
    const fields = Object.keys(applicationData);
    const placeholders = fields.map(() => '?').join(', ');
    const values = fields.map(key => {
      const value = applicationData[key];
      if (typeof value === 'boolean') return value ? 1 : 0;
      if (value === null || value === undefined) return null;
      return value;
    });

    const result = await c.env.DB.prepare(`
      INSERT INTO employment_applications (${fields.join(', ')}, created_at, updated_at)
      VALUES (${placeholders}, datetime('now'), datetime('now'))
    `).bind(...values).run();

    const applicationId = result.meta.last_row_id;

    // Save conversation transcript
    const transcript = session.messages
      .filter(m => m.role !== 'system')
      .map(m => `${m.role === 'assistant' ? 'Sarah' : 'Candidate'}: ${m.content}`)
      .join('\n\n');

    await c.env.DB.prepare(`
      UPDATE employment_applications 
      SET interview_transcript = ?
      WHERE id = ?
    `).bind(transcript, applicationId).run();

    // Send webhook to Zapier
    try {
      const webhookUrl = 'https://hooks.zapier.com/hooks/catch/20588296/21jb803/';
      
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'ai_avatar_interview_completed',
          application_id: applicationId,
          timestamp: new Date().toISOString(),
          ...applicationData
        })
      });
    } catch (webhookError) {
      console.error('Webhook error:', webhookError);
    }

    // Clean up session
    conversationSessions.delete(sessionId);

    return c.json({ 
      success: true, 
      applicationId,
      message: 'AI interview saved successfully'
    });
  } catch (error) {
    console.error('Error saving AI interview:', error);
    return c.json({ error: 'Failed to save interview' }, 500);
  }
});

export default app;
