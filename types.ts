
export enum InterviewMode {
  TEXT = 'TEXT',
  INTERACTIVE = 'INTERACTIVE'
}

export enum AppStep {
  START = 'START',
  MODE_SELECTION = 'MODE_SELECTION',
  INTERVIEW = 'INTERVIEW',
  COMPLETED = 'COMPLETED'
}

export interface ApplicantInfo {
  name: string;
  email: string;
  phone: string;
}

export interface InterviewMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface BackgroundSnapshot {
  siteName: string;
  url: string;
  screenshotUrl: string; 
  screenshotBase64?: string;
  status: 'Clear' | 'Record Found' | 'Requires Attention';
  capturedData: string; 
  fileName: string; 
  timestamp: string;
}

export interface Employer {
  company: string;
  phone: string;
  supervisor: string;
  salary: string;
  title: string;
  responsibilities: string;
  fromTo: string;
  reasonForLeaving: string;
  mayWeContact: boolean;
}

export interface Reference {
  name: string;
  title: string;
  company: string;
  phone: string;
  address?: string;
}

export interface ApplicationData {
  personal: {
    maidenName?: string;
    aliases?: string;
    ssn: string;
    dob: string;
    referredBy: string;
    currentAddress: string;
    durationAtAddress: string;
    previousAddress?: string;
  };
  education: {
    highSchool: string;
    college?: string;
    vocational?: string;
  };
  employment: Employer[];
  references: Reference[];
  skillsMatrix: {
    bathing: boolean;
    dressing: boolean;
    shaving: boolean;
    oralCare: boolean;
    feeding: boolean;
    toileting: boolean;
    incontinence: boolean;
    transfers: boolean;
    vitals: boolean;
    rangeOfMotion: boolean;
    medReminders: boolean;
    catheterCare: boolean;
    colostomyCare: boolean;
    oxygen: boolean;
  };
  equipment: {
    hoyerLift: boolean;
    gaitBelt: boolean;
    wheelchair: boolean;
    hospitalBed: boolean;
    slideBoard: boolean;
  };
  logistics: {
    ownVehicle: boolean;
    insured: boolean;
    license: string;
    tbTestCurrent: boolean;
    canLift50lbs: boolean;
    isSmoker: boolean;
    petComfort: string;
  };
  availability: {
    monday: string[];
    tuesday: string[];
    wednesday: string[];
    thursday: string[];
    friday: string[];
    saturday: string[];
    sunday: string[];
    maxHoursPerWeek: number;
    minPay: string;
  };
  legal: {
    criminalRecord: boolean;
    drugScreenConsent: boolean;
    backgroundConsent: boolean;
  };
}

export interface HiringPacket {
  applicant: ApplicantInfo;
  mode: InterviewMode;
  transcript: InterviewMessage[];
  applicationData: Partial<ApplicationData>;
  starRating: number; 
  viability: string; 
  strengths: string[];
  weaknesses: string[];
  redFlags: string[];
  backgroundSnapshots: BackgroundSnapshot[];
  scores: {
    reliability: number;
    empathy: number;
    communication: number;
    safety: number;
    technicalSkill: number;
  };
  recommendation: 'proceed' | 'hold' | 'reject';
  summary: string;
  backgroundInsight: string;
  sourceUrls: string[];
  masterPacketImage?: string; 
  interviewVideoBase64?: string; // The recorded video file for Dropbox
}
