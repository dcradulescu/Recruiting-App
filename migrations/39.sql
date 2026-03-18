
-- Workflow definitions table (replaces basic automation_rules concept)
CREATE TABLE workflow_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  workflow_type TEXT NOT NULL,
  is_active BOOLEAN DEFAULT 1,
  trigger_event TEXT NOT NULL,
  is_template BOOLEAN DEFAULT 0,
  category TEXT,
  execution_count INTEGER DEFAULT 0,
  last_executed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Individual workflow steps
CREATE TABLE workflow_steps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  workflow_id INTEGER NOT NULL,
  step_order INTEGER NOT NULL,
  step_type TEXT NOT NULL,
  step_name TEXT NOT NULL,
  action_type TEXT NOT NULL,
  action_config TEXT,
  condition_config TEXT,
  delay_config TEXT,
  is_active BOOLEAN DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_workflow_steps_workflow_id ON workflow_steps(workflow_id);

-- Workflow executions (track when workflows run)
CREATE TABLE workflow_executions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  workflow_id INTEGER NOT NULL,
  entity_type TEXT,
  entity_id INTEGER,
  status TEXT DEFAULT 'running',
  current_step_id INTEGER,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  error_message TEXT,
  execution_data TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_workflow_executions_workflow_id ON workflow_executions(workflow_id);
CREATE INDEX idx_workflow_executions_status ON workflow_executions(status);

-- Step execution logs
CREATE TABLE workflow_step_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  execution_id INTEGER NOT NULL,
  step_id INTEGER NOT NULL,
  status TEXT DEFAULT 'pending',
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  input_data TEXT,
  output_data TEXT,
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_workflow_step_logs_execution_id ON workflow_step_logs(execution_id);

-- Seed default workflow templates for drip campaigns
INSERT INTO workflow_templates (name, description, workflow_type, trigger_event, is_template, category) VALUES
  ('New Candidate Welcome Series', '4-email nurture sequence for new candidates', 'drip_campaign', 'candidate_created', 1, 'recruitment'),
  ('Interview Follow-up Sequence', 'Automated follow-up after interview scheduled', 'drip_campaign', 'interview_scheduled', 1, 'recruitment'),
  ('Application Status Updates', 'Keep candidates informed throughout hiring process', 'automation', 'application_status_change', 1, 'recruitment');

-- Insert steps for Welcome Series workflow
INSERT INTO workflow_steps (workflow_id, step_order, step_type, step_name, action_type, action_config, delay_config) VALUES
  (1, 1, 'send_email', 'Welcome Email', 'send_email', '{"template":"welcome_email","subject":"Join Our Caring Team at Visiting Angels"}', '{"delay_amount":0,"delay_unit":"minutes"}'),
  (1, 2, 'delay', 'Wait 3 Days', 'delay', '{}', '{"delay_amount":3,"delay_unit":"days"}'),
  (1, 3, 'send_email', 'Team Culture Email', 'send_email', '{"template":"team_culture","subject":"What It''s Really Like to Work at Visiting Angels"}', '{"delay_amount":0,"delay_unit":"minutes"}'),
  (1, 4, 'delay', 'Wait 4 Days', 'delay', '{}', '{"delay_amount":4,"delay_unit":"days"}'),
  (1, 5, 'send_email', 'Final Reminder', 'send_email', '{"template":"final_reminder","subject":"Ready to Take the Next Step? We''re Hiring Now"}', '{"delay_amount":0,"delay_unit":"minutes"}');

-- Insert steps for Interview Follow-up workflow  
INSERT INTO workflow_steps (workflow_id, step_order, step_type, step_name, action_type, action_config, delay_config) VALUES
  (2, 1, 'send_email', 'Interview Confirmation', 'send_email', '{"template":"interview_confirmation","subject":"Your Interview is Confirmed"}', '{"delay_amount":0,"delay_unit":"minutes"}'),
  (2, 2, 'delay', 'Wait Until 24hrs Before', 'delay', '{}', '{"delay_type":"until_datetime","delay_offset_hours":-24}'),
  (2, 3, 'send_reminder', '24hr Reminder', 'send_email', '{"template":"interview_reminder_24hr","subject":"Reminder: Your Interview Tomorrow"}', '{"delay_amount":0,"delay_unit":"minutes"}'),
  (2, 4, 'delay', 'Wait Until 1hr Before', 'delay', '{}', '{"delay_type":"until_datetime","delay_offset_hours":-1}'),
  (2, 5, 'send_sms', '1hr SMS Reminder', 'send_sms', '{"message":"Reminder: Your interview with Visiting Angels is in 1 hour!"}', '{"delay_amount":0,"delay_unit":"minutes"}');
