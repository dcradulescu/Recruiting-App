-- Up migration
CREATE TABLE candidate_communications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  candidate_id INTEGER NOT NULL,
  type TEXT NOT NULL,
  subject TEXT,
  message TEXT,
  sent_at TIMESTAMP,
  opened_at TIMESTAMP,
  clicked_at TIMESTAMP,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_candidate_comms_candidate_id ON candidate_communications(candidate_id);
CREATE INDEX idx_candidate_comms_type ON candidate_communications(type);
