
import { GoogleGenAI, Type } from "@google/genai";
import { ApplicantInfo, ApplicationMessage, HiringPacket, ApplicationMode } from "../types";
import { getAngelSystemInstruction } from "../constants/prompts";

const ZAPIER_WEBHOOK_URL = 'https://hooks.zapier.com/hooks/catch/3275232/uwwgdd8/';

const DEFAULT_SCORES = {
  emotion: 0,
  skills: 0,
  availability: 0,
  location: 0,
  thoroughness: 0,
  predictability: 0
};

const getFormattedDate = () => {
  const dateObj = new Date();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  const year = dateObj.getFullYear();
  return `${month}-${day}-${year}`;
};

// Helper to truncate text to 100 chars
const trunc = (str: string | undefined | null, length: number = 100): string => {
  if (!str) return "NA";
  const s = String(str);
  if (s.length <= length) return s;
  const sub = s.substring(0, length);
  const lastSpace = sub.lastIndexOf(' ');
  if (lastSpace > length * 0.5) {
    return sub.substring(0, lastSpace);
  }
  return sub;
};

// Helper to ensure date format MM-DD-YYYY
const fmtDate = (str: string | undefined | null): string => {
  if (!str) return "01-01-1999"; 
  if (str.match(/\d/)) return str; 
  return "01-01-1999";
};

const objectToFormData = (obj: Record<string, any>): FormData => {
  const formData = new FormData();
  Object.entries(obj).forEach(([key, value]) => {
    let finalValue = '';
    
    if (value === null || value === undefined) {
      finalValue = '';
    } else if (typeof value === 'object') {
      finalValue = JSON.stringify(value);
    } else {
      finalValue = String(value);
    }
    
    // SAFEGUARD: Circuit Breaker for Payload Size
    if (finalValue.length > 9 * 1024 * 1024) {
      console.warn(`[Safeguard] Field '${key}' too large. Stripping content.`);
      finalValue = `[PAYLOAD_TOO_LARGE_REMOVED]`;
    }

    formData.append(key, finalValue);
  });
  return formData;
};

