-- Remove pipeline tracking from applicants
ALTER TABLE applicants DROP COLUMN pipeline_stage;
ALTER TABLE applicants DROP COLUMN contacted_at;
ALTER TABLE applicants DROP COLUMN application_completed_at;
ALTER TABLE applicants DROP COLUMN interview1_scheduled_at;
ALTER TABLE applicants DROP COLUMN interview1_completed_at;
ALTER TABLE applicants DROP COLUMN background_check_started_at;
ALTER TABLE applicants DROP COLUMN background_check_completed_at;
ALTER TABLE applicants DROP COLUMN interview2_scheduled_at;
ALTER TABLE applicants DROP COLUMN interview2_completed_at;
ALTER TABLE applicants DROP COLUMN hired_at;
ALTER TABLE applicants DROP COLUMN rejected_at;
ALTER TABLE applicants DROP COLUMN rejection_reason;

-- Remove pipeline tracking from candidates
ALTER TABLE candidates DROP COLUMN pipeline_stage;
ALTER TABLE candidates DROP COLUMN contacted_at;
ALTER TABLE candidates DROP COLUMN application_completed_at;
ALTER TABLE candidates DROP COLUMN interview1_scheduled_at;
ALTER TABLE candidates DROP COLUMN interview1_completed_at;
ALTER TABLE candidates DROP COLUMN background_check_started_at;
ALTER TABLE candidates DROP COLUMN background_check_completed_at;
ALTER TABLE candidates DROP COLUMN interview2_scheduled_at;
ALTER TABLE candidates DROP COLUMN interview2_completed_at;
ALTER TABLE candidates DROP COLUMN hired_at;
ALTER TABLE candidates DROP COLUMN rejected_at;
ALTER TABLE candidates DROP COLUMN rejection_reason;

DROP TABLE pipeline_stage_history;
DROP TABLE rejection_reasons;
