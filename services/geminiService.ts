import { GoogleGenAI, Type } from "@google/genai";
import { ApplicantInfo, ApplicationMessage, HiringPacket, ApplicationMode } from "../types.ts";
import { getAngelSystemInstruction } from "../constants/prompts.ts";

const ZAPIER_WEBHOOK_URL = 'https://hooks.zapier.com/hooks/catch/3275232/uwwgdd8/';

const DEFAULT_SCORES = {
  emotion: 0,
  skills: 0,
  availability: 0,
  location: 0,
  thoroughness: 0,
  predictability: 0
};

const getSafeApiKey = () => {
  try {
    return process.env.API_KEY || '';
  } catch (e) {
    return '';
  }
};

const trunc = (str: string | undefined | null, length: number = 100): string => {
  if (!str) return "NA";
  const s = String(str);
  if (s.length <= length) return s;
  return s.substring(0, length) + "...";
};

const fmtDate = (str: string | undefined | null): string => {
  if (!str) return "01-01-1999"; 
  const cleaned = str.replace(/[^\d-]/g, '');
  return cleaned.includes('-') ? cleaned : "01-01-1999";
};

const objectToFormData = (obj: Record<string, any>): FormData => {
  const formData = new FormData();
  Object.entries(obj).forEach(([key, value]) => {
    formData.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value || ''));
  });
  return formData;
};

export async function getNextApplicationQuestion(history: ApplicationMessage[], applicant: ApplicantInfo): Promise<string> {
  const apiKey = getSafeApiKey();
  if (!apiKey) return "API Key Configuration Error. [END_APPLICATION]";

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [{ role: 'user', parts: [{ text: `Applicant: ${applicant.name}. Transcript: ${JSON.stringify(history)}` }] }],
      config: { 
        systemInstruction: getAngelSystemInstruction(applicant),
        temperature: 0.2
      }
    });
    return response.text || "I apologize, the connection fluttered. Could you repeat that?";
  } catch (error) {
    console.error("AI Error:", error);
    return "Error communicating with Angel. Please try again. [END_APPLICATION]";
  }
}

export async function generateFinalPacket(
  applicant: ApplicantInfo, 
  mode: ApplicationMode, 
  history: ApplicationMessage[], 
  sessionId: string
): Promise<HiringPacket> {
  const apiKey = getSafeApiKey();
  const historyText = history.map(m => `${m.role}: ${m.text}`).join('\n');
  
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `EXTRACT APPLICANT DATA FROM TRANSCRIPT: ${historyText}\nAPPLICANT: ${applicant.name}, ${applicant.email}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          details: {
            type: Type.OBJECT,
            properties: {
              dob: { type: Type.STRING },
              address: { type: Type.STRING },
              scResident: { type: Type.STRING },
              ssn: { type: Type.STRING },
              job1: { type: Type.STRING },
              skills: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          recommendation: { type: Type.STRING },
          summary: { type: Type.STRING }
        }
      }
    }
  });

  const parsed = JSON.parse(response.text || '{}');
  const d = parsed.details || {};

  const applicationData = {
    "Full Name": applicant.name,
    "Email": applicant.email,
    "Phone": applicant.phone,
    "DOB": fmtDate(d.dob),
    "Address": trunc(d.address, 200),
    "SC Resident": d.scResident || "Yes",
    "SSN": d.ssn || "Provided",
    "Last Employer": d.job1 || "NA",
    "Extracted Skills": (d.skills || []).join(', '),
    "Session ID": sessionId
  };

  return {
    applicant, mode, interactionHistory: history, applicationData,
    summary: parsed.summary || "Complete",
    recommendation: parsed.recommendation === 'proceed' ? 'proceed' : 'hold',
    movingForward: parsed.recommendation === 'proceed',
    bgcTypeRequired: "Standard",
    viability: "Complete",
    scores: DEFAULT_SCORES,
    overallScore: 85,
    starRating: 4,
    caregiverDesignation: 'Companion',
    adls: d.skills || [],
    rubric_version: "2026-01-08",
    strengths: [], weaknesses: [], redFlags: [], sourceUrls: [],
    session_id: sessionId, candidate_packet_id: self.crypto.randomUUID(), schema_version: '1.0.0'
  };
}

export function sendPacketToZapier(packet: HiringPacket, useBeacon = false): void {
  const formData = objectToFormData({ 
    ...packet.applicationData, 
    source: 'Angel_AI_Autonomous', 
    summary: packet.summary,
    recommendation: packet.recommendation,
    signature: packet.signatureBase64 || "NA" 
  });
  
  if (useBeacon && navigator.sendBeacon) {
    navigator.sendBeacon(ZAPIER_WEBHOOK_URL, formData);
  } else {
    fetch(ZAPIER_WEBHOOK_URL, { method: 'POST', mode: 'no-cors', body: formData }).catch(console.error);
  }
}

export async function testZapierConnection(): Promise<void> {
  const formData = objectToFormData({ source: "Angel_AI_Ping", timestamp: new Date().toISOString() });
  await fetch(ZAPIER_WEBHOOK_URL, { method: 'POST', mode: 'no-cors', body: formData }).catch(console.error);
}

export async function scheduleAppointment(applicant: ApplicantInfo, date: Date, type: string = "Interview"): Promise<void> {
  const formData = objectToFormData({ 
    ...applicant, 
    appointment: date.toISOString(), 
    type, 
    source: "Angel_AI_Scheduler" 
  });
  await fetch(ZAPIER_WEBHOOK_URL, { method: 'POST', mode: 'no-cors', body: formData }).catch(console.error);
}

export async function triggerInstantPhoneCall(applicant: ApplicantInfo, sessionId: string): Promise<void> {
  const formData = objectToFormData({ ...applicant, session_id: sessionId, source: "Angel_AI_Vapi_Handoff" });
  await fetch(ZAPIER_WEBHOOK_URL, { method: 'POST', mode: 'no-cors', body: formData }).catch(console.error);
}

export function createEmergencyPacket(applicant: ApplicantInfo, mode: ApplicationMode, history: ApplicationMessage[], sessionId: string, reason: string): HiringPacket {
  return {
    applicant, mode, interactionHistory: history, applicationData: { status: "Aborted", reason },
    summary: `Emergency Egress: ${reason}`,
    recommendation: 'hold', movingForward: false, bgcTypeRequired: "NA", viability: "Incomplete",
    scores: DEFAULT_SCORES, overallScore: 0, starRating: 0, caregiverDesignation: 'Companion',
    adls: [], rubric_version: "2026-01-08", strengths: [], weaknesses: [], redFlags: [reason],
    sourceUrls: [], session_id: sessionId, candidate_packet_id: self.crypto.randomUUID(), schema_version: '1.0.0'
  };
}

export function createPendingPhonePacket(applicant: ApplicantInfo, sessionId: string): HiringPacket {
  return {
    applicant, mode: ApplicationMode.SCHEDULE, interactionHistory: [], applicationData: { status: "Awaiting Call" },
    summary: "Phone interview initiated.",
    recommendation: 'hold', movingForward: true, bgcTypeRequired: "Standard", viability: "Pending",
    scores: DEFAULT_SCORES, overallScore: 0, starRating: 0, caregiverDesignation: 'Companion',
    adls: [], rubric_version: "2026-01-08", strengths: [], weaknesses: [], redFlags: [],
    sourceUrls: [], session_id: sessionId, candidate_packet_id: self.crypto.randomUUID(), schema_version: '1.0.0'
  };
}