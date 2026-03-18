
CREATE TABLE interviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  applicant_id INTEGER NOT NULL,
  interview_type TEXT NOT NULL,
  scheduled_date DATETIME,
  completed_date DATETIME,
  transcript TEXT,
  audio_chunks TEXT,
  scores TEXT,
  outcome TEXT,
  interviewer_notes TEXT,
  recommendation TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_interviews_applicant_id ON interviews(applicant_id);
CREATE INDEX idx_interviews_type ON interviews(interview_type);