export function createEmergencyPacket(
  applicant: ApplicantInfo,
  mode: ApplicationMode,
  history: ApplicationMessage[],
  sessionId: string,
  terminationReason: string = "Abrupt Termination"
): HiringPacket {
  return {
    applicant,
    mode,
    interactionHistory: history,
    applicationData: {},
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
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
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
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Analyze this transcript. Extract ALL applicant data.
      CRITICAL FORMATTING RULE: For all free-text fields (especially Job Duties, Reasons for Leaving, Explanations, and Notes), you MUST summarize the applicant's response to be descriptive yet strictly UNDER 100 CHARACTERS in length. Rewrite long answers to fit this limit while retaining key meaning. Do not simply cut text off.
      Transcript: ${historyText}
      Applicant: ${applicant.name}, ${applicant.email}, ${applicant.phone}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            details: {
               type: Type.OBJECT,
               properties: {
                 // Demographics
                 maidenName: { type: Type.STRING },
                 alias: { type: Type.STRING },
                 homePhone: { type: Type.STRING },
                 dob: { type: Type.STRING },
                 gender: { type: Type.STRING },
                 ethnicity: { type: Type.STRING },
                 referral: { type: Type.STRING },

                 // Address
                 address1: { type: Type.STRING },
                 address2: { type: Type.STRING },
                 city: { type: Type.STRING },
                 state: { type: Type.STRING },
                 zip: { type: Type.STRING },
                 
                 // Previous Address
                 prevAddress1: { type: Type.STRING },
                 prevAddress2: { type: Type.STRING },
                 prevCity: { type: Type.STRING },
                 prevState: { type: Type.STRING },
                 prevZip: { type: Type.STRING },

                 // Residency Logic
                 scResident: { type: Type.STRING },
                 prevStateResident: { type: Type.STRING },
                 livedInNY: { type: Type.STRING },

                 // Logistics
                 ownVehicle: { type: Type.STRING },
                 emergencyContact: { type: Type.STRING },
                 emergencyPhone: { type: Type.STRING },
                 emergencyRel: { type: Type.STRING },

                 // Education/Certs
                 yearsExperience: { type: Type.STRING },
                 educationLevel: { type: Type.STRING },
                 specialTraining: { type: Type.STRING },
                 cert1: { type: Type.STRING },
                 cert1Active: { type: Type.STRING },
                 cert1State: { type: Type.STRING },

                 // Clinical
                 ambulation: { type: Type.STRING },
                 bedBath: { type: Type.STRING },
                 shower: { type: Type.STRING },
                 tubBath: { type: Type.STRING },
                 dressing: { type: Type.STRING },
                 incontinence: { type: Type.STRING },
                 changeBriefs: { type: Type.STRING },
                 feeding: { type: Type.STRING },
                 catheter: { type: Type.STRING },
                 meds: { type: Type.STRING },
                 oralHygiene: { type: Type.STRING },
                 dentures: { type: Type.STRING },
                 oxygen: { type: Type.STRING },
                 reposition: { type: Type.STRING },
                 bedBound: { type: Type.STRING },
                 toileting: { type: Type.STRING },
                 transfer: { type: Type.STRING },
                 gaitBelt: { type: Type.STRING },
                 hoyer: { type: Type.STRING },
                 transferBoard: { type: Type.STRING },
                 diabetes: { type: Type.STRING },
                 stroke: { type: Type.STRING },
                 chf: { type: Type.STRING },
                 parkinsons: { type: Type.STRING },
                 endOfLife: { type: Type.STRING },
                 vitals: { type: Type.STRING },
                 fallPrecautions: { type: Type.STRING },

                 // Preferences
                 hhaOrCompanion: { type: Type.STRING },
                 doNotWant: { type: Type.STRING },
                 lightHousekeeping: { type: Type.STRING },
                 negativeTB: { type: Type.STRING },
                 accommodationNeeded: { type: Type.STRING },
                 accommodations: { type: Type.STRING },

                 // Job 1
                 job1Company: { type: Type.STRING },
                 job1Position: { type: Type.STRING },
                 job1Start: { type: Type.STRING },
                 job1End: { type: Type.STRING },
                 job1StartPay: { type: Type.STRING },
                 job1EndPay: { type: Type.STRING },
                 job1Supervisor: { type: Type.STRING },
                 job1Phone: { type: Type.STRING },
                 job1Email: { type: Type.STRING },
                 job1Duties: { type: Type.STRING },
                 job1Reason: { type: Type.STRING },

                 // Job 2
                 job2Company: { type: Type.STRING },
                 job2Position: { type: Type.STRING },
                 job2Start: { type: Type.STRING },
                 job2End: { type: Type.STRING },
                 job2StartPay: { type: Type.STRING },
                 job2EndPay: { type: Type.STRING },
                 job2Supervisor: { type: Type.STRING },
                 job2Phone: { type: Type.STRING },
                 job2Email: { type: Type.STRING },
                 job2Duties: { type: Type.STRING },
                 job2Reason: { type: Type.STRING },

                 // Legal/Looking For
                 usCitizen: { type: Type.STRING },
                 criminal: { type: Type.STRING },
                 criminalExplain: { type: Type.STRING },
                 ssn: { type: Type.STRING },
                 desiredPay: { type: Type.STRING },
                 idealHours: { type: Type.STRING },
                 desiredStart: { type: Type.STRING },
                 daysOrNights: { type: Type.STRING },
                 weekends: { type: Type.STRING },
                 ftOrPt: { type: Type.STRING },
                 availability: { type: Type.STRING },
                 newTeamLook: { type: Type.STRING }
               }
            },
            summary: { type: Type.STRING },
            recommendation: { type: Type.STRING },
            raw_scores: { type: Type.OBJECT, properties: { emotion: {type:Type.NUMBER}, skills: {type:Type.NUMBER}, availability: {type:Type.NUMBER}, location: {type:Type.NUMBER}, thoroughness: {type:Type.NUMBER}, predictability: {type:Type.NUMBER} } }
          }
        }
      }
    });

    let cleanText = response.text || '{}';
    // Deep Dive Fix: Remove markdown code blocks if present
    cleanText = cleanText.replace(/```json\s*|\s*```/g, '').trim();
    rawData = JSON.parse(cleanText);
  } catch (e) {
    console.error("Gemini generation failed", e);
    rawData = { details: {}, raw_scores: DEFAULT_SCORES };
  }

  const d = rawData.details || {};
  const scores = { ...DEFAULT_SCORES, ...rawData.raw_scores };
  
  const [fName, ...lNames] = applicant.name.split(' ');
  const lName = lNames.join(' ');

  // MAPPING TO ZAPIER KEYS (Truncated to 100 chars)
  const applicationData = {
    "Recruiter Email": "jobs@scvisitingangels.com",
    "First Name": trunc(fName),
    "Last Name": trunc(lName),
    "Full Name": trunc(applicant.name),
    "Maiden Name": trunc(d.maidenName, 100) || "NA",
    "Alias": trunc(d.alias, 100) || "NA",
    "Cell Phone": trunc(applicant.phone),
    "Home Phone": trunc(d.homePhone, 100) || "NA",
    "Date of Birth": fmtDate(d.dob),
    "Email": trunc(applicant.email),
    "Referred By": trunc(d.referral, 100) || "NA",
    
    // Address
    "Current Address 1": trunc(d.address1 || d.city, 100),
    "Current Address 2": trunc(d.address2, 100) || "NA",
    "Current City": trunc(d.city, 100) || "NA",
    "Current State": trunc(d.state, 100) || "SC",
    "Current Zip": trunc(d.zip, 20) || "NA",
    "Full Current Address": trunc(`${d.address1} ${d.city} ${d.state} ${d.zip}`, 100),
    
    // Previous Address
    "Last Address 1": trunc(d.prevAddress1, 100) || "NA",
    "Last Address 2": trunc(d.prevAddress2, 100) || "NA",
    "Last City": trunc(d.prevCity, 100) || "NA",
    "Last State": trunc(d.prevState, 100) || "NA",
    "Last Zip": trunc(d.prevZip, 20) || "NA",
    "Full Previous Address": trunc(`${d.prevAddress1} ${d.prevCity}`, 100),
    
    // Residency
    "SC Resident": trunc(d.scResident, 10) || "Yes",
    "Previous State Resident": trunc(d.prevStateResident, 10) || "No",
    "Lived In NY": trunc(d.livedInNY, 10) || "No",
    
    // Logistics
    "Own Vehicle": trunc(d.ownVehicle, 10) || "Yes",
    "Emergency Contact": trunc(d.emergencyContact, 100) || "NA",
    "Emergency Contact Phone": trunc(d.emergencyPhone, 20) || "NA",
    "Emergency Contact Relationship": trunc(d.emergencyRel, 50) || "NA",
    
    // Education / Certs
    "Years of Experience": trunc(d.yearsExperience, 50) || "0",
    "Last Year of School": trunc(d.educationLevel, 50) || "NA",
    "Certificate 1": trunc(d.cert1, 50) || "NA",
    "Cert 1 Active": trunc(d.cert1Active, 10) || "NA",
    "Cert 1 State": trunc(d.cert1State, 10) || "NA",
    // Fillers for 2-4
    "Certificate 2": "NA", "Cert 2 Active": "NA", "Cert 2 State": "NA",
    "Certificate 3": "NA", "Cert 3 Active": "NA", "Cert 3 State": "NA",
    "Certificate 4": "NA", "Cert 4 Active": "NA", "Cert 4 State": "NA",
    
    "Special Training": trunc(d.specialTraining, 100) || "NA",
    
    // Clinical Skills
    "Ambulation": trunc(d.ambulation, 10) || "No",
    "Skill - Bed Bath": trunc(d.bedBath, 10) || "No",
    "Skill - Shower": trunc(d.shower, 10) || "No",
    "Skill - Tub Bath": trunc(d.tubBath, 10) || "No",
    "Skill - Dressing": trunc(d.dressing, 10) || "No",
    "Skill - Incontinence Care": trunc(d.incontinence, 10) || "No",
    "Skill - Change Briefs": trunc(d.changeBriefs, 10) || "No",
    "Skill - Feeding Patients": trunc(d.feeding, 10) || "No",
    "Skill - Catheter Care": trunc(d.catheter, 10) || "No",
    "Skill - Medication Reminders": trunc(d.meds, 10) || "No",
    "Skill - Oral Hygiene": trunc(d.oralHygiene, 10) || "No",
    "Skill - Denture Care": trunc(d.dentures, 10) || "No",
    "Skill - Oxygen": trunc(d.oxygen, 10) || "No",
    "Skill - Repositioning In Bed": trunc(d.reposition, 10) || "No",
    "Skill - Bed Bound": trunc(d.bedBound, 10) || "No",
    "Skill - Toileting": trunc(d.toileting, 10) || "No",
    "Skill - Transferring": trunc(d.transfer, 10) || "No",
    "Skill - Gate Belt": trunc(d.gaitBelt, 10) || "No",
    "Skill - Hoyer Lift": trunc(d.hoyer, 10) || "No",
    "Skill - Transfer Board": trunc(d.transferBoard, 10) || "No",
    "Skill - Diabetes": trunc(d.diabetes, 10) || "No",
    "Skill - Stroke": trunc(d.stroke, 10) || "No",
    "Skill - CHF": trunc(d.chf, 10) || "No",
    "Skill - Parkinsons": trunc(d.parkinsons, 10) || "No",
    "Skill - End of Life Care": trunc(d.endOfLife, 10) || "No",
    "Skill - Vital Signs": trunc(d.vitals, 10) || "No",
    "Skill - Fall Precautions": trunc(d.fallPrecautions, 10) || "No",
    
    // Prefs
    "Companion or HHA": trunc(d.hhaOrCompanion, 20) || "Companion",
    "Do NOT Want To Do": trunc(d.doNotWant, 100) || "NA",
    "Light Housekeeping": trunc(d.lightHousekeeping, 10) || "Yes",
    "Negative TB": trunc(d.negativeTB, 10) || "NA",
    "Accomodations Needed": trunc(d.accommodationNeeded, 10) || "No",
    "What Accomodations": trunc(d.accommodations, 100) || "NA",
    
    // Job 1
    "Last Company": trunc(d.job1Company, 100) || "NA",
    "Last Company Position": trunc(d.job1Position, 100) || "NA",
    "Last Company Start Date": fmtDate(d.job1Start),
    "Last Company End Date": fmtDate(d.job1End),
    "Last Company Start Pay": trunc(d.job1StartPay, 20) || "00.00",
    "Last Company End Pay": trunc(d.job1EndPay, 20) || "00.00",
    "Last Company Supervisor": trunc(d.job1Supervisor, 50) || "NA",
    "Last Company Supervisor Phone": trunc(d.job1Phone, 20) || "NA",
    "Last Company Supervisor Email": trunc(d.job1Email, 50) || "NA",
    "Last Company Job Duties": trunc(d.job1Duties, 100) || "NA",
    "Last Company Reason for Leaving": trunc(d.job1Reason, 100) || "NA",
    
    // Job 2
    "Previous Company": trunc(d.job2Company, 100) || "NA",
    "Previous Company Position": trunc(d.job2Position, 100) || "NA",
    "Previous Company Start Date": fmtDate(d.job2Start),
    "Previous Company End Date": fmtDate(d.job2End),
    "Previous Company Start Pay": trunc(d.job2StartPay, 20) || "00.00",
    "Previous Company End Pay": trunc(d.job2EndPay, 20) || "00.00",
    "Previous Company Supervisor": trunc(d.job2Supervisor, 50) || "NA",
    "Previous Company Supervisor Phone": trunc(d.job2Phone, 20) || "NA",
    "Previous Company Supervisor Email": trunc(d.job2Email, 50) || "NA",
    "Previous Company Job Duties": trunc(d.job2Duties, 100) || "NA",
    "Previous Company Reason for Leaving": trunc(d.job2Reason, 100) || "NA",
    
    // Final
    "Legal US Citizen": trunc(d.usCitizen, 10) || "Yes",
    "Criminal Record": trunc(d.criminal, 10) || "No",
    "Criminal Record Explain": trunc(d.criminalExplain, 100) || "NA",
    "SSN": trunc(d.ssn, 20) || "NA",
    "Gender": trunc(d.gender, 20) || "NA",
    "Ethnicity": trunc(d.ethnicity, 50) || "NA",
    
    "Desired Hourly Pay": trunc(d.desiredPay, 20) || "NA",
    "Ideal Number of Hours": trunc(d.idealHours, 20) || "NA",
    "Desired Start Date": fmtDate(d.desiredStart),
    "Days or Nights": trunc(d.daysOrNights, 20) || "Both",
    "Work Weekends": trunc(d.weekends, 10) || "Yes",
    "Full Time or Part Time": trunc(d.ftOrPt, 20) || "FT",
    "Availability": trunc(d.availability, 100) || "Open",
    "Important Considerations": trunc(d.newTeamLook, 100) || "NA",
    
    "Submission ID": sessionId,
    "Resume": "Uploaded via Portal",
    "Drivers License": "Uploaded",
    "SS Card": "Pending"
  };

  const finalPacket: HiringPacket = {
    applicant, 
    mode, 
    interactionHistory: history, 
    applicationData, 
    summary: rawData.summary || "NA",
    recommendation: rawData.recommendation || "hold",
    movingForward: rawData.recommendation === 'proceed',
    bgcTypeRequired: "Standard",
    viability: "Complete",
    adls: [],
    scores,
    overallScore: 0,
    starRating: 0,
    caregiverDesignation: 'Companion',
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
  
  const payload = {
    first_name: firstName,
    last_name: lastName,
    full_name: applicant.name,
    date: dateStr,
    part: chunkIndex,
    fileBase64: base64Audio,
    fileName: `${firstName}_${lastName}_${dateStr}_part${chunkIndex}.json`,
    source: 'Angel_AI_Audio_Chunk'
  };

  try {
     const formData = objectToFormData(payload);
     await fetch(ZAPIER_WEBHOOK_URL, { method: 'POST', mode: 'no-cors', body: formData });
  } catch (e) { console.error(e); }
}

