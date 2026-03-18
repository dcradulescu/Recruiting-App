-- Add API configuration settings
INSERT INTO system_settings (setting_category, setting_key, setting_value, setting_type, display_name, description, is_editable)
VALUES
  -- API Keys
  ('apis', 'firecrawl_api_key', '', 'password', 'Firecrawl API Key', 'API key for Firecrawl web scraping service', 1),
  ('apis', 'openai_api_key', '', 'password', 'OpenAI API Key', 'API key for OpenAI GPT models', 1),
  ('apis', 'heygen_api_key', '', 'password', 'HeyGen API Key', 'API key for HeyGen avatar video service', 1),
  ('apis', 'elevenlabs_api_key', '', 'password', 'ElevenLabs API Key', 'API key for ElevenLabs text-to-speech', 1),
  ('apis', 'twilio_account_sid', '', 'password', 'Twilio Account SID', 'Twilio account identifier', 1),
  ('apis', 'twilio_auth_token', '', 'password', 'Twilio Auth Token', 'Twilio authentication token', 1),
  ('apis', 'twilio_phone_number', '', 'text', 'Twilio Phone Number', 'Your Twilio phone number (e.g., +18645551234)', 1),
  ('apis', 'dropbox_access_token', '', 'password', 'Dropbox Access Token', 'Dropbox API access token for file storage', 1),
  
  -- Webhook URLs
  ('webhooks', 'zapier_application_webhook', '', 'url', 'Zapier Application Webhook', 'Zapier webhook URL for new applications', 1),
  ('webhooks', 'zapier_phone_interview_webhook', '', 'url', 'Zapier Phone Interview Webhook', 'Zapier webhook URL for phone interviews', 1),
  ('webhooks', 'zapier_avatar_interview_webhook', '', 'url', 'Zapier Avatar Interview Webhook', 'Zapier webhook URL for avatar interviews', 1),
  ('webhooks', 'zapier_documents_webhook', '', 'url', 'Zapier Documents Webhook', 'Zapier webhook URL for document uploads', 1),
  ('webhooks', 'zapier_transcript_webhook', '', 'url', 'Zapier Transcript Webhook', 'Zapier webhook URL for interview transcripts', 1),
  
  -- MyCNAJobs Credentials
  ('scraping', 'mycnajobs_email', '', 'email', 'MyCNAJobs Email', 'Login email for MyCNAJobs account', 1),
  ('scraping', 'mycnajobs_password', '', 'password', 'MyCNAJobs Password', 'Login password for MyCNAJobs account', 1),
  ('scraping', 'cron_api_key', '', 'password', 'Cron API Key', 'Security key for automated scraping endpoints', 1),
  
  -- System Configuration
  ('system', 'app_timezone', 'America/New_York', 'select', 'Application Timezone', 'Timezone for scheduling and timestamps', 1),
  ('system', 'date_format', 'MM/DD/YYYY', 'select', 'Date Format', 'Date display format', 1),
  ('system', 'enable_debug_logging', '0', 'boolean', 'Enable Debug Logging', 'Enable detailed logging for troubleshooting', 1);