
ALTER TABLE job_boards ADD COLUMN auto_scrape_enabled BOOLEAN DEFAULT 0;
ALTER TABLE job_boards ADD COLUMN scrape_frequency TEXT DEFAULT 'daily';
ALTER TABLE job_boards ADD COLUMN scrape_time TEXT DEFAULT '00:00';
ALTER TABLE job_boards ADD COLUMN last_scraped_at TIMESTAMP;
ALTER TABLE job_boards ADD COLUMN next_scrape_at TIMESTAMP;
ALTER TABLE job_boards ADD COLUMN max_pages_per_scrape INTEGER DEFAULT 10;