export function sendPacketToZapier(packet: HiringPacket, useBeacon = false): void {
  const dateStr = getFormattedDate();
  const [firstName, ...rest] = packet.applicant.name.split(' ');
  const lastName = rest.join(' ') || 'Unknown';

  const payload = {
    ...packet.applicationData,
    date: dateStr,
    fileName: `${firstName}_${lastName}_${dateStr}_final.json`,
    source: 'Angel_AI_Application_Complete',
    timestamp: new Date().toISOString(),
    signature: packet.signatureBase64 || "NA",
    // Include Identity Snapshot
    applicant_photo: packet.masterPacketImage || "NA"
  };

  const formData = objectToFormData(payload);

  if (useBeacon && navigator.sendBeacon) {
    const success = navigator.sendBeacon(ZAPIER_WEBHOOK_URL, formData);
    if (success) return;
  }

  fetch(ZAPIER_WEBHOOK_URL, {
    method: 'POST',
    mode: 'no-cors',
    body: formData,
    keepalive: true
  }).catch(err => console.error("Failed to send packet to Zapier:", err));
}

export async function scheduleAppointment(applicant: ApplicantInfo, date: Date, appointmentType: string = "Interview 1"): Promise<void> {
  const dateVal = date.toLocaleDateString('en-US');
  const timeVal = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

  const isSecond = appointmentType === "Interview 2";

  const payload = {
    "first_name": applicant.name.split(' ')[0],
    "last_name": applicant.name.split(' ').slice(1).join(' '),
    "full_name": applicant.name,
    "phone": applicant.phone,
    "email": applicant.email,
    "requested_appointment_iso": date.toISOString(),
    "requested_appointment_pretty": date.toLocaleString(),
    
    // Interview 1 Fields
    "interview1_date": !isSecond ? dateVal : "",
    "interview1_time": !isSecond ? timeVal : "",
    
    // Interview 2 Fields (Future Expansion)
    "interview2_date": isSecond ? dateVal : "",
    "interview2_time": isSecond ? timeVal : "",
    
    "appointment_type": appointmentType,
    "source": "Angel_AI_Interview_Schedule",
    "action": "CREATE_CALENDAR_EVENT"
  };
  
  try {
     const formData = objectToFormData(payload);
     await fetch(ZAPIER_WEBHOOK_URL, { method: 'POST', mode: 'no-cors', body: formData });
  } catch (e) { console.error("Scheduling packet fail", e); }
}

