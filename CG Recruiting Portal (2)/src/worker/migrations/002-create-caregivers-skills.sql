-- Migration: Create caregiver skills and certifications tables
-- Up Migration

CREATE TABLE caregiver_skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  skill_category TEXT NOT NULL,
  skill_name TEXT NOT NULL,
  proficiency_level TEXT,
  years_experience INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_skills_caregiver_id ON caregiver_skills(caregiver_id);
CREATE INDEX idx_skills_category ON caregiver_skills(skill_category);
CREATE INDEX idx_skills_name ON caregiver_skills(skill_name);

CREATE TABLE caregiver_certifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  certification_type TEXT NOT NULL,
  certification_name TEXT,
  license_number TEXT,
  state TEXT,
  is_active BOOLEAN DEFAULT 1,
  issue_date DATE,
  expiration_date DATE,
  file_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_certifications_caregiver_id ON caregiver_certifications(caregiver_id);
CREATE INDEX idx_certifications_expiration ON caregiver_certifications(expiration_date);
CREATE INDEX idx_certifications_type ON caregiver_certifications(certification_type);

CREATE TABLE caregiver_requirements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  requirement_type TEXT NOT NULL,
  requirement_name TEXT,
  status TEXT,
  completion_date DATE,
  expiration_date DATE,
  result TEXT,
  file_url TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_requirements_caregiver_id ON caregiver_requirements(caregiver_id);
CREATE INDEX idx_requirements_type ON caregiver_requirements(requirement_type);
CREATE INDEX idx_requirements_expiration ON caregiver_requirements(expiration_date);
