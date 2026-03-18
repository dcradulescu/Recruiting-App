
CREATE TABLE job_board_postings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job_id INTEGER NOT NULL,
  job_board_id INTEGER NOT NULL,
  status TEXT DEFAULT 'pending',
  external_job_id TEXT,
  posted_at TIMESTAMP,
  expires_at TIMESTAMP,
  views_count INTEGER DEFAULT 0,
  applications_count INTEGER DEFAULT 0,
  last_synced_at TIMESTAMP,
  ai_optimized_title TEXT,
  ai_optimized_description TEXT,
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_job_board_postings_job_id ON job_board_postings(job_id);
CREATE INDEX idx_job_board_postings_board_id ON job_board_postings(job_board_id);
CREATE INDEX idx_job_board_postings_status ON job_board_postings(status);
