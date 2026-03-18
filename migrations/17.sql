
CREATE TABLE employment_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  applicant_id INTEGER,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  phone TEXT,
  application_mode TEXT,
  referral_source TEXT,
  status TEXT DEFAULT 'application',
  is_submitted BOOLEAN DEFAULT 0,
  is_moving_forward BOOLEAN DEFAULT 0,
  application_data TEXT,
  signature TEXT,
  uploads TEXT,
  scores TEXT,
  recommendation TEXT,
  rejection_reason TEXT,
  summary TEXT,
  transcript TEXT,
  audio_chunks TEXT,
  submitted_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_employment_applications_email ON employment_applications(email);
CREATE INDEX idx_employment_applications_status ON employment_applications(status);
CREATE INDEX idx_employment_applications_submitted ON employment_applications(is_submitted);
