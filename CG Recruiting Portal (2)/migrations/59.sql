-- Scraping sources configuration table
CREATE TABLE scraping_sources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  source_type TEXT NOT NULL,
  base_url TEXT NOT NULL,
  login_url TEXT,
  scraping_url TEXT NOT NULL,
  username TEXT,
  password TEXT,
  api_key TEXT,
  is_enabled BOOLEAN DEFAULT 1,
  scrape_frequency TEXT DEFAULT 'hourly',
  scrape_interval_minutes INTEGER DEFAULT 60,
  last_scraped_at DATETIME,
  next_scrape_at DATETIME,
  max_results_per_run INTEGER DEFAULT 50,
  authentication_type TEXT DEFAULT 'form',
  auth_config TEXT,
  field_mappings TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Scraping source history
CREATE TABLE scraping_source_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_id INTEGER NOT NULL,
  run_date DATETIME NOT NULL,
  candidates_found INTEGER DEFAULT 0,
  candidates_created INTEGER DEFAULT 0,
  candidates_updated INTEGER DEFAULT 0,
  candidates_skipped INTEGER DEFAULT 0,
  error_message TEXT,
  completed_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);