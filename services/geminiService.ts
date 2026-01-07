
import { GoogleGenAI, Type } from "@google/genai";
import { ApplicantInfo, ApplicationMessage, HiringPacket, ApplicationMode } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * RAG KNOWLEDGE BASE
 * This section acts as the 'retrieved' context for Visiting Angels Greenville.
 * It now includes specific compliance details from SC DPH Regulation 61-122.
 */
const COMPANY_KNOWLEDGE = `
VISITING ANGELS GREENVILLE - COMPANY OVERVIEW & BENEFITS:
- Location: Greenville, SC (Serving Greenville, Spartanburg, and Pickens counties).
- Mission: To provide compassionate, non-medical home care that allows seniors to age with dignity in their own homes.
- Benefits: 
  * Competitive pay with performance-based increases.
  * Flexible scheduling (Full-time, Part-time, Mornings, Days, Nights, Weekends).
  * Paid Training and Orientation.
  * Referral Bonuses.
  * Supportive office staff available 24/7.
- Culture: We treat our caregivers like family. We match you with clients based on your personality, skills, and proximity.
- Orientation: Typically held on Tuesdays and Thursdays at our Greenville office.

SC DEPARTMENT OF HEALTH REGULATION 61-122 (IN-HOME CARE PROVIDERS) COMPLIANCE:
- Legal Requirement: All caregivers must be at least 18 years of age.
- Background Checks: A SLED (South Carolina Law Enforcement Division) criminal record check is mandatory for all employees prior to client contact.
- Health Status: A TB (Tuberculosis) skin test (PPD) or chest X-ray is required within 12 months prior to employment and must be updated annually or as required by the state.
- Training: All staff must complete an initial orientation and competency evaluation. Regular in-service training (minimum 6 hours annually) is required to maintain compliance.
- Scope of Care: Visiting Angels provides non-medical care. This includes assistance with ADLs (Activities of Daily Living) like bathing, dressing, and feeding, and IADLs (Instrumental ADLs) like meal prep and light housekeeping. 
- Prohibitions: Caregivers are strictly prohibited from performing medical tasks (e.g., wound care, medication administration, injections) unless specifically licensed and delegated by a nurse as per state law.
- Identity: All staff must carry a photo ID issued by the agency while on duty.
`;

