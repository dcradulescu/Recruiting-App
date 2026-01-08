
import { GoogleGenAI, Type } from "@google/genai";
import { ApplicantInfo, ApplicationMessage, HiringPacket, ApplicationMode } from "../types";
import { getAngelSystemInstruction } from "../constants/prompts";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const ZAPIER_WEBHOOK_URL = 'https://hooks.zapier.com/hooks/catch/3275232/uwwgdd8/';

// 1. Define Logical Field Names for Backend Mapping
const DEFAULT_APPLICATION_DATA = {
  first_name: "NA",
  last_name: "NA",
  full_name: "NA",
  email: "NA",
  phone_number: "NA",
  current_city: "NA",
  current_zip_code: "NA",
  residency_years: "NA",
  previous_address: "NA",
  drivers_license: "NA",
  reliable_transportation: "NA",
  schedule_availability: "NA",
  clinical_experience: "NA",
  certifications: "NA",
  criminal_history: "NA",
  reference_details: "NA"
};

const DEFAULT_SCORES = {
  emotion: 0,
  skills: 0,
  availability: 0,
  location: 0,
  thoroughness: 0,
  predictability: 0
};

// Helper to get formatted date MM-DD-YYYY
const getFormattedDate = () => {
  const dateObj = new Date();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  const year = dateObj.getFullYear();
  return `${month}-${day}-${year}`;
};

export function createEmergencyPacket(
  applicant: ApplicantInfo,
  mode: ApplicationMode,
  history: ApplicationMessage[],
  sessionId: string,
  terminationReason: string = "Abrupt Termination"
): HiringPacket {
  const [first, ...rest] = applicant.name.split(' ');
  const last = rest.join(' ') || "Unknown";

  // Map known info to logical fields immediately
  const applicationData = {
    ...DEFAULT_APPLICATION_DATA,
    first_name: first,
    last_name: last,
    full_name: applicant.name,
    email: applicant.email,
    phone_number: applicant.phone
  };

  return {
    applicant,
    mode,
    interactionHistory: history,
    applicationData,
    summary: `Session terminated: ${terminationReason}.`,
    recommendation: 'hold',
    movingForward: false,
    bgcTypeRequired: "NA",
    viability: "Incomplete",
    adls: [],
    scores: DEFAULT_SCORES,
    overallScore: 0,
    starRating: 0,
    caregiverDesignation: 'Companion',
    rubric_version: "2026-01-07",
    strengths: [],
    weaknesses: [],
    redFlags: ["Session Terminated Abruptly"],
    sourceUrls: [],
    session_id: sessionId,
    candidate_packet_id: self.crypto.randomUUID(),
    schema_version: '1.0.0',
    rejectionReason: "Incomplete Application"
  };
}

export async function getNextApplicationQuestion(history: ApplicationMessage[], applicant: ApplicantInfo): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [{ role: 'user', parts: [{ text: `Applicant Name: ${applicant.name}. \nHistory: ${JSON.stringify(history)}` }] }],
      config: {
        systemInstruction: getAngelSystemInstruction(applicant),
        temperature: 0.1 
      }
    });
    return response.text || "I apologize, the connection fluttered. Could you repeat that?";
  } catch (error) {
    return "Error communicating with Angel. [END_APPLICATION]";
  }
}

