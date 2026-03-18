// src/shared/caregiver-types.ts
/**
 * Comprehensive TypeScript types for Caregiver entity and all related tables
 * Aligned with normalized database schema
 */

// ============================================================================
// Core Caregiver Entity
// ============================================================================

export interface Caregiver {
  id: number;
  firstName: string;
  lastName: string;
  maidenName?: string;
  email: string;
  cellPhone: string;
  homePhone?: string;
  birthDate?: string;
  gender?: string;
  ethnicity?: string;
  ssn?: string;
  isUsCitizen?: boolean;
  referralSource?: string;
  status: CaregiverStatus;
  createdAt: string;
  updatedAt: string;
}

export type CaregiverStatus = 'applicant' | 'hired' | 'active' | 'inactive' | 'terminated';

// ============================================================================
// Address Information
// ============================================================================

export interface CaregiverAddress {
  id: number;
  caregiverId: number;
  addressType: AddressType;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  isCurrent: boolean;
  livedHere12Months?: boolean;
  livedInNy?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AddressType = 'current' | 'previous';

// ============================================================================
// Emergency Contacts
// ============================================================================

export interface CaregiverEmergencyContact {
  id: number;
  caregiverId: number;
  firstName?: string;
  lastName?: string;
  phone?: string;
  relationship?: string;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Skills
// ============================================================================

export interface CaregiverSkill {
  id: number;
  caregiverId: number;
  skillCategory: SkillCategory;
  skillName: string;
  proficiencyLevel?: ProficiencyLevel;
  yearsExperience?: number;
  createdAt: string;
  updatedAt: string;
}

export type SkillCategory = 'personal_care' | 'medical' | 'mobility' | 'specialized';
export type ProficiencyLevel = 'beginner' | 'intermediate' | 'expert';

// ============================================================================
// Certifications and Licenses
// ============================================================================

export interface CaregiverCertification {
  id: number;
  caregiverId: number;
  certificationType: CertificationType;
  certificationName?: string;
  licenseNumber?: string;
  state?: string;
  isActive: boolean;
  issueDate?: string;
  expirationDate?: string;
  fileUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type CertificationType = 'CNA' | 'CPR' | 'First Aid' | 'PCA' | 'HHA' | 'CMA' | 'Other';

// ============================================================================
// Requirements (Drug Screens, TB Tests, etc.)
// ============================================================================

export interface CaregiverRequirement {
  id: number;
  caregiverId: number;
  requirementType: RequirementType;
  requirementName?: string;
  status: RequirementStatus;
  completionDate?: string;
  expirationDate?: string;
  result?: string;
  fileUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type RequirementType = 'drug_screen' | 'tb_test' | 'physical_exam' | 'vaccine' | 'other';
export type RequirementStatus = 'pending' | 'completed' | 'failed' | 'expired';

// ============================================================================
// Documents
// ============================================================================

export interface CaregiverDocument {
  id: number;
  caregiverId: number;
  documentType: DocumentType;
  documentName?: string;
  fileUrl?: string;
  fileStorageType: string;
  fileSize?: number;
  uploadedBy?: string;
  description?: string;
  uploadedAt: string;
  createdAt: string;
  updatedAt: string;
}

export type DocumentType = 
  | 'resume'
  | 'license'
  | 'id'
  | 'social_security'
  | 'proof_of_residence'
  | 'other';

// ============================================================================
// Employment Documents
// ============================================================================

export interface CaregiverEmploymentDocument {
  id: number;
  caregiverId: number;
  documentType: EmploymentDocumentType;
  documentName?: string;
  fileUrl?: string;
  status: DocumentStatus;
  signedDate?: string;
  uploadedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export type EmploymentDocumentType = 
  | 'w4'
  | 'i9'
  | 'direct_deposit'
  | 'handbook_acknowledgment'
  | 'other';

export type DocumentStatus = 'pending' | 'completed' | 'signed';

// ============================================================================
// Training
// ============================================================================

export interface CaregiverTraining {
  id: number;
  caregiverId: number;
  trainingModule: TrainingModule;
  trainingCategory?: TrainingCategory;
  completionDate?: string;
  score?: number;
  certificateUrl?: string;
  expirationDate?: string;
  instructorName?: string;
  hoursCompleted?: number;
  createdAt: string;
  updatedAt: string;
}

export type TrainingModule = 
  | 'ethics'
  | 'first_aid'
  | 'medication'
  | 'alzheimers'
  | 'confidentiality'
  | 'documentation'
  | 'infection_control'
  | 'lifting_transferring'
  | 'other';

export type TrainingCategory = 'orientation' | 'annual' | 'specialized';

// ============================================================================
// Background Checks
// ============================================================================

export interface CaregiverBackgroundCheck {
  id: number;
  caregiverId: number;
  checkType: BackgroundCheckType;
  checkName?: string;
  status: BackgroundCheckStatus;
  requestedDate?: string;
  completedDate?: string;
  result?: string;
  fileUrl?: string;
  expirationDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type BackgroundCheckType = 
  | 'oig'
  | 'nurse_registry'
  | 'cna_registry'
  | 'public_index'
  | 'state'
  | 'county';

export type BackgroundCheckStatus = 'pending' | 'clear' | 'flag' | 'failed';

// ============================================================================
// Employment History
// ============================================================================

export interface CaregiverEmploymentHistory {
  id: number;
  caregiverId: number;
  companyName?: string;
  positionTitle?: string;
  startDate?: string;
  endDate?: string;
  startingPay?: string;
  endingPay?: string;
  supervisorName?: string;
  supervisorPhone?: string;
  supervisorEmail?: string;
  jobDuties?: string;
  reasonForLeaving?: string;
  mayContact: boolean;
  jobOrder?: number;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// References
// ============================================================================

export interface CaregiverReference {
  id: number;
  caregiverId: number;
  referenceType?: ReferenceType;
  firstName?: string;
  lastName?: string;
  relationship?: string;
  company?: string;
  phone?: string;
  email?: string;
  contactedDate?: string;
  contactStatus?: ContactStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type ReferenceType = 'professional' | 'personal' | 'character';
export type ContactStatus = 'pending' | 'completed' | 'unable_to_reach';

// ============================================================================
// Employment Status
// ============================================================================

export interface CaregiverEmploymentStatus {
  id: number;
  caregiverId: number;
  status: CaregiverStatus;
  statusDate: string;
  hireDate?: string;
  terminationDate?: string;
  terminationReason?: string;
  isRehireable?: boolean;
  lastWorkDate?: string;
  notes?: string;
  changedBy?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Notes
// ============================================================================

export interface CaregiverNote {
  id: number;
  caregiverId: number;
  noteCategory?: NoteCategory;
  noteText: string;
  isVisibleToCaregiver: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export type NoteCategory = 'general' | 'interview' | 'performance' | 'incident' | 'other';

// ============================================================================
// Documented Events
// ============================================================================

export interface CaregiverDocumentedEvent {
  id: number;
  caregiverId: number;
  eventType: EventType;
  eventDate: string;
  shiftId?: number;
  clientId?: number;
  hoursAffected?: number;
  description?: string;
  disciplinaryAction?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export type EventType = 
  | 'call_out'
  | 'late'
  | 'lost_hours'
  | 'no_show'
  | 'early_leave'
  | 'incident';

// ============================================================================
// Work Offers
// ============================================================================

export interface CaregiverWorkOffer {
  id: number;
  caregiverId: number;
  clientId?: number;
  shiftId?: number;
  offerDate: string;
  offerStatus?: OfferStatus;
  responseDate?: string;
  shiftStartDatetime?: string;
  shiftEndDatetime?: string;
  payRate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type OfferStatus = 'pending' | 'accepted' | 'declined' | 'expired';

// ============================================================================
// Preferences
// ============================================================================

export interface CaregiverPreferences {
  id: number;
  caregiverId: number;
  caregiverCategory?: string;
  desiredHourlyPay?: string;
  idealHoursPerWeek?: number;
  desiredStartDate?: string;
  prefersDays?: boolean;
  prefersNights?: boolean;
  availableWeekends?: boolean;
  fullOrPartTime?: string;
  ownsVehicle?: boolean;
  hasDriversLicense?: boolean;
  lightHousekeepingOk?: boolean;
  hasNegativeTbTest?: boolean;
  accommodationNeeded?: string;
  doNotWorkWith?: string;
  preferredZipCodes?: string;
  maxDistanceMiles?: number;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Education
// ============================================================================

export interface CaregiverEducation {
  id: number;
  caregiverId: number;
  educationLevel?: EducationLevel;
  schoolName?: string;
  graduationYear?: number;
  yearsExperience?: number;
  specialTraining?: string;
  createdAt: string;
  updatedAt: string;
}

export type EducationLevel = 
  | 'high_school'
  | 'ged'
  | 'some_college'
  | 'associates'
  | 'bachelors'
  | 'masters'
  | 'doctorate';

// ============================================================================
// Applications
// ============================================================================

export interface Application {
  id: number;
  caregiverId: number;
  applicationMode?: ApplicationMode;
  isSubmitted: boolean;
  submittedAt?: string;
  signatureData?: string;
  applicationData?: string;
  createdAt: string;
  updatedAt: string;
}

export type ApplicationMode = 'interactive' | 'standard' | 'video';

// ============================================================================
// Composite Types for Frontend
// ============================================================================

export interface CaregiverProfile {
  caregiver: Caregiver;
  addresses: CaregiverAddress[];
  emergencyContacts: CaregiverEmergencyContact[];
  skills: CaregiverSkill[];
  certifications: CaregiverCertification[];
  requirements: CaregiverRequirement[];
  documents: CaregiverDocument[];
  employmentDocuments: CaregiverEmploymentDocument[];
  training: CaregiverTraining[];
  backgroundChecks: CaregiverBackgroundCheck[];
  employmentHistory: CaregiverEmploymentHistory[];
  references: CaregiverReference[];
  employmentStatus: CaregiverEmploymentStatus[];
  notes: CaregiverNote[];
  documentedEvents: CaregiverDocumentedEvent[];
  workOffers: CaregiverWorkOffer[];
  preferences?: CaregiverPreferences;
  education?: CaregiverEducation;
  applications: Application[];
}

// ============================================================================
// Request/Response Types for API
// ============================================================================

export interface CreateCaregiverRequest {
  firstName: string;
  lastName: string;
  email: string;
  cellPhone: string;
  maidenName?: string;
  homePhone?: string;
  birthDate?: string;
  gender?: string;
  ethnicity?: string;
  ssn?: string;
  isUsCitizen?: boolean;
  referralSource?: string;
}

export interface UpdateCaregiverRequest extends Partial<CreateCaregiverRequest> {
  status?: CaregiverStatus;
}

export interface CaregiverListResponse {
  caregivers: Caregiver[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CaregiverFilters {
  status?: CaregiverStatus[];
  skills?: string[];
  certifications?: CertificationType[];
  zipCodes?: string[];
  availableWeekends?: boolean;
  hasVehicle?: boolean;
  search?: string;
}
