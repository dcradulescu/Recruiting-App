
CREATE TABLE email_candidate_imports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email_subject TEXT,
  email_from TEXT,
  email_body TEXT,
  parsed_candidates_count INTEGER DEFAULT 0,
  import_status TEXT DEFAULT 'pending',
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_email_imports_status ON email_candidate_imports(import_status);
CREATE INDEX idx_email_imports_created ON email_candidate_imports(created_at);
