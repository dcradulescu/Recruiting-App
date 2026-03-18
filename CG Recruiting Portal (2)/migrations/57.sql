-- Add pipeline stage tracking to applicants table
ALTER TABLE applicants ADD COLUMN pipeline_stage TEXT;
ALTER TABLE applicants ADD COLUMN contacted_at DATETIME;
ALTER TABLE applicants ADD COLUMN application_completed_at DATETIME;
ALTER TABLE applicants ADD COLUMN interview1_scheduled_at DATETIME;
ALTER TABLE applicants ADD COLUMN interview1_completed_at DATETIME;
ALTER TABLE applicants ADD COLUMN background_check_started_at DATETIME;
ALTER TABLE applicants ADD COLUMN background_check_completed_at DATETIME;
ALTER TABLE applicants ADD COLUMN interview2_scheduled_at DATETIME;
ALTER TABLE applicants ADD COLUMN interview2_completed_at DATETIME;
ALTER TABLE applicants ADD COLUMN hired_at DATETIME;
ALTER TABLE applicants ADD COLUMN rejected_at DATETIME;
ALTER TABLE applicants ADD COLUMN rejection_reason TEXT;

-- Add pipeline stage tracking to candidates table
ALTER TABLE candidates ADD COLUMN pipeline_stage TEXT;
ALTER TABLE candidates ADD COLUMN contacted_at DATETIME;
ALTER TABLE candidates ADD COLUMN application_completed_at DATETIME;
ALTER TABLE candidates ADD COLUMN interview1_scheduled_at DATETIME;
ALTER TABLE candidates ADD COLUMN interview1_completed_at DATETIME;
ALTER TABLE candidates ADD COLUMN background_check_started_at DATETIME;
ALTER TABLE candidates ADD COLUMN background_check_completed_at DATETIME;
ALTER TABLE candidates ADD COLUMN interview2_scheduled_at DATETIME;
ALTER TABLE candidates ADD COLUMN interview2_completed_at DATETIME;
ALTER TABLE candidates ADD COLUMN hired_at DATETIME;
ALTER TABLE candidates ADD COLUMN rejected_at DATETIME;
ALTER TABLE candidates ADD COLUMN rejection_reason TEXT;

-- Create rejection reasons library table
CREATE TABLE rejection_reasons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reason_code TEXT NOT NULL,
  reason_title TEXT NOT NULL,
  reason_description TEXT,
  email_template TEXT,
  is_active BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create pipeline_stage_history table for tracking movement through pipeline
CREATE TABLE pipeline_stage_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  candidate_id INTEGER,
  applicant_id INTEGER,
  from_stage TEXT,
  to_stage TEXT,
  changed_by TEXT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Seed rejection reasons library
INSERT INTO rejection_reasons (reason_code, reason_title, reason_description, email_template) VALUES
('qualifications', 'Qualifications Not Met', 'Candidate does not meet minimum qualifications for the position', 'Thank you for your interest in joining our team. After careful review, we have determined that your qualifications do not align with the current requirements for this position. We encourage you to apply for future opportunities that match your experience.'),
('experience', 'Insufficient Experience', 'Candidate lacks required caregiving experience', 'Thank you for applying. At this time, we are seeking candidates with more direct caregiving experience. We appreciate your interest and encourage you to gain additional experience and reapply in the future.'),
('certifications', 'Missing Required Certifications', 'Candidate does not have necessary certifications (CNA, CPR, etc.)', 'Thank you for your application. This position requires specific certifications that are not currently reflected in your application. Once you obtain the required certifications, we would be happy to reconsider your candidacy.'),
('availability', 'Schedule/Availability Mismatch', 'Candidate availability does not match client needs', 'Thank you for your interest in our organization. Unfortunately, your availability does not align with our current scheduling needs. We will keep your application on file for future opportunities.'),
('background_check', 'Background Check Issues', 'Issues identified during background screening', 'Thank you for your time in our hiring process. After completing our background screening process, we are unable to move forward with your application at this time.'),
('interview_performance', 'Interview Assessment', 'Candidate did not meet interview standards', 'Thank you for taking the time to interview with us. After careful consideration, we have decided to move forward with other candidates whose experience more closely aligns with our current needs.'),
('position_filled', 'Position Filled', 'Position has been filled by another candidate', 'Thank you for your interest in our caregiver position. We appreciate the time you invested in the application process. The position has been filled, but we encourage you to apply for future openings.'),
('withdrew', 'Candidate Withdrew', 'Candidate voluntarily withdrew from consideration', NULL),
('no_response', 'No Response from Candidate', 'Candidate did not respond to contact attempts', 'We attempted to contact you regarding your application but have not received a response. We will consider your application withdrawn. Please feel free to reapply if you are still interested.');
