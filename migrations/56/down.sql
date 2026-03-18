-- Remove API configuration settings
DELETE FROM system_settings WHERE setting_category IN ('apis', 'webhooks', 'scraping', 'system')
  AND setting_key IN (
    'firecrawl_api_key', 'openai_api_key', 'heygen_api_key', 'elevenlabs_api_key',
    'twilio_account_sid', 'twilio_auth_token', 'twilio_phone_number', 'dropbox_access_token',
    'zapier_application_webhook', 'zapier_phone_interview_webhook', 'zapier_avatar_interview_webhook',
    'zapier_documents_webhook', 'zapier_transcript_webhook',
    'mycnajobs_email', 'mycnajobs_password', 'cron_api_key',
    'app_timezone', 'date_format', 'enable_debug_logging'
  );