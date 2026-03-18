// src/worker/services/twilio-service.ts
import twilio from 'twilio';

export interface Env {
  TWILIO_ACCOUNT_SID?: string;
  TWILIO_AUTH_TOKEN?: string;
  TWILIO_PHONE_NUMBER?: string;
}

export interface CallInitiationRequest {
  toPhoneNumber: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface CallStatusUpdate {
  callSid: string;
  status: string;
  duration?: number;
}

/**
 * Initialize Twilio client
 */
export function getTwilioClient(env: Env) {
  if (!env.TWILIO_ACCOUNT_SID || !env.TWILIO_AUTH_TOKEN) {
    throw new Error('Twilio credentials not configured');
  }
  
  return twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN);
}

/**
 * Initiate an outbound call to a candidate for phone interview
 */
export async function initiatePhoneInterview(
  env: Env,
  request: CallInitiationRequest,
  webhookBaseUrl: string
): Promise<{ callSid: string; status: string }> {
  const client = getTwilioClient(env);
  
  if (!env.TWILIO_PHONE_NUMBER) {
    throw new Error('Twilio phone number not configured');
  }

  try {
    // Initiate call with TwiML webhook, recording, and transcription
    const call = await client.calls.create({
      to: request.toPhoneNumber,
      from: env.TWILIO_PHONE_NUMBER,
      url: `${webhookBaseUrl}/api/twilio/interview-call`,
      method: 'POST',
      record: true,
      recordingChannels: 'dual',
      recordingStatusCallback: `${webhookBaseUrl}/api/twilio/recording-callback`,
      recordingStatusCallbackMethod: 'POST',
      recordingStatusCallbackEvent: ['completed'],
      statusCallback: `${webhookBaseUrl}/api/twilio/call-status`,
      statusCallbackMethod: 'POST',
      statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
      // Use enhanced speech recognition
      timeout: 60,
      machineDetection: 'Enable'
    });

    console.log('Call initiated with recording:', call.sid);

    return {
      callSid: call.sid,
      status: call.status
    };
  } catch (error) {
    console.error('Failed to initiate call:', error);
    throw error;
  }
}

/**
 * Generate TwiML for interview call flow
 */
