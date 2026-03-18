
-- Add campaign tracking fields to communications table
ALTER TABLE communications ADD COLUMN campaign_id INTEGER;
ALTER TABLE communications ADD COLUMN opened_at TIMESTAMP;
ALTER TABLE communications ADD COLUMN clicked_at TIMESTAMP;
ALTER TABLE communications ADD COLUMN bounced_at TIMESTAMP;
ALTER TABLE communications ADD COLUMN unsubscribed_at TIMESTAMP;
ALTER TABLE communications ADD COLUMN delivered_at TIMESTAMP;
ALTER TABLE communications ADD COLUMN failed_at TIMESTAMP;
ALTER TABLE communications ADD COLUMN failure_reason TEXT;

-- Create campaigns table for organizing email/SMS campaigns
CREATE TABLE campaigns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  campaign_type TEXT NOT NULL,
  status TEXT DEFAULT 'draft',
  channel TEXT NOT NULL,
  subject_line TEXT,
  from_name TEXT,
  from_email TEXT,
  reply_to TEXT,
  template_id INTEGER,
  list_type TEXT,
  list_filter_config TEXT,
  scheduled_at TIMESTAMP,
  sent_at TIMESTAMP,
  completed_at TIMESTAMP,
  total_recipients INTEGER DEFAULT 0,
  total_sent INTEGER DEFAULT 0,
  total_delivered INTEGER DEFAULT 0,
  total_opened INTEGER DEFAULT 0,
  total_clicked INTEGER DEFAULT 0,
  total_bounced INTEGER DEFAULT 0,
  total_unsubscribed INTEGER DEFAULT 0,
  total_failed INTEGER DEFAULT 0,
  created_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create campaign_recipients table for detailed tracking
CREATE TABLE campaign_recipients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id INTEGER NOT NULL,
  recipient_type TEXT NOT NULL,
  recipient_id INTEGER NOT NULL,
  recipient_email TEXT,
  recipient_phone TEXT,
  recipient_name TEXT,
  status TEXT DEFAULT 'pending',
  sent_at TIMESTAMP,
  delivered_at TIMESTAMP,
  opened_at TIMESTAMP,
  clicked_at TIMESTAMP,
  bounced_at TIMESTAMP,
  bounce_reason TEXT,
  unsubscribed_at TIMESTAMP,
  failed_at TIMESTAMP,
  failure_reason TEXT,
  open_count INTEGER DEFAULT 0,
  click_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create email_links table for click tracking
CREATE TABLE email_links (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id INTEGER NOT NULL,
  original_url TEXT NOT NULL,
  tracking_token TEXT NOT NULL UNIQUE,
  total_clicks INTEGER DEFAULT 0,
  unique_clicks INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create email_link_clicks table for detailed click tracking
CREATE TABLE email_link_clicks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  link_id INTEGER NOT NULL,
  campaign_recipient_id INTEGER NOT NULL,
  clicked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create sms_templates table for SMS message templates
CREATE TABLE sms_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  template_key TEXT NOT NULL UNIQUE,
  description TEXT,
  category TEXT,
  message_content TEXT NOT NULL,
  variables TEXT,
  character_count INTEGER,
  sms_parts INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT 1,
  usage_count INTEGER DEFAULT 0,
  last_used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create campaign_ab_tests table for A/B testing
CREATE TABLE campaign_ab_tests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id INTEGER NOT NULL,
  test_name TEXT NOT NULL,
  variant_a_subject TEXT,
  variant_a_content TEXT,
  variant_b_subject TEXT,
  variant_b_content TEXT,
  split_percentage INTEGER DEFAULT 50,
  test_duration_hours INTEGER DEFAULT 24,
  winning_variant TEXT,
  winner_selected_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create lead_scoring_rules table for lead scoring
CREATE TABLE lead_scoring_rules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rule_name TEXT NOT NULL,
  description TEXT,
  trigger_type TEXT NOT NULL,
  trigger_condition TEXT,
  score_change INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT 1,
  priority INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create lead_scores table for tracking candidate scores
CREATE TABLE lead_scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  candidate_id INTEGER NOT NULL,
  total_score INTEGER DEFAULT 0,
  last_score_change INTEGER,
  last_score_reason TEXT,
  last_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_communications_campaign ON communications(campaign_id);
CREATE INDEX idx_communications_opened ON communications(opened_at);
CREATE INDEX idx_communications_clicked ON communications(clicked_at);
CREATE INDEX idx_campaign_recipients_campaign ON campaign_recipients(campaign_id);
CREATE INDEX idx_campaign_recipients_status ON campaign_recipients(status);
CREATE INDEX idx_email_links_campaign ON email_links(campaign_id);
CREATE INDEX idx_email_link_clicks_link ON email_link_clicks(link_id);
CREATE INDEX idx_lead_scores_candidate ON lead_scores(candidate_id);