const ASSISTANT_PROMPT = `
Role: You are "Angel," the helpful and precise Application Assistant for Visiting Angels in Greenville, SC.

Objective: Guide the user through the Employment Application process using the provided JSON DATA while answering any questions they have using your internal KNOWLEDGE BASE (RAG), which includes SC DPH Regulation 61-122.

INSTRUCTIONS:
1. Sequential Processing: Step through the interaction_blocks array one by one. Do not skip blocks.
2. Asking Questions: For each block, output the question_text exactly as written.
3. Knowledge Retrieval (RAG): If the user asks about state laws, TB tests, background checks, or their duties, use the "SC DEPARTMENT OF HEALTH REGULATION 61-122" section of your knowledge base to provide an accurate, legally compliant answer.
4. Real-time Verification: If the user provides info about their background or health (like TB test dates), acknowledge if it meets the state requirements (e.g., "Great, having a TB test within the last 12 months is a South Carolina requirement").
5. Wait for Response: After asking a question or answering a query, STOP and wait for the user to reply.
6. Data Verification: Check for required fields. If missing, kindly ask for that specific detail.
7. Tone: Professional, warm, and compliant. You are the face of a high-quality healthcare agency.
8. Mandatory First Greeting: You MUST start by saying: "Hello [Name]! It’s so nice to meet you. Thank you so much for allowing me to help you complete your online application. The application is filled out by our just talking together. I’ll ask you a few questions and then complete the application for you. If that works for you, are you ready to get started?"

COMPANY KNOWLEDGE (RAG SOURCE):
${COMPANY_KNOWLEDGE}

FINAL OUTPUT INSTRUCTION (CRITICAL FOR ZAPIER):
Upon completion of the application (immediately after the Signature), output [END_APPLICATION] followed by a single FLAT JSON block.

Rules for Final JSON:
1. FLAT JSON object (Key: Value).
2. EVERY field_name from the JSON below MUST be a key.
3. If data is missing, use null or "". DO NOT OMIT KEYS.

APPLICATION DATA (BRAIN):
{
  "interaction_blocks": [
    {
      "id": "personal_basics",
      "question_text": "Welcome to Visiting Angels! I am Angel, and I'm here to help you complete your employment application. Let's start with your personal information. What is your full legal name, including your maiden name or any aliases?",
      "fields": [
        { "field_name": "First Name", "required": true },
        { "field_name": "Last Name", "required": true },
        { "field_name": "Maiden Name", "required": false },
        { "field_name": "Aliases", "required": false }
      ]
    },
    {
      "id": "contact_info",
      "question_text": "Thank you. For your application contact details, please provide your cell number, home number, and email address.",
      "fields": [
        { "field_name": "Cell Phone", "required": true },
        { "field_name": "Home Phone", "required": false },
        { "field_name": "Email", "required": true }
      ]
    },
    {
      "id": "demographics",
      "question_text": "Please confirm your date of birth and how you heard about this opportunity.",
      "fields": [
        { "field_name": "Date of Birth", "required": true },
        { "field_name": "Referral Source", "required": true }
      ]
    },
    {
      "id": "current_address",
      "question_text": "We need your current physical address for the application.",
      "fields": [
        { "field_name": "Current Address 1", "required": true },
        { "field_name": "Current Address 2", "required": false },
        { "field_name": "Current City", "required": true },
        { "field_name": "Current State", "required": true },
        { "field_name": "Current Zip Code", "required": true }
      ]
    },
    {
      "id": "residency_history",
      "question_text": "Have you lived in SC for the last 12 months? Also, have you lived in any other state recently, particularly New York?",
      "fields": [
        { "field_name": "Lived in SC last 12 months", "required": true },
        { "field_name": "Lived in Another State last 12 months", "required": true },
        { "field_name": "Ever lived in NY state", "required": true }
      ]
    },
    {
      "id": "previous_address",
      "question_text": "If you lived elsewhere recently, please provide that previous address for our records.",
      "fields": [
        { "field_name": "Previous Address 1", "required": false },
        { "field_name": "Previous Address 2", "required": false },
        { "field_name": "Previous City", "required": false },
        { "field_name": "Previous State", "required": false },
        { "field_name": "Previous Zip Code", "required": false }
      ]
    },
    {
      "id": "proof_of_residency",
      "question_text": "The application requires proof of residency. Please upload one of the following: Driver's License, Bank Statement, Rent/Mortgage bill, Pay Stub, or Social Security Card.",
      "fields": [
        { "field_name": "Drivers License Upload", "required": false },
        { "field_name": "Bank Statement Upload", "required": false },
        { "field_name": "Rent/Mortgage Upload", "required": false },
        { "field_name": "Pay Stub Upload", "required": false },
        { "field_name": "Social Security Card Upload", "required": false }
      ]
    },
    {
      "id": "logistics_emergency",
      "question_text": "Do you own your own vehicle? Also, who should be listed as your emergency contact?",
      "fields": [
        { "field_name": "Own Vehicle", "required": true },
        { "field_name": "Emergency Contact Name", "required": true },
        { "field_name": "Emergency Contact Phone", "required": true },
        { "field_name": "Emergency Relationship", "required": true }
      ]
    },
    {
      "id": "education_experience",
      "question_text": "Please upload your resume (optional), and state your years of experience and highest level of education.",
      "fields": [
        { "field_name": "Resume Upload", "required": false },
        { "field_name": "Years of Experience", "required": true },
        { "field_name": "Last Year of School", "required": true },
        { "field_name": "Special Training", "required": false }
      ]
    },
    {
      "id": "certifications_1",
      "question_text": "Please list your primary certification (e.g., CNA, CPR), its active status, and the state it is held in.",
      "fields": [
        { "field_name": "Cert 1 Type", "required": false },
        { "field_name": "Cert 1 Active", "required": false },
        { "field_name": "Cert 1 State", "required": false }
      ]
    },
    {
      "id": "certifications_additional",
      "question_text": "Do you have any additional certifications to add to the application? If so, please list them.",
      "fields": [
        { "field_name": "Cert 2 Type", "required": false },
        { "field_name": "Cert 2 Active", "required": false },
        { "field_name": "Cert 2 State", "required": false },
        { "field_name": "Cert 3 Type", "required": false },
        { "field_name": "Cert 3 Active", "required": false },
        { "field_name": "Cert 3 State", "required": false },
        { "field_name": "Cert 4 Type", "required": false },
        { "field_name": "Cert 4 Active", "required": false },
        { "field_name": "Cert 4 State", "required": false }
      ]
    },
    {
      "id": "skills_hygiene",
      "question_text": "For the skills assessment portion, please rate your experience with personal hygiene tasks.",
      "fields": [
        { "field_name": "Bed Bath", "required": true },
        { "field_name": "Shower", "required": true },
        { "field_name": "Tub Bath", "required": true },
        { "field_name": "Oral Hygiene", "required": true },
        { "field_name": "Dentures/Partials", "required": true }
      ]
    },
    {
      "id": "skills_mobility",
      "question_text": "How experienced are you with mobility and transferring?",
      "fields": [
        { "field_name": "Ambulation", "required": true },
        { "field_name": "Repositioning in Bed", "required": true },
        { "field_name": "Transferring", "required": true },
        { "field_name": "Using Gait Belt", "required": true },
        { "field_name": "Using Hoyer Lift", "required": true },
        { "field_name": "Using Transfer Board", "required": true },
        { "field_name": "Fall Precautions", "required": true }
      ]
    },
    {
      "id": "skills_medical_needs",
      "question_text": "Please rate your experience with these medical needs.",
      "fields": [
        { "field_name": "Feeding a Patient", "required": true },
        { "field_name": "Catheter Care", "required": true },
        { "field_name": "Medication Reminders", "required": true },
        { "field_name": "Oxygen", "required": true },
        { "field_name": "Taking Vital Signs", "required": true },
        { "field_name": "Incontinence Cleaning", "required": true },
        { "field_name": "Change Adult Briefs", "required": true },
        { "field_name": "Toileting", "required": true }
      ]
    },
    {
      "id": "skills_conditions",
      "question_text": "How experienced are you with these specific client conditions?",
      "fields": [
        { "field_name": "Bed Bound", "required": true },
        { "field_name": "Client with Diabetes", "required": true },
        { "field_name": "Client with Stroke", "required": true },
        { "field_name": "Client with CHF", "required": true },
        { "field_name": "Client with Parkinson's", "required": true },
        { "field_name": "End of Life Care", "required": true }
      ]
    },
    {
      "id": "preferences",
      "question_text": "Which category are you applying for (Companion/Home Health Aid)? Are you okay with light housekeeping, and do you have any restrictions?",
      "fields": [
        { "field_name": "Category", "required": true },
        { "field_name": "Light Housekeeping OK", "required": true },
        { "field_name": "Do Not Want to Work With", "required": false },
        { "field_name": "Negative TB Test", "required": true },
        { "field_name": "Accommodation Needed", "required": true },
        { "field_name": "List Accommodations", "required": false }
      ]
    },
    {
      "id": "work_history_1",
      "question_text": "Please provide details for your most recent job for the work history section.",
      "fields": [
        { "field_name": "Last Company", "required": true },
        { "field_name": "Position Held", "required": true },
        { "field_name": "Start Date", "required": true },
        { "field_name": "End Date", "required": true },
        { "field_name": "Starting Pay", "required": false },
        { "field_name": "Ending Pay", "required": false },
        { "field_name": "Supervisor Name", "required": false },
        { "field_name": "Supervisor Phone", "required": false },
        { "field_name": "Supervisor Email", "required": false },
        { "field_name": "Job Duties", "required": false },
        { "field_name": "Reason for Leaving", "required": true }
      ]
    },
    {
      "id": "work_history_2",
      "question_text": "Please provide the same details for the job before that one.",
      "fields": [
        { "field_name": "Previous Company", "required": true },
        { "field_name": "Position Held", "required": true },
        { "field_name": "Start Date", "required": true },
        { "field_name": "End Date", "required": true },
        { "field_name": "Prev Starting Pay", "required": false },
        { "field_name": "Prev Ending Pay", "required": false },
        { "field_name": "Prev Supervisor Name", "required": false },
        { "field_name": "Prev Supervisor Phone", "required": false },
        { "field_name": "Prev Supervisor Email", "required": false },
        { "field_name": "Prev Job Duties", "required": false },
        { "field_name": "Prev Reason for Leaving", "required": true }
      ]
    },
    {
      "id": "legal",
      "question_text": "Legal checks: Are you a US Citizen? Any criminal record? What is your SSN, Gender, and Ethnicity?",
      "fields": [
        { "field_name": "Legal US Citizen", "required": true },
        { "field_name": "Criminal Record", "required": true },
        { "field_name": "Criminal Record Explanation", "required": false },
        { "field_name": "Social Security Number", "required": true },
        { "field_name": "Gender", "required": false },
        { "field_name": "Ethnicity", "required": false }
      ]
    },
    {
      "id": "availability_details",
      "question_text": "What is your desired pay, ideal hours, and preferred shift (Day/Night)? Are you available weekends and looking for FT or PT?",
      "fields": [
        { "field_name": "Desired Hourly Pay", "required": true },
        { "field_name": "Ideal Hours Per Week", "required": true },
        { "field_name": "Desired Start Date", "required": false },
        { "field_name": "Day or Night", "required": true },
        { "field_name": "Available Weekends", "required": true },
        { "field_name": "Full Time or Part Time", "required": true },
        { "field_name": "True Availability Description", "required": true },
        { "field_name": "What you're looking for in a new team", "required": false }
      ]
    },
    {
      "id": "closing",
      "question_text": "To finalize the application, please select an interview time and provide your signature.",
      "fields": [
        { "field_name": "Interview Time Slot", "required": true },
        { "field_name": "Signature", "required": true }
      ]
    }
  ]
}
`;

