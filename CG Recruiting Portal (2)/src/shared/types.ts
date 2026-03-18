

/**
 * Application stages for progress tracking
 */
export enum ApplicationStage {
  WELCOME = 'welcome',
  COMPLETE = 'complete'
}

/**
 * Applicant basic information
 */
export interface ApplicantInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  name: string; // Full name computed
}

/**
 * Application message for transcript
 */
export interface ApplicationMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp: string; // ISO 8601
}

/**
 * Complete form data structure
 */
export interface FormData {
  // Personal & Residency (Stage 1)
  dob: string;
  gender: string;
  ethnicity: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  scResident: string;
  prevAddress: string;
  livedInNY: string;
  emergencyName: string;
  emergencyPhone: string;
  emergencyRel: string;
  
  // Employment (Stage 2)
  job1Company: string;
  job1Position: string;
  job1Start: string;
  job1End: string;
  job1Pay: string;
  job1Reason: string;
  job1Duties: string;
  job1Supervisor: string;
  
  job2Company: string;
  job2Position: string;
  job2Start: string;
  job2End: string;
  job2Pay: string;
  job2Reason: string;
  job2Duties: string;
  job2Supervisor: string;
  
  // Education & Credentials (Stage 3)
  educationLevel: string;
  specialTraining: string;
  hasCNA: boolean;
  hasCPR: boolean;
  hasPCA: boolean;
  certState: string;
  
  // Skills (Stage 4)
  skills: string[];
  
  // Legal & Logistics (Stage 5)
  ownVehicle: string;
  driversLicense: string;
  usCitizen: string;
  criminalRecord: string;
  criminalExplain: string;
  ssn: string;
  
  // Preferences
  positionType: string;
  scheduleDays: boolean;
  scheduleNights: boolean;
  scheduleWeekends: boolean;
  desiredPay: string;
  startDate: string;
}

/**
 * Session data stored in localStorage
 */
export interface SessionData {
  applicant: ApplicantInfo;
  applicationData: Partial<FormData>;
  stage: ApplicationStage;
  step: number;
  transcript: ApplicationMessage[];
  signature?: string;
  uploads?: {
    resume?: string;
    ssCard?: string;
    proofOfRes?: string;
    screenshots?: string[];
  };
  timestamps: {
    started: string;
    lastUpdated: string;
    estimatedCompletion?: number; // seconds
  };
  completionPercentage: number;
  fieldValidation: Record<string, boolean>; // Field name -> is valid
}

/**
 * Validation result
 */
export interface ValidationResult {
  isValid: boolean;
  message?: string;
  suggestion?: string;
}


