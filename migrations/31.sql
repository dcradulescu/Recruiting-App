
-- Add field mapping and template support to job_boards
ALTER TABLE job_boards ADD COLUMN field_mappings TEXT;
ALTER TABLE job_boards ADD COLUMN scraper_template TEXT;
ALTER TABLE job_boards ADD COLUMN additional_settings TEXT;

-- Add quality scoring and deduplication to candidates
ALTER TABLE candidates ADD COLUMN quality_score INTEGER DEFAULT 0;
ALTER TABLE candidates ADD COLUMN completeness_score INTEGER DEFAULT 0;
ALTER TABLE candidates ADD COLUMN primary_candidate_id INTEGER;
ALTER TABLE candidates ADD COLUMN is_duplicate BOOLEAN DEFAULT 0;
ALTER TABLE candidates ADD COLUMN duplicate_of_candidate_id INTEGER;
ALTER TABLE candidates ADD COLUMN additional_data TEXT;
ALTER TABLE candidates ADD COLUMN source_quality_rating TEXT;
ALTER TABLE candidates ADD COLUMN last_quality_check_at TIMESTAMP;

-- Add field mapping support to email imports
ALTER TABLE email_candidate_imports ADD COLUMN field_mappings TEXT;
ALTER TABLE email_candidate_imports ADD COLUMN source_email_config TEXT;
ALTER TABLE email_candidate_imports ADD COLUMN quality_threshold INTEGER DEFAULT 50;

-- Create scraper templates table
CREATE TABLE scraper_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  platform_type TEXT NOT NULL,
  description TEXT,
  field_mappings TEXT NOT NULL,
  extraction_prompts TEXT,
  css_selectors TEXT,
  is_active BOOLEAN DEFAULT 1,
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create candidate duplicates tracking table
CREATE TABLE candidate_duplicates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  primary_candidate_id INTEGER NOT NULL,
  duplicate_candidate_id INTEGER NOT NULL,
  match_type TEXT NOT NULL,
  match_confidence REAL,
  merged_at TIMESTAMP,
  merged_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_candidate_duplicates_primary ON candidate_duplicates(primary_candidate_id);
CREATE INDEX idx_candidate_duplicates_duplicate ON candidate_duplicates(duplicate_candidate_id);
CREATE INDEX idx_candidates_phone_mobile ON candidates(phone_mobile);
CREATE INDEX idx_candidates_quality_score ON candidates(quality_score);
