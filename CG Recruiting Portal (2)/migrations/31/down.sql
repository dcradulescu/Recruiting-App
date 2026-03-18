
DROP INDEX idx_candidates_quality_score;
DROP INDEX idx_candidates_phone_mobile;
DROP INDEX idx_candidate_duplicates_duplicate;
DROP INDEX idx_candidate_duplicates_primary;
DROP TABLE candidate_duplicates;
DROP TABLE scraper_templates;

ALTER TABLE email_candidate_imports DROP COLUMN quality_threshold;
ALTER TABLE email_candidate_imports DROP COLUMN source_email_config;
ALTER TABLE email_candidate_imports DROP COLUMN field_mappings;

ALTER TABLE candidates DROP COLUMN last_quality_check_at;
ALTER TABLE candidates DROP COLUMN source_quality_rating;
ALTER TABLE candidates DROP COLUMN additional_data;
ALTER TABLE candidates DROP COLUMN duplicate_of_candidate_id;
ALTER TABLE candidates DROP COLUMN is_duplicate;
ALTER TABLE candidates DROP COLUMN primary_candidate_id;
ALTER TABLE candidates DROP COLUMN completeness_score;
ALTER TABLE candidates DROP COLUMN quality_score;

ALTER TABLE job_boards DROP COLUMN additional_settings;
ALTER TABLE job_boards DROP COLUMN scraper_template;
ALTER TABLE job_boards DROP COLUMN field_mappings;