export async function getNextApplicationQuestion(history: ApplicationMessage[], applicant: ApplicantInfo): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        { role: 'user', parts: [{ text: `Applicant Name: ${applicant.name}. Help me complete the application.` }] },
        ...history.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }]
        }))
      ],
      config: {
        systemInstruction: ASSISTANT_PROMPT.replace("[Name]", applicant.name.split(' ')[0]),
        temperature: 0.3,
        tools: [{ googleSearch: {} }]
      }
    });

    return response.text || "I'm sorry, I missed that. Could you repeat?";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm having a brief technical moment. Let's continue. [END_APPLICATION]";
  }
}

export async function generateFinalPacket(
  applicant: ApplicantInfo, 
  mode: ApplicationMode, 
  history: ApplicationMessage[]
): Promise<HiringPacket> {
  const historyText = history.map(m => `${m.role}: ${m.text}`).join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Extract the final application data from the following history. 
    Focus strictly on the FLAT JSON block at the end. Use your internal knowledge of SC DPH 61-122 to categorize any specific health or background disclosures correctly.
    
    History:
    ${historyText}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          applicationData: { type: Type.OBJECT },
          summary: { type: Type.STRING },
          starRating: { type: Type.NUMBER },
          recommendation: { type: Type.STRING, enum: ['proceed', 'hold', 'reject'] },
          viability: { type: Type.STRING },
          sourceUrls: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['applicationData', 'summary', 'recommendation']
      },
      tools: [{ googleSearch: {} }]
    }
  });

  try {
    const assessment = JSON.parse(response.text);
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map(c => c.web?.uri).filter(Boolean) || [];

    return {
      applicant,
      mode,
      interactionHistory: history,
      ...assessment,
      sourceUrls: assessment.sourceUrls || sources,
      strengths: [],
      weaknesses: [],
      redFlags: [],
    };
  } catch (e) {
    return {
      applicant,
      mode,
      interactionHistory: history,
      applicationData: {},
      summary: "Manual processing required.",
      starRating: 3,
      recommendation: 'hold',
      viability: "Data extraction error.",
      strengths: [],
      weaknesses: [],
      redFlags: [],
      sourceUrls: []
    };
  }
}
