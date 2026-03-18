-- Migration: Create caregiver background checks and employment history
-- Up Migration

CREATE TABLE caregiver_background_checks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  check_type TEXT NOT NULL,
  check_name TEXT,
  status TEXT,
  requested_date DATE,
  completed_date DATE,
  result TEXT,
  file_url TEXT,
  expiration_date DATE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_background_checks_caregiver_id ON caregiver_background_checks(caregiver_id);
CREATE INDEX idx_background_checks_type ON caregiver_background_checks(check_type);
CREATE INDEX idx_background_checks_status ON caregiver_background_checks(status);

CREATE TABLE caregiver_employment_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  company_name TEXT,
  position_title TEXT,
  start_date DATE,
  end_date DATE,
  starting_pay TEXT,
  ending_pay TEXT,
  supervisor_name TEXT,
  supervisor_phone TEXT,
  supervisor_email TEXT,
  job_duties TEXT,
  reason_for_leaving TEXT,
  may_contact BOOLEAN DEFAULT 1,
  job_order INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_employment_history_caregiver_id ON caregiver_employment_history(caregiver_id);
CREATE INDEX idx_employment_history_start_date ON caregiver_employment_history(start_date);

CREATE TABLE caregiver_references (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  reference_type TEXT,
  first_name TEXT,
  last_name TEXT,
  relationship TEXT,
  company TEXT,
  phone TEXT,
  email TEXT,
  contacted_date DATE,
  contact_status TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_references_caregiver_id ON caregiver_references(caregiver_id);
CREATE INDEX idx_references_contact_status ON caregiver_references(contact_status);
