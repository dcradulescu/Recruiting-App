-- src/worker/migrations/001-create-caregivers-core.sql
-- Migration: Create core caregivers table
-- UP
CREATE TABLE caregivers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  maiden_name TEXT,
  email TEXT NOT NULL UNIQUE,
  cell_phone TEXT NOT NULL,
  home_phone TEXT,
  birth_date DATE,
  gender TEXT,
  ethnicity TEXT,
  ssn TEXT,
  is_us_citizen BOOLEAN,
  referral_source TEXT,
  status TEXT DEFAULT 'applicant',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_caregivers_email ON caregivers(email);
CREATE INDEX idx_caregivers_status ON caregivers(status);
CREATE INDEX idx_caregivers_last_name ON caregivers(last_name);

-- DOWN
DROP INDEX idx_caregivers_last_name;
DROP INDEX idx_caregivers_status;
DROP INDEX idx_caregivers_email;
DROP TABLE caregivers;