
-- Add indexes that don't exist yet
CREATE INDEX IF NOT EXISTS idx_interviews_candidate_id ON interviews(applicant_id);
CREATE INDEX IF NOT EXISTS idx_communications_candidate_id ON communications(application_id);
CREATE INDEX IF NOT EXISTS idx_candidate_communications_candidate_id ON candidate_communications(candidate_id);
