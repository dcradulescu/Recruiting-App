
CREATE TABLE daily_scraping_config (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  is_enabled BOOLEAN DEFAULT 1,
  daily_limit INTEGER DEFAULT 12,
  monthly_view_limit INTEGER DEFAULT 350,
  search_url TEXT NOT NULL,
  last_run_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE daily_scraping_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_date DATE NOT NULL,
  candidates_scraped INTEGER DEFAULT 0,
  candidates_created INTEGER DEFAULT 0,
  candidates_skipped INTEGER DEFAULT 0,
  views_used INTEGER DEFAULT 0,
  error_message TEXT,
  completed_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_daily_scraping_history_run_date ON daily_scraping_history(run_date);

-- Insert default configuration with zip 29607 search
INSERT INTO daily_scraping_config (search_url, daily_limit, monthly_view_limit)
VALUES (
  'https://www.mycnajobs.com/search-results-resumes/?listing_search%5BNOsavesearch%5D=1&listing_search%5Bemail%5D=giantejackryanagent%40gmail.com&listing_search%5Bsearch_location%5D=29607&listing_search%5Bradius%5D=30&listing_search%5Blistings_per_page%5D=100&listing_search%5Bsort%5D=date-DESC',
  12,
  350
);
