
CREATE TABLE ats_scraping_config (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  is_enabled BOOLEAN DEFAULT 1,
  scrape_interval_minutes INTEGER DEFAULT 60,
  ats_url TEXT NOT NULL,
  last_run_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ats_scraping_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_date DATETIME NOT NULL,
  applicants_found INTEGER DEFAULT 0,
  applicants_created INTEGER DEFAULT 0,
  applicants_updated INTEGER DEFAULT 0,
  applicants_skipped INTEGER DEFAULT 0,
  error_message TEXT,
  completed_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert default configuration
INSERT INTO ats_scraping_config (ats_url, scrape_interval_minutes) 
VALUES ('https://www.mycnajobs.com/ats/?jobId=0&zipcode=&radius=30&smartMatch=0&name=&experience=&atsStatus[]=1', 60);
