
CREATE TABLE job_boards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  base_url TEXT NOT NULL,
  login_url TEXT,
  search_url TEXT,
  profile_url_pattern TEXT,
  email TEXT,
  password TEXT,
  is_active BOOLEAN DEFAULT 1,
  scraper_settings TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_job_boards_is_active ON job_boards(is_active);
