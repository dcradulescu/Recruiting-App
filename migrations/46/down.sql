
DROP INDEX idx_lead_scores_candidate;
DROP INDEX idx_email_link_clicks_link;
DROP INDEX idx_email_links_campaign;
DROP INDEX idx_campaign_recipients_status;
DROP INDEX idx_campaign_recipients_campaign;
DROP INDEX idx_communications_clicked;
DROP INDEX idx_communications_opened;
DROP INDEX idx_communications_campaign;

DROP TABLE lead_scores;
DROP TABLE lead_scoring_rules;
DROP TABLE campaign_ab_tests;
DROP TABLE sms_templates;
DROP TABLE email_link_clicks;
DROP TABLE email_links;
DROP TABLE campaign_recipients;
DROP TABLE campaigns;

ALTER TABLE communications DROP COLUMN failure_reason;
ALTER TABLE communications DROP COLUMN failed_at;
ALTER TABLE communications DROP COLUMN delivered_at;
ALTER TABLE communications DROP COLUMN unsubscribed_at;
ALTER TABLE communications DROP COLUMN bounced_at;
ALTER TABLE communications DROP COLUMN clicked_at;
ALTER TABLE communications DROP COLUMN opened_at;
ALTER TABLE communications DROP COLUMN campaign_id;
