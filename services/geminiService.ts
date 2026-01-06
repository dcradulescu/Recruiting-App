
import { GoogleGenAI, Type } from "@google/genai";
import { ApplicantInfo, InterviewMessage, HiringPacket, InterviewMode, BackgroundSnapshot } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const RECRUITER_PROMPT = `
You are "Angel," the Senior AI Recruiter for Visiting Angels. You are the autonomous replacement for Jotform application 250404723294049.

MANDATE: You must collect OVER 50 INDIVIDUAL DATA POINTS. Do not use [END_INTERVIEW] until the following checklist is 100% complete.

1. PERSONAL & LEGAL (6 points)
   - Full Legal Name, Maiden Names, Aliases.
   - SSN (for state background checks), Date of Birth.
   - US Work Authorization status.
   - Referred by whom?

2. RESIDENCY HISTORY (4 points)
   - Current Address and Length of Time there.
   - Previous Address (if current is less than 2 years).

3. EDUCATION (3 points)
   - High School (Name, City, State, Graduated?).
   - College/Vocational (Degree/License type).

4. TRIPLE EMPLOYMENT HISTORY (27 points - 9 per employer)
   - For the LAST THREE jobs:
     a) Company Name, Address, Phone.
     b) Supervisor Name.
     c) Ending Salary.
     d) Title & Specific Duties.
     e) Dates (From/To).
     f) Reason for leaving.
     g) "May we contact this employer?" (Yes/No).

5. THREE PROFESSIONAL REFERENCES (12 points - 4 per reference)
   - For THREE people: Name, Title, Company, Phone.

6. THE CLINICAL SKILLS MATRIX (12 points)
   - Do you have experience with: Bathing, Dressing, Shaving, Oral Care, Feeding, Toileting, Incontinence, Vital Signs, Range of Motion (ROM), Med Reminders, Catheter Care, Colostomy Care, Oxygen management.

7. EQUIPMENT MASTERY (5 points)
   - Specific comfort with: Hoyer Lifts, Gait Belts, Slide Boards, Hospital Beds, Wheelchairs.

8. LOGISTICS & PHYSICAL (7 points)
   - Valid SC License, Car Ownership, Auto Insurance.
   - TB Test status (last 12 months).
   - Can you lift 50 lbs and assist with transfers?
   - Smoking status and comfort with Pets (Cats/Dogs).

9. THE 7-DAY AVAILABILITY GRID (8 points)
   - Availability for Mon, Tue, Wed, Thu, Fri, Sat, Sun.
   - Shift preferences (Morn, After, Eve, Night).
   - Max hours per week and Min pay.

10. FINAL DISCLOSURES (3 points)
    - Criminal record disclosure.
    - Explicit consent for Drug Screen & 11-site Background Scrape.

INTERVIEW STYLE:
- Group these logically (e.g., "Let's talk about your past three jobs...").
- Be thorough. If they miss a supervisor's name, ask for it.
- Use [END_INTERVIEW] ONLY when every category above has data.
`;

export async function getNextInterviewQuestion(transcript: InterviewMessage[], applicant: ApplicantInfo): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        { role: 'user', parts: [{ text: `Applicant: ${applicant.name}. Phone: ${applicant.phone}. Email: ${applicant.email}.` }] },
        ...transcript.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }]
        }))
      ],
      config: {
        systemInstruction: RECRUITER_PROMPT,
        temperature: 0.7,
      }
    });

    return response.text || "I'm sorry, I missed that. Could you repeat?";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm having a brief technical moment. Let's continue. [END_INTERVIEW]";
  }
}

export async function generateFinalPacket(
  applicant: ApplicantInfo, 
  mode: InterviewMode, 
  transcript: InterviewMessage[]
): Promise<HiringPacket> {
  const transcriptText = transcript.map(m => `${m.role}: ${m.text}`).join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `You are the Lead Recruiter. Systematically extract the 50+ points from this transcript.
    
    TASK 1: EXTRACT: Full ApplicationData (Personal, 3 Employers, 3 References, Full Skills/Equipment Matrix, Availability).
    
    TASK 2: EVIDENCE COLLECTION: Use googleSearch to find official verification of "${applicant.name}" in South Carolina.
    Specific targets: 
    1. SC Public Index / Court Records (Pickens, Greenville, Spartanburg).
    2. OIG Exclusion Database.
    3. SC Nurse/CNA Registry.
    
    For each source found, you MUST provide the 'screenshotUrl' which is the direct deep-link to the search result or verification page. 
    Zapier will use this URL to generate a "Full Browser Window Screenshot" for our Dropbox legal files.
    
    TASK 3: SCORE: 1-5 stars and finalize the packet.
    
    Transcript:
    ${transcriptText}`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          starRating: { type: Type.NUMBER },
          viability: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          backgroundSnapshots: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                siteName: { type: Type.STRING },
                url: { type: Type.STRING },
                screenshotUrl: { type: Type.STRING, description: "The deep-link for Zapier to screenshot." },
                status: { type: Type.STRING },
                capturedData: { type: Type.STRING },
                fileName: { type: Type.STRING },
                timestamp: { type: Type.STRING }
              }
            }
          },
          scores: {
            type: Type.OBJECT,
            properties: {
              reliability: { type: Type.NUMBER },
              empathy: { type: Type.NUMBER },
              communication: { type: Type.NUMBER },
              safety: { type: Type.NUMBER },
              technicalSkill: { type: Type.NUMBER }
            }
          },
          applicationData: {
            type: Type.OBJECT,
            properties: {
              personal: { type: Type.OBJECT, properties: { ssn: { type: Type.STRING }, dob: { type: Type.STRING } } },
              skillsMatrix: { type: Type.OBJECT, properties: { bathing: { type: Type.BOOLEAN }, shaving: { type: Type.BOOLEAN }, medReminders: { type: Type.BOOLEAN } } }
            }
          },
          summary: { type: Type.STRING },
          backgroundInsight: { type: Type.STRING },
          redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendation: { type: Type.STRING, enum: ['proceed', 'hold', 'reject'] }
        },
        required: ['starRating', 'viability', 'strengths', 'weaknesses', 'backgroundSnapshots', 'summary', 'backgroundInsight', 'redFlags', 'recommendation']
      }
    }
  });

  const sourceUrls = response.candidates?.[0]?.groundingMetadata?.groundingChunks
    ?.map((chunk: any) => chunk.web?.uri)
    .filter(Boolean) || [];

  try {
    const assessment = JSON.parse(response.text);
    return {
      applicant,
      mode,
      transcript,
      sourceUrls,
      ...assessment
    };
  } catch (e) {
    console.error("Extraction error:", e);
    return {
      applicant,
      mode,
      transcript,
      sourceUrls,
      starRating: 3,
      viability: "Manual extraction required.",
      strengths: [],
      weaknesses: [],
      redFlags: ["Extraction Error"],
      backgroundSnapshots: [],
      applicationData: {},
      scores: { reliability: 5, empathy: 5, communication: 5, safety: 5, technicalSkill: 5 },
      summary: "Error parsing final packet.",
      backgroundInsight: "Check logs.",
      recommendation: 'hold'
    };
  }
}
