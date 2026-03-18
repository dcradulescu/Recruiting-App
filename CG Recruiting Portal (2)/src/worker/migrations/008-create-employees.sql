-- Migration: Create office employee tables
-- Up Migration

CREATE TABLE office_employees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  job_title TEXT,
  department TEXT,
  role TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  hire_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_office_employees_email ON office_employees(email);
CREATE INDEX idx_office_employees_status ON office_employees(status);
CREATE INDEX idx_office_employees_department ON office_employees(department);
CREATE INDEX idx_office_employees_role ON office_employees(role);

CREATE TABLE employee_permissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL,
  can_manage_caregivers BOOLEAN DEFAULT 0,
  can_manage_clients BOOLEAN DEFAULT 0,
  can_manage_scheduling BOOLEAN DEFAULT 0,
  can_manage_billing BOOLEAN DEFAULT 0,
  can_view_reports BOOLEAN DEFAULT 0,
  can_manage_employees BOOLEAN DEFAULT 0,
  is_admin BOOLEAN DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_employee_permissions_employee_id ON employee_permissions(employee_id);

CREATE TABLE employee_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL,
  note_text TEXT NOT NULL,
  created_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_employee_notes_employee_id ON employee_notes(employee_id);
CREATE INDEX idx_employee_notes_created_at ON employee_notes(created_at);
