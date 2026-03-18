
CREATE TABLE applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  applicant_id INTEGER NOT NULL,
  application_data TEXT,
  signature TEXT,
  uploads TEXT,
  scores TEXT,
  recommendation TEXT,
  rejection_reason TEXT,
  summary TEXT,
  transcript TEXT,
  audio_chunks TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  submitted_at DATETIME
);

CREATE INDEX idx_applications_applicant_id ON applications(applicant_id);
