-- Up migration
CREATE TABLE scraped_candidates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  phone TEXT,
  location TEXT,
  certifications TEXT,
  experience_years INTEGER,
  availability TEXT,
  source TEXT,
  source_url TEXT,
  raw_data TEXT,
  status TEXT DEFAULT 'new',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_scraped_candidates_email ON scraped_candidates(email);
CREATE INDEX idx_scraped_candidates_status ON scraped_candidates(status);
CREATE INDEX idx_scraped_candidates_source ON scraped_candidates(source);
