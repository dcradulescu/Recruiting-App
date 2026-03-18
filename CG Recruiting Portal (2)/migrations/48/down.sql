
DROP INDEX idx_bulk_imports_status;
DROP INDEX idx_bulk_imports_type;
DROP INDEX idx_workflow_branches_step;
DROP INDEX idx_workflow_conditions_step;
DROP INDEX idx_workflow_errors_execution;
DROP INDEX idx_workflow_errors_workflow;
DROP INDEX idx_candidate_tag_assignments_tag;
DROP INDEX idx_candidate_tag_assignments_candidate;
DROP INDEX idx_candidate_tags_name;

ALTER TABLE communications DROP COLUMN workflow_step_id;
ALTER TABLE communications DROP COLUMN workflow_execution_id;

ALTER TABLE workflow_executions DROP COLUMN last_retry_at;
ALTER TABLE workflow_executions DROP COLUMN retry_count;
ALTER TABLE workflow_executions DROP COLUMN current_branch_id;

ALTER TABLE workflow_steps DROP COLUMN error_handler_step_id;
ALTER TABLE workflow_steps DROP COLUMN parent_branch_id;
ALTER TABLE workflow_steps DROP COLUMN branch_type;

DROP TABLE bulk_imports;
DROP TABLE email_test_sends;
DROP TABLE workflow_branches;
DROP TABLE workflow_conditions;
DROP TABLE workflow_errors;
DROP TABLE candidate_tag_assignments;
DROP TABLE candidate_tags;
