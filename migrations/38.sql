
CREATE TABLE system_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  setting_category TEXT NOT NULL,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT,
  setting_type TEXT NOT NULL,
  display_name TEXT NOT NULL,
  description TEXT,
  options TEXT,
  is_editable BOOLEAN DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_system_settings_category ON system_settings(setting_category);
CREATE INDEX idx_system_settings_key ON system_settings(setting_key);

CREATE TABLE webhook_endpoints (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  event_type TEXT NOT NULL,
  is_active BOOLEAN DEFAULT 1,
  secret_key TEXT,
  retry_count INTEGER DEFAULT 3,
  timeout_seconds INTEGER DEFAULT 30,
  headers TEXT,
  last_triggered_at TIMESTAMP,
  last_status TEXT,
  error_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_webhook_endpoints_event_type ON webhook_endpoints(event_type);

CREATE TABLE automation_rules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  trigger_type TEXT NOT NULL,
  trigger_condition TEXT,
  action_type TEXT NOT NULL,
  action_config TEXT,
  is_active BOOLEAN DEFAULT 1,
  priority INTEGER DEFAULT 0,
  execution_count INTEGER DEFAULT 0,
  last_executed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_automation_rules_trigger ON automation_rules(trigger_type);

CREATE TABLE recruiter_activity_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  recruiter_id INTEGER NOT NULL,
  recruiter_name TEXT,
  action_type TEXT NOT NULL,
  entity_type TEXT,
  entity_id INTEGER,
  description TEXT,
  metadata TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_recruiter_activity_log_recruiter ON recruiter_activity_log(recruiter_id);
CREATE INDEX idx_recruiter_activity_log_date ON recruiter_activity_log(created_at);

INSERT INTO system_settings (setting_category, setting_key, setting_value, setting_type, display_name, description) VALUES
('company', 'company_name', 'Visiting Angels', 'text', 'Company Name', 'Business name displayed throughout the system'),
('company', 'company_phone', '864-244-6300', 'text', 'Company Phone', 'Main contact phone number'),
('company', 'company_email', 'daniel@scvisitingangels.com', 'email', 'Company Email', 'Main contact email address'),
('company', 'company_address', '236 Adley Way, Greenville, SC 29607', 'text', 'Company Address', 'Physical business address'),
('company', 'company_website', 'https://www.scvisitingangels.com', 'text', 'Company Website', 'Main company website URL'),
('recruiting', 'auto_scrape_enabled', '1', 'boolean', 'Enable Auto Scraping', 'Automatically scrape job boards on schedule'),
('recruiting', 'scrape_frequency', 'daily', 'select', 'Scrape Frequency', 'How often to automatically scrape job boards'),
('recruiting', 'quality_threshold', '50', 'number', 'Quality Score Threshold', 'Minimum quality score for auto-import (0-100)'),
('recruiting', 'duplicate_merge_threshold', '0.85', 'number', 'Duplicate Match Threshold', 'Similarity threshold for duplicate detection (0-1)'),
('communications', 'sms_enabled', '1', 'boolean', 'Enable SMS', 'Allow sending SMS messages to candidates'),
('communications', 'email_enabled', '1', 'boolean', 'Enable Email', 'Allow sending email messages to candidates'),
('communications', 'auto_reminders_enabled', '1', 'boolean', 'Auto Interview Reminders', 'Send automated interview reminder messages'),
('communications', 'drip_campaign_enabled', '1', 'boolean', 'Enable Drip Campaigns', 'Automatically send nurture email sequences'),
('interviews', 'allow_candidate_reschedule', '1', 'boolean', 'Allow Rescheduling', 'Let candidates request interview reschedules'),
('interviews', 'require_interview_evaluation', '1', 'boolean', 'Require Evaluation', 'Force completion of evaluation form after interview'),
('interviews', 'default_interview_duration', '30', 'number', 'Default Duration (minutes)', 'Default interview length in minutes');
