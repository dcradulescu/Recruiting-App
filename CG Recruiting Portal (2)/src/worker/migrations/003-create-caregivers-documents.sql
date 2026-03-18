-- Migration: Create caregiver documents and training tables
-- Up Migration

CREATE TABLE caregiver_documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  document_type TEXT NOT NULL,
  document_name TEXT,
  file_url TEXT,
  file_storage_type TEXT DEFAULT 'dropbox',
  file_size INTEGER,
  uploaded_by TEXT,
  description TEXT,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_documents_caregiver_id ON caregiver_documents(caregiver_id);
CREATE INDEX idx_documents_type ON caregiver_documents(document_type);
CREATE INDEX idx_documents_uploaded_at ON caregiver_documents(uploaded_at);

CREATE TABLE caregiver_employment_documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  document_type TEXT NOT NULL,
  document_name TEXT,
  file_url TEXT,
  status TEXT,
  signed_date DATE,
  uploaded_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_employment_documents_caregiver_id ON caregiver_employment_documents(caregiver_id);
CREATE INDEX idx_employment_documents_type ON caregiver_employment_documents(document_type);

CREATE TABLE caregiver_training (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  training_module TEXT NOT NULL,
  training_category TEXT,
  completion_date DATE,
  score REAL,
  certificate_url TEXT,
  expiration_date DATE,
  instructor_name TEXT,
  hours_completed REAL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_training_caregiver_id ON caregiver_training(caregiver_id);
CREATE INDEX idx_training_module ON caregiver_training(training_module);
CREATE INDEX idx_training_expiration ON caregiver_training(expiration_date);
