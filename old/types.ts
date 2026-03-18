
export enum ApplicationMode {
  TEXT = 'TEXT',
  INTERACTIVE = 'INTERACTIVE',
  SCHEDULE = 'SCHEDULE'
}

export enum AppStep {
  START = 'START',
  MODE_SELECTION = 'MODE_SELECTION',
  APPLICATION = 'APPLICATION',
  COMPLETED = 'COMPLETED'
}

export enum ApplicationStage {
  RESIDENCY = 'Residency',
  BACKGROUND = 'Background',
  CREDENTIALS = 'Credentials',
  EXPERIENCE = 'Experience',
  FINAL = 'Finalize'
}

export interface ApplicantInfo {
  name: string;
  email: string;
  phone: string;
}

export interface ApplicationMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface HiringPacket {
  applicant: ApplicantInfo;
  mode: ApplicationMode;
  interactionHistory: ApplicationMessage[];
  applicationData: Record<string, any>;
  
  rubric_version: string;
  scores: {
    emotion: number;
    skills: number;
    availability: number;
    location: number;
    thoroughness: number;
    predictability: number;
  };
  overallScore: number;
  starRating: number;
  caregiverDesignation: 'HHA' | 'Companion';
  adls: string[];

  viability: string; 
  strengths: string[];
  weaknesses: string[];
  redFlags: string[];
  summary: string;
  recommendation: 'proceed' | 'hold' | 'reject';
  rejectionReason?: string;
  movingForward: boolean;
  sourceUrls: string[];
  
  applicationAudioBase64?: string;
  masterPacketImage?: string;
  residencyProofUrl?: string;
  residencyProofType?: string;
  signatureBase64?: string;
  bgcTypeRequired: string;

  session_id: string;
  candidate_packet_id: string;
  schema_version: string;
}