export function generateInterviewTwiML(firstName: string): string {
  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna-Neural">
    Hi ${firstName}! Thanks so much for your interest in joining the Visiting Angels family. 
    I'm Sarah, your personal recruiting assistant, and I'm excited to chat with you today.
    This conversation will take about 10 to 15 minutes, and I'll be asking you some questions 
    to learn more about your experience and what you're looking for in a caregiving role.
    Don't worry, this is just a friendly conversation - there are no wrong answers!
  </Say>
  <Pause length="2"/>
  <Say voice="Polly.Joanna-Neural">
    Just so you know, this call is being recorded so we can review your application and create 
    your profile. Is that okay with you?
  </Say>
  <Pause length="1"/>
  <Gather 
    input="speech" 
    action="/api/twilio/interview-response?question=-1"
    method="POST"
    speechTimeout="auto"
    speechModel="phone_call"
    enhanced="true"
  >
    <Say voice="Polly.Joanna-Neural">
      Great! Let's get started. First, can you tell me your legal first name?
    </Say>
  </Gather>
  <Say voice="Polly.Joanna-Neural">
    I'm sorry, I didn't quite catch that. Could you please repeat your first name?
  </Say>
  <Redirect>/api/twilio/interview-call</Redirect>
</Response>`;

  return twiml;
}

/**
 * Handle interview responses and generate next question
 */
export function generateNextQuestionTwiML(
  questionIndex: number
): string {
  const questions = [
    // Q0: Last name, maiden name/aliases
    "Perfect! What's your last name? And if you've ever gone by a different last name, like a maiden name or previous married name, please share that too.",
    
    // Q1: Contact info - phone, email, home phone, DOB
    "Great! What's the best cell phone number to reach you, and your email address? Also, if you have a home phone, you can share that. And I'll need your date of birth for the background check.",
    
    // Q2: Referral source
    "I'd love to know how you heard about Visiting Angels. Was it through social media, a job board, TV, radio, or did someone refer you?",
    
    // Q3: Current address (full)
    "Wonderful! Now, what's your current street address, city, state, and ZIP code? You can give me the full address all at once.",
    
    // Q4: Previous address (full)
    "For the background check, I'll need your previous address before this one. What was your street address, city, state, and ZIP code at your last residence?",
    
    // Q5: SC/NY residency
    "Have you lived in South Carolina for the past 12 months? And have you ever lived in New York state? Just yes or no for each.",
    
    // Q6: Emergency contact (all fields)
    "Now, who should we contact in case of an emergency? I'll need their first and last name, phone number, and how they're related to you.",
    
    // Q7: Transportation and pay
    "Do you have your own reliable vehicle for transportation to client homes? And what hourly pay rate are you looking for?",
    
    // Q8: Education, experience, certifications
    "Tell me about your background. What's the highest level of school you completed? How many years of paid caregiving experience do you have? And what healthcare certifications do you hold - like C N A, L P N, R N, C P R, or others? For each certification, let me know which state it's from and whether it's currently active or expired.",
    
    // Q9: Special training
    "Have you completed any special training, workshops, or courses related to caregiving? Things like dementia care training, hospice certification, or specialized workshops?",
    
    // Q10-15: Skills in groups (27 skills total, grouped logically)
    // Personal care skills (bathing, dressing, grooming)
    "Now I'd like to ask about your caregiving skills using a scale of zero to five, where zero means no experience and five means expert level. First, the personal care skills: How would you rate your experience with bathing clients in the shower? Giving bed baths? Tub baths? Helping clients get dressed? And assisting with oral hygiene like brushing teeth and denture care?",
    
    // Mobility and transfers
    "Next, mobility skills: On a scale of zero to five, rate your experience with helping clients walk and ambulate. Transferring clients between bed and wheelchair. Using a gait belt for transfers. Using a Hoyer Lift. And using a transfer board or slide board.",
    
    // Toileting and incontinence
    "For toileting and incontinence care: Rate your experience assisting clients with using the toilet. Cleaning after incontinence. Changing adult briefs. And repositioning bedridden clients to prevent pressure sores.",
    
    // Medical support skills
    "Medical support tasks: Rate your experience with medication reminders. Taking vital signs like blood pressure and pulse. Catheter care. Managing oxygen equipment. And fall prevention precautions.",
    
    // Feeding and specialized care
    "Feeding and specialized care: Rate your experience with feeding clients who need assistance. Caring for clients with diabetes. Stroke survivors. Congestive heart failure or C H F. And Parkinson's disease.",
    
    // Advanced care
    "And finally: Rate your experience caring for completely bed-bound clients. Clients with dementia or Alzheimer's. And providing compassionate end-of-life care.",
    
    // Q16: Caregiver category and preferences
    "Based on your skills and comfort level, which caregiver category best fits you: Companion care, which is light housekeeping and companionship only. Personal care, which includes bathing, dressing, and toileting. Or total care, which includes everything including Hoyer lifts and medical equipment? Also, are you willing to do light housekeeping as part of your duties? And are there any conditions or situations you prefer not to work with, like pets, smoking environments, or specific medical conditions?",
    
    // Q17: TB test and accommodations
    "Have you had a negative T B test within the last year? And do you need any workplace accommodations under the A D A, such as for a disability or medical condition?",
    
    // Q18-19: Work history (2 positions)
    "Now let's talk about your work history. Starting with your most recent job: What was the company name, your position or job title, when you started and ended, your starting and ending pay rates, and your supervisor's name and phone number?",
    
    "And your previous job before that: Company name, position, start and end dates, starting and ending pay, and supervisor name and phone number.",
    
    // Q20: Criminal history
    "I need to ask for background check purposes - have you ever been convicted of a crime? If yes, please share what the conviction was for and what happened. Please be honest - this won't automatically disqualify you.",
    
    // Q21: Citizenship
    "And lastly, are you legally authorized to work in the United States? And do you consent to a criminal background check and drug screening as part of the hiring process?"
  ];

  if (questionIndex >= questions.length) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna-Neural">
    Wonderful! That's all the questions I have for you today. Thank you so much for taking the time 
    to speak with me. I'm really excited about your interest in joining our team at Visiting Angels. 
    Your application has been submitted successfully, and our recruiting team will review everything we discussed. 
    You'll receive a text message shortly with a link to upload required documents like your driver's license, 
    social security card, and any certifications you mentioned.
    You can expect to hear back from us within 24 to 48 hours. In the meantime, feel free to reach out 
    if you have any questions. Have a great day and thank you again!
  </Say>
  <Hangup/>
</Response>`;
  }

  const acknowledgments = [
    "Got it, thank you!",
    "Perfect!",
    "Excellent, thanks for that!",
    "Great!",
    "Wonderful!",
    "That's helpful, thank you!"
  ];
  const ack = acknowledgments[Math.floor(Math.random() * acknowledgments.length)];

  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna-Neural">${ack}</Say>
  <Pause length="1"/>
  <Gather 
    input="speech" 
    action="/api/twilio/interview-response?question=${questionIndex + 1}"
    method="POST"
    speechTimeout="auto"
    speechModel="phone_call"
    enhanced="true"
    language="en-US"
  >
    <Say voice="Polly.Joanna-Neural">${questions[questionIndex]}</Say>
  </Gather>
  <Say voice="Polly.Joanna-Neural">
    I'm sorry, I didn't quite catch that. Let me ask again.
  </Say>
  <Redirect>/api/twilio/interview-response?question=${questionIndex}</Redirect>
</Response>`;
}

/**
 * Send SMS using Twilio
 */
export async function sendSMS(
  env: Env,
  to: string,
  message: string
): Promise<{ messageSid: string; status: string }> {
  const client = getTwilioClient(env);
  
  if (!env.TWILIO_PHONE_NUMBER) {
    throw new Error('Twilio phone number not configured');
  }

  try {
    const sms = await client.messages.create({
      to,
      from: env.TWILIO_PHONE_NUMBER,
      body: message
    });

    console.log('SMS sent:', sms.sid);

    return {
      messageSid: sms.sid,
      status: sms.status
    };
  } catch (error) {
    console.error('Failed to send SMS:', error);
    throw error;
  }
}