export async function generateFinalPacket(
  applicant: ApplicantInfo, 
  mode: ApplicationMode, 
  history: ApplicationMessage[],
  sessionId: string
): Promise<HiringPacket> {
  const historyText = history.map(m => `${m.role}: ${m.text}`).join('\n');
  
  let rawData: any = {};
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Analyze this interview transcript and output a Hiring Packet JSON. 
      
      CRITICAL INSTRUCTION: Extract the specific data fields listed in the schema. 
      Use the applicant's name to fill first_name, last_name, and full_name.
      
      History: ${historyText}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            applicationData: { 
              type: Type.OBJECT,
              properties: {
                first_name: { type: Type.STRING },
                last_name: { type: Type.STRING },
                full_name: { type: Type.STRING },
                email: { type: Type.STRING },
                phone_number: { type: Type.STRING },
                current_city: { type: Type.STRING },
                current_zip_code: { type: Type.STRING },
                residency_years: { type: Type.STRING },
                previous_address: { type: Type.STRING },
                drivers_license: { type: Type.STRING },
                reliable_transportation: { type: Type.STRING },
                schedule_availability: { type: Type.STRING },
                clinical_experience: { type: Type.STRING },
                certifications: { type: Type.STRING },
                criminal_history: { type: Type.STRING },
                reference_details: { type: Type.STRING }
              },
              required: ['first_name', 'last_name', 'email', 'phone_number']
            },
            summary: { type: Type.STRING },
            recommendation: { type: Type.STRING, enum: ['proceed', 'hold', 'reject'] },
            movingForward: { type: Type.BOOLEAN },
            bgcTypeRequired: { type: Type.STRING },
            viability: { type: Type.STRING },
            adls_confirmed: { type: Type.ARRAY, items: { type: Type.STRING } },
            raw_scores: {
               type: Type.OBJECT,
               properties: {
                 emotion: { type: Type.NUMBER },
                 skills: { type: Type.NUMBER },
                 availability: { type: Type.NUMBER },
                 location: { type: Type.NUMBER },
                 thoroughness: { type: Type.NUMBER },
                 predictability: { type: Type.NUMBER }
               },
               required: ['emotion', 'skills', 'availability', 'location', 'thoroughness', 'predictability']
            }
          },
          required: ['applicationData', 'summary', 'recommendation', 'movingForward', 'bgcTypeRequired', 'viability', 'raw_scores', 'adls_confirmed']
        }
      }
    });

    const cleanText = response.text ? response.text.replace(/```json\s*|\s*```/g, '') : '{}';
    rawData = JSON.parse(cleanText);
  } catch (e) {
    console.error("Gemini generation failed, using defaults", e);
    rawData = { applicationData: {}, raw_scores: DEFAULT_SCORES };
  }

  const scores = { ...DEFAULT_SCORES, ...rawData.raw_scores };
  const weightedScore = (scores.emotion * 0.2) + (scores.skills * 0.25) + (scores.availability * 0.2) + (scores.location * 0.1) + (scores.thoroughness * 0.1) + (scores.predictability * 0.15);

  // Split name if AI didn't catch it
  const [fName, ...lNames] = applicant.name.split(' ');
  const lName = lNames.join(' ');

  // Merge extracted data with defaults and known applicant info
  const applicationData = {
    ...DEFAULT_APPLICATION_DATA,
    ...rawData.applicationData,
    first_name: rawData.applicationData?.first_name || fName,
    last_name: rawData.applicationData?.last_name || lName,
    full_name: applicant.name,
    email: applicant.email,
    phone_number: applicant.phone
  };

  const finalPacket: HiringPacket = {
    applicant, 
    mode, 
    interactionHistory: history, 
    applicationData, 
    summary: rawData.summary || "NA",
    recommendation: rawData.recommendation || "hold",
    movingForward: rawData.movingForward ?? false,
    bgcTypeRequired: rawData.bgcTypeRequired || "NA",
    viability: rawData.viability || "NA",
    adls: rawData.adls_confirmed || [],
    scores,
    overallScore: Number(weightedScore.toFixed(2)),
    starRating: Math.ceil(weightedScore),
    caregiverDesignation: (rawData.adls_confirmed?.length || 0) >= 4 ? 'HHA' : 'Companion',
    rubric_version: "2026-01-07", 
    strengths: [], 
    weaknesses: [], 
    redFlags: [], 
    sourceUrls: [],
    session_id: sessionId, 
    candidate_packet_id: self.crypto.randomUUID(), 
    schema_version: '1.0.0',
    rejectionReason: "NA"
  };

  return finalPacket;
}

export async function sendAudioChunkToZapier(
  applicant: ApplicantInfo,
  base64Audio: string,
  chunkIndex: number
): Promise<void> {
  const dateStr = getFormattedDate();
  const [firstName, ...rest] = applicant.name.split(' ');
  const lastName = rest.join(' ') || 'Unknown';
  
  const fileName = `${firstName} – ${lastName}_${dateStr}(part${chunkIndex}).json`;

  const payload = {
    first_name: firstName,
    last_name: lastName,
    full_name: applicant.name,
    date: dateStr,
    part: chunkIndex,
    fileBase64: base64Audio,
    fileName: fileName,
    source: 'Angel_AI_Audio_Chunk'
  };

  try {
     await fetch(ZAPIER_WEBHOOK_URL, {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify(payload),
       mode: 'no-cors',
       keepalive: true
     });
  } catch (e) {
    console.error("Failed to send audio chunk", e);
  }
}

export function sendPacketToZapier(packet: HiringPacket, useBeacon = false): void {
  const dateStr = getFormattedDate();
  const [firstName, ...rest] = packet.applicant.name.split(' ');
  const lastName = rest.join(' ') || 'Unknown';
  const fileName = `${firstName} – ${lastName}_${dateStr}(data).json`;

  // Flatten the payload: Bring applicationData fields to root for Zapier mapping
  // Remove interactionHistory as requested since audio covers the Q&A
  const { interactionHistory, applicationData, ...restPacket } = packet;

  const payload = JSON.stringify({
    ...restPacket,       // scores, summary, etc.
    ...applicationData,  // first_name, email, certifications, etc. (Root Level)
    first_name: firstName, // Ensure these are explicit
    last_name: lastName,
    full_name: packet.applicant.name,
    date: dateStr,
    fileName: fileName,
    source: 'Angel_AI_Application_Complete',
    timestamp: new Date().toISOString()
  });

  if (useBeacon && navigator.sendBeacon) {
    const blob = new Blob([payload], { type: 'application/json' });
    const success = navigator.sendBeacon(ZAPIER_WEBHOOK_URL, blob);
    if (!success) {
      console.warn("sendBeacon failed, falling back to fetch");
    } else {
      console.log("Packet transmitted via Beacon.");
      return;
    }
  }

  fetch(ZAPIER_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payload,
    mode: 'no-cors',
    keepalive: true
  }).catch(err => console.error("Failed to send packet to Zapier:", err));
}
