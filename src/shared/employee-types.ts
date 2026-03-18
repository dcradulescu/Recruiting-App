/**
 * TypeScript types for Office Employee entity and related tables
 * For administrative staff, managers, and office personnel
 */

// ============================================================================
// Core Employee Entity
// ============================================================================

export interface OfficeEmployee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  jobTitle?: string;
  department?: Department;
  role: EmployeeRole;
  status: EmployeeStatus;
  hireDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type Department = 
  | 'administration'
  | 'recruiting'
  | 'scheduling'
  | 'billing'
  | 'client_services'
  | 'human_resources';

export type EmployeeRole = 
  | 'admin'
  | 'manager'
  | 'coordinator'
  | 'recruiter'
  | 'scheduler'
  | 'accountant';

export type EmployeeStatus = 'active' | 'inactive' | 'on_leave' | 'terminated';

// ============================================================================
// Employee Permissions
// ============================================================================

export interface EmployeePermissions {
  id: number;
  employeeId: number;
  canManageCaregivers: boolean;
  canManageClients: boolean;
  canManageScheduling: boolean;
  canManageBilling: boolean;
  canViewReports: boolean;
  canManageEmployees: boolean;
  isAdmin: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Employee Notes
// ============================================================================

export interface EmployeeNote {
  id: number;
  employeeId: number;
  noteText: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Composite Types
// ============================================================================

export interface EmployeeProfile {
  employee: OfficeEmployee;
  permissions?: EmployeePermissions;
  notes: EmployeeNote[];
}

// ============================================================================
// Request/Response Types
// ============================================================================

export interface CreateEmployeeRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  jobTitle?: string;
  department?: Department;
  role: EmployeeRole;
}

export interface UpdateEmployeeRequest extends Partial<CreateEmployeeRequest> {
  status?: EmployeeStatus;
}

export interface EmployeeListResponse {
  employees: OfficeEmployee[];
  total: number;
  page: number;
  pageSize: number;
}
