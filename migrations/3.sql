
CREATE TABLE background_checks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  applicant_id INTEGER NOT NULL,
  check_type TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  dropbox_link TEXT,
  findings TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME
);

CREATE INDEX idx_background_checks_applicant_id ON background_checks(applicant_id);
CREATE INDEX idx_background_checks_status ON background_checks(status);
