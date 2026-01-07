
export enum ApplicationMode {
  TEXT = 'TEXT',
  INTERACTIVE = 'INTERACTIVE'
}

export enum AppStep {
  START = 'START',
  MODE_SELECTION = 'MODE_SELECTION',
  APPLICATION = 'APPLICATION',
  COMPLETED = 'COMPLETED'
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
  starRating: number; 
  viability: string; 
  strengths: string[];
  weaknesses: string[];
  redFlags: string[];
  summary: string;
  recommendation: 'proceed' | 'hold' | 'reject';
  sourceUrls: string[];
  applicationVideoBase64?: string;
  masterPacketImage?: string;
  backgroundSnapshots?: string[];
  backgroundInsight?: string;
  scores?: {
    reliability: number;
    empathy: number;
    communication: number;
    safety: number;
    technicalSkill: number;
  };
}
