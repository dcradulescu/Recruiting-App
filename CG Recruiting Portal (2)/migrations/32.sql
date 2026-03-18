
-- Seed default scraper templates
INSERT INTO scraper_templates (name, platform_type, description, field_mappings, extraction_prompts, is_active) VALUES
(
  'Generic Job Board',
  'generic',
  'Standard template for most job boards with candidate listings',
  '{"firstName": "first_name", "lastName": "last_name", "email": "email", "phone": "phone_mobile", "city": "city", "state": "state", "zipCode": "zip_code", "certifications": "specializations", "yearsExperience": "years_experience"}',
  '{"profile": "Extract candidate information including name, email, phone, location, certifications (CNA, CPR, BLS, First Aid), years of experience, availability, and any special skills or qualifications.", "search": "Extract all candidate profile URLs from this search results page."}',
  1
),
(
  'Healthcare Staffing Platform',
  'healthcare',
  'Template for healthcare-specific job boards (CNA, nursing, caregiving)',
  '{"firstName": "first_name", "lastName": "last_name", "fullName": "full_name", "email": "email", "phoneMobile": "phone_mobile", "city": "city", "state": "state", "zipCode": "zip_code", "isCNA": "is_cna", "cnaLicense": "cna_license_number", "cnaState": "cna_state", "cprCertified": "cpr_certified", "blsCertified": "bls_certified", "firstAidCertified": "first_aid_certified", "tbTestCompleted": "tb_test_completed", "yearsExperience": "years_experience", "specializations": "specializations", "desiredHourlyRate": "desired_hourly_rate", "availableShifts": "available_shifts", "canLift25PlusLbs": "can_lift_25_plus_lbs"}',
  '{"profile": "Extract CNA/caregiver profile including: full name, contact info (email, phone), location (city, state, zip), certifications (CNA license #, state, CPR, BLS, First Aid, TB test), years of experience, pay expectations, shift availability (days, nights, weekends), physical capabilities (can lift 25+ lbs), and specializations (dementia, hospice, etc.).", "search": "Find all CNA/caregiver candidate profile URLs on this page."}',
  1
),
(
  'ATS Platform',
  'ats',
  'Template for Applicant Tracking System platforms (Workable, Greenhouse, Lever)',
  '{"firstName": "first_name", "lastName": "last_name", "email": "email", "phone": "phone_mobile", "location": "city", "resume": "resume_storage_url", "linkedIn": "profile_url", "appliedDate": "application_date", "status": "ats_status"}',
  '{"profile": "Extract applicant information from ATS including name, contact details, location, resume/CV link, LinkedIn profile, application date, and current application status.", "search": "Extract all applicant profile URLs from this list."}',
  1
);
