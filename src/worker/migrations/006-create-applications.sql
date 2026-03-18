-- Migration: Create applications table
-- Up Migration

CREATE TABLE applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  application_mode TEXT,
  is_submitted BOOLEAN DEFAULT 0,
  submitted_at DATETIME,
  signature_data TEXT,
  application_data TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_applications_caregiver_id ON applications(caregiver_id);
CREATE INDEX idx_applications_submitted ON applications(is_submitted);
CREATE INDEX idx_applications_submitted_at ON applications(submitted_at);
