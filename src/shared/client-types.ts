// src/shared/client-types.ts
/**
 * TypeScript types for Client entity and related tables
 * To be expanded as client management features are developed
 */

// ============================================================================
// Core Client Entity
// ============================================================================

export interface Client {
  id: number;
  firstName: string;
  lastName: string;
  preferredName?: string;
  email?: string;
  phone?: string;
  birthDate?: string;
  gender?: string;
  status: ClientStatus;
  createdAt: string;
  updatedAt: string;
}

export type ClientStatus = 'inquiry' | 'active' | 'inactive' | 'on_hold' | 'discharged';

// ============================================================================
// Client Address
// ============================================================================

export interface ClientAddress {
  id: number;
  clientId: number;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  isCurrent: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Client Contacts (Family, POA, etc.)
// ============================================================================

export interface ClientContact {
  id: number;
  clientId: number;
  contactType: ClientContactType;
  firstName?: string;
  lastName?: string;
  relationship?: string;
  phone?: string;
  email?: string;
  isPrimary: boolean;
  canAuthorizeServices?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ClientContactType = 'family' | 'poa' | 'emergency' | 'physician' | 'other';

// ============================================================================
// Client Care Needs
// ============================================================================

export interface ClientCareNeeds {
  id: number;
  clientId: number;
  careType: CareType;
  careDescription?: string;
  frequencyPerWeek?: number;
  hoursPerVisit?: number;
  preferredDays?: string;
  preferredTime?: string;
  specialInstructions?: string;
  createdAt: string;
  updatedAt: string;
}

export type CareType = 'personal_care' | 'companion_care' | 'alzheimers_care' | 'respite_care' | 'housekeeping';

// ============================================================================
// Client Medical Information
// ============================================================================

export interface ClientMedicalInfo {
  id: number;
  clientId: number;
  diagnosis?: string;
  medications?: string;
  allergies?: string;
  mobilityLevel?: MobilityLevel;
  cognitiveLevel?: CognitiveLevel;
  specialNeeds?: string;
  physicianName?: string;
  physicianPhone?: string;
  createdAt: string;
  updatedAt: string;
}

export type MobilityLevel = 'independent' | 'assistance_needed' | 'wheelchair' | 'bedridden';
export type CognitiveLevel = 'alert' | 'mild_impairment' | 'moderate_impairment' | 'severe_impairment';

// ============================================================================
// Client Notes
// ============================================================================

export interface ClientNote {
  id: number;
  clientId: number;
  noteCategory?: ClientNoteCategory;
  noteText: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export type ClientNoteCategory = 'general' | 'care_plan' | 'incident' | 'communication' | 'other';

// ============================================================================
// Composite Types
// ============================================================================

export interface ClientProfile {
  client: Client;
  addresses: ClientAddress[];
  contacts: ClientContact[];
  careNeeds: ClientCareNeeds[];
  medicalInfo?: ClientMedicalInfo;
  notes: ClientNote[];
}

// ============================================================================
// Request/Response Types
// ============================================================================

export interface CreateClientRequest {
  firstName: string;
  lastName: string;
  preferredName?: string;
  email?: string;
  phone?: string;
  birthDate?: string;
  gender?: string;
}

export interface UpdateClientRequest extends Partial<CreateClientRequest> {
  status?: ClientStatus;
}

export interface ClientListResponse {
  clients: Client[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ClientFilters {
  status?: ClientStatus[];
  zipCodes?: string[];
  careType?: CareType[];
  search?: string;
}
