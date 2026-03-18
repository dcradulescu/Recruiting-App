
-- Add tags support for candidates
CREATE TABLE candidate_tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  color TEXT DEFAULT '#3b82f6',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE candidate_tag_assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  candidate_id INTEGER NOT NULL,
  tag_id INTEGER NOT NULL,
  assigned_by TEXT,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add workflow error logging
CREATE TABLE workflow_errors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  workflow_execution_id INTEGER NOT NULL,
  workflow_id INTEGER NOT NULL,
  step_id INTEGER,
  error_type TEXT NOT NULL,
  error_message TEXT NOT NULL,
  error_details TEXT,
  admin_notified BOOLEAN DEFAULT 0,
  admin_notified_at TIMESTAMP,
  resolved BOOLEAN DEFAULT 0,
  resolved_at TIMESTAMP,
  resolved_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add workflow conditions table for advanced logic
CREATE TABLE workflow_conditions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  step_id INTEGER NOT NULL,
  condition_type TEXT NOT NULL,
  condition_operator TEXT NOT NULL,
  condition_value TEXT,
  condition_config TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add workflow branches for branching logic
CREATE TABLE workflow_branches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  step_id INTEGER NOT NULL,
  branch_name TEXT NOT NULL,
  branch_condition TEXT NOT NULL,
  next_step_id INTEGER,
  is_default BOOLEAN DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add email test sends tracking
CREATE TABLE email_test_sends (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  template_id INTEGER,
  template_type TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  subject_line TEXT,
  html_content TEXT,
  sent_by TEXT,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add bulk import tracking
CREATE TABLE bulk_imports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  import_type TEXT NOT NULL,
  filename TEXT NOT NULL,
  total_rows INTEGER DEFAULT 0,
  successful_rows INTEGER DEFAULT 0,
  failed_rows INTEGER DEFAULT 0,
  status TEXT DEFAULT 'processing',
  error_log TEXT,
  imported_by TEXT,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Extend workflow_steps to support advanced features
ALTER TABLE workflow_steps ADD COLUMN branch_type TEXT DEFAULT 'none';
ALTER TABLE workflow_steps ADD COLUMN parent_branch_id INTEGER;
ALTER TABLE workflow_steps ADD COLUMN error_handler_step_id INTEGER;

-- Extend workflow_executions to track more details
ALTER TABLE workflow_executions ADD COLUMN current_branch_id INTEGER;
ALTER TABLE workflow_executions ADD COLUMN retry_count INTEGER DEFAULT 0;
ALTER TABLE workflow_executions ADD COLUMN last_retry_at TIMESTAMP;

-- Extend communications table to track workflow context
ALTER TABLE communications ADD COLUMN workflow_execution_id INTEGER;
ALTER TABLE communications ADD COLUMN workflow_step_id INTEGER;

CREATE INDEX idx_candidate_tags_name ON candidate_tags(name);
CREATE INDEX idx_candidate_tag_assignments_candidate ON candidate_tag_assignments(candidate_id);
CREATE INDEX idx_candidate_tag_assignments_tag ON candidate_tag_assignments(tag_id);
CREATE INDEX idx_workflow_errors_workflow ON workflow_errors(workflow_id);
CREATE INDEX idx_workflow_errors_execution ON workflow_errors(workflow_execution_id);
CREATE INDEX idx_workflow_conditions_step ON workflow_conditions(step_id);
CREATE INDEX idx_workflow_branches_step ON workflow_branches(step_id);
CREATE INDEX idx_bulk_imports_type ON bulk_imports(import_type);
CREATE INDEX idx_bulk_imports_status ON bulk_imports(status);