export async function testZapierConnection(): Promise<void> {
  const dateStr = getFormattedDate();
  const payload = {
    "Recruiter Email": "system@test.com",
    "First Name": "SYSTEM",
    "Last Name": "TEST",
    "Full Name": "System Test",
    "Date of Birth": "01-01-2000",
    "Email": "system@test.com",
    "Full Current Address": "123 Test Ln, Greenville SC 29601",
    "SC Resident": "Yes",
    "Years of Experience": "5",
    "Skill - Bed Bath": "Yes",
    "Skill - Transferring": "Yes",
    "Last Company": "Test Corp",
    "SSN": "000-00-0000",
    "date": dateStr,
    "source": "Angel_AI_Connectivity_Check"
  };

  try {
     const formData = objectToFormData(payload);
     await fetch(ZAPIER_WEBHOOK_URL, { method: 'POST', mode: 'no-cors', body: formData });
     console.log("Diagnostic Sent");
  } catch (e) { console.error(e); }
}

export async function triggerInstantPhoneCall(
  applicant: ApplicantInfo,
  sessionId: string
): Promise<void> {
  const payload = {
    "first_name": applicant.name.split(' ')[0],
    "last_name": applicant.name.split(' ').slice(1).join(' '),
    "full_name": applicant.name,
    "phone": applicant.phone,
    "email": applicant.email,
    "session_id": sessionId,
    "source": "Angel_AI_Instant_Phone_Handoff",
    "action": "TRIGGER_CALL_NOW"
  };

  try {
     const formData = objectToFormData(payload);
     await fetch(ZAPIER_WEBHOOK_URL, { method: 'POST', mode: 'no-cors', body: formData });
  } catch (e) { console.error(e); }
}

export function createPendingPhonePacket(
  applicant: ApplicantInfo,
  sessionId: string
): HiringPacket {
  return {
    applicant,
    mode: ApplicationMode.SCHEDULE,
    interactionHistory: [],
    applicationData: {},
    summary: "Applicant requested instant phone interview. System armed for outbound call.",
    recommendation: 'hold',
    movingForward: true,
    bgcTypeRequired: "Standard",
    viability: "Pending Interview",
    adls: [],
    scores: DEFAULT_SCORES,
    overallScore: 0,
    starRating: 0,
    caregiverDesignation: 'Companion',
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
}
