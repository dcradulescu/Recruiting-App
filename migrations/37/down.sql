
-- Remove indexes
DROP INDEX IF EXISTS idx_interview_evaluations_interview;
DROP INDEX IF EXISTS idx_interview_responses_interview;
DROP INDEX IF EXISTS idx_interview_questions_category;
DROP INDEX IF EXISTS idx_interview_questions_type;

-- Drop tables
DROP TABLE IF EXISTS interview_evaluations;
DROP TABLE IF EXISTS interview_responses;
DROP TABLE IF EXISTS interview_questions;
