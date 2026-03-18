
-- Migrate existing ATS and Daily scraper configs to scraping_sources table
-- This allows all scrapers to be managed in one unified interface

-- Insert MyCNAJobs ATS scraper if config exists
INSERT INTO scraping_sources (
  name, description, source_type, base_url, login_url, scraping_url,
  username, password, is_enabled, scrape_frequency, scrape_interval_minutes,
  max_results_per_run, authentication_type, created_at, updated_at
)
SELECT 
  'MyCNAJobs ATS' as name,
  'Scrapes job applicants from your MyCNAJobs ATS system' as description,
  'ats' as source_type,
  'https://www.mycnajobs.com' as base_url,
  'https://www.mycnajobs.com/login' as login_url,
  ats_url as scraping_url,
  NULL as username,
  NULL as password,
  is_enabled,
  'hourly' as scrape_frequency,
  scrape_interval_minutes,
  50 as max_results_per_run,
  'mycnajobs' as authentication_type,
  created_at,
  updated_at
FROM ats_scraping_config
WHERE NOT EXISTS (
  SELECT 1 FROM scraping_sources WHERE name = 'MyCNAJobs ATS'
)
LIMIT 1;

-- Insert MyCNAJobs Daily Marketplace scraper if config exists
INSERT INTO scraping_sources (
  name, description, source_type, base_url, login_url, scraping_url,
  username, password, is_enabled, scrape_frequency, scrape_interval_minutes,
  max_results_per_run, authentication_type, created_at, updated_at
)
SELECT 
  'MyCNAJobs Daily Marketplace' as name,
  'Daily scraping from MyCNAJobs resume marketplace (350 views/month limit)' as description,
  'marketplace' as source_type,
  'https://www.mycnajobs.com' as base_url,
  'https://www.mycnajobs.com/login' as login_url,
  search_url as scraping_url,
  NULL as username,
  NULL as password,
  is_enabled,
  'daily' as scrape_frequency,
  1440 as scrape_interval_minutes,
  daily_limit as max_results_per_run,
  'mycnajobs' as authentication_type,
  created_at,
  updated_at
FROM daily_scraping_config
WHERE NOT EXISTS (
  SELECT 1 FROM scraping_sources WHERE name = 'MyCNAJobs Daily Marketplace'
)
LIMIT 1;
