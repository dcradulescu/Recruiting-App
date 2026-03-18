
ALTER TABLE job_boards ADD COLUMN post_job_url TEXT;
ALTER TABLE job_boards ADD COLUMN auto_post_enabled BOOLEAN DEFAULT 0;
ALTER TABLE job_boards ADD COLUMN post_frequency TEXT DEFAULT 'manual';
ALTER TABLE job_boards ADD COLUMN post_time TEXT DEFAULT '09:00';
ALTER TABLE job_boards ADD COLUMN last_posted_at TIMESTAMP;
ALTER TABLE job_boards ADD COLUMN next_post_at TIMESTAMP;
ALTER TABLE job_boards ADD COLUMN ai_optimize_posts BOOLEAN DEFAULT 1;
