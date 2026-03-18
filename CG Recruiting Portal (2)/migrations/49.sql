
-- Create candidate status definitions table
CREATE TABLE candidate_statuses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  status_code TEXT NOT NULL UNIQUE,
  status_name TEXT NOT NULL,
  status_category TEXT NOT NULL,
  description TEXT,
  is_terminal BOOLEAN DEFAULT 0,
  display_order INTEGER DEFAULT 0,
  portal_access TEXT,
  default_workflow_id INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create status transition history table
CREATE TABLE candidate_status_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  candidate_id INTEGER NOT NULL,
  from_status TEXT,
  to_status TEXT NOT NULL,
  reason TEXT,
  changed_by TEXT,
  auto_workflow_triggered BOOLEAN DEFAULT 0,
  workflow_id INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert predefined statuses
INSERT INTO candidate_statuses (status_code, status_name, status_category, description, is_terminal, display_order, portal_access) VALUES
('CG-candidate', 'Candidate', 'pipeline', 'Scraped or imported candidate who has not yet applied', 0, 1, 'limited'),
('CG-applicant', 'Applicant', 'pipeline', 'Candidate who has submitted an application', 0, 2, 'applicant'),
('CG-interview1', 'Interview 1 Complete', 'pipeline', 'Completed first interview', 0, 3, 'applicant'),
('CG-interview2', 'Interview 2 Complete', 'pipeline', 'Completed second interview', 0, 4, 'applicant'),
('CG-orientation', 'In Orientation', 'pipeline', 'Attending orientation and onboarding', 0, 5, 'employee'),
('CG-new-hire', 'New Hire', 'active', 'Recently hired employee', 0, 6, 'employee'),
('CG-active', 'Active Employee', 'active', 'Fully onboarded active employee', 0, 7, 'employee'),
('CG-termination', 'Terminated', 'terminal', 'Employment terminated', 1, 90, 'none'),
('CG-interview1NoShow', 'Interview 1 No-Show', 'terminal', 'Candidate did not attend first interview', 1, 91, 'none'),
('CG-interview2NoShow', 'Interview 2 No-Show', 'terminal', 'Candidate did not attend second interview', 1, 92, 'none'),
('CG-TBNT', 'Thanks But No Thanks', 'terminal', 'Candidate rejected - not a fit', 1, 93, 'none'),
('CG-withdrew', 'Candidate Withdrew', 'terminal', 'Candidate withdrew from process', 1, 94, 'none'),
('CG-duplicate', 'Duplicate Record', 'terminal', 'Duplicate candidate record', 1, 95, 'none');

CREATE INDEX idx_candidate_status_history_candidate ON candidate_status_history(candidate_id);
CREATE INDEX idx_candidate_status_history_created ON candidate_status_history(created_at);
