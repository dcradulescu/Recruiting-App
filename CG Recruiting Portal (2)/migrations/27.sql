
-- Add source tracking index for better query performance
CREATE INDEX IF NOT EXISTS idx_candidates_source_platform ON candidates(source_platform);
CREATE INDEX IF NOT EXISTS idx_job_applications_source ON job_applications(source);

-- Add source quality metrics view helper
CREATE INDEX IF NOT EXISTS idx_job_applications_status_source ON job_applications(status, source);
CREATE INDEX IF NOT EXISTS idx_funnel_stages_outcome ON candidate_funnel_stages(outcome);
