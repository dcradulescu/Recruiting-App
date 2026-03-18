
-- Add interview questions and scoring tables
CREATE TABLE interview_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_text TEXT NOT NULL,
  question_category TEXT NOT NULL,
  interview_type TEXT NOT NULL,
  expected_answer_type TEXT DEFAULT 'text',
  scoring_criteria TEXT,
  weight INTEGER DEFAULT 1,
  is_required BOOLEAN DEFAULT 0,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE interview_responses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  interview_id INTEGER NOT NULL,
  question_id INTEGER NOT NULL,
  response_text TEXT,
  score INTEGER,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE interview_evaluations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  interview_id INTEGER NOT NULL,
  overall_score INTEGER,
  communication_score INTEGER,
  experience_score INTEGER,
  culture_fit_score INTEGER,
  professionalism_score INTEGER,
  recommendation TEXT,
  strengths TEXT,
  concerns TEXT,
  next_steps TEXT,
  evaluated_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_interview_questions_type ON interview_questions(interview_type);
CREATE INDEX idx_interview_questions_category ON interview_questions(question_category);
CREATE INDEX idx_interview_responses_interview ON interview_responses(interview_id);
CREATE INDEX idx_interview_evaluations_interview ON interview_evaluations(interview_id);

-- Insert default phone interview questions
INSERT INTO interview_questions (question_text, question_category, interview_type, weight, is_required, display_order) VALUES
('Tell me about your experience as a caregiver. What types of clients have you worked with?', 'experience', 'phone', 3, 1, 1),
('Why are you interested in working with Visiting Angels?', 'motivation', 'phone', 2, 1, 2),
('Describe a challenging situation you faced with a client and how you handled it.', 'behavioral', 'phone', 3, 1, 3),
('What days and shifts are you available to work?', 'logistics', 'phone', 2, 1, 4),
('Do you have reliable transportation?', 'logistics', 'phone', 2, 1, 5),
('Are you comfortable with pets in the home?', 'preferences', 'phone', 1, 0, 6),
('Do you have any certifications? (CNA, CPR, First Aid)', 'qualifications', 'phone', 3, 1, 7),
('What is your desired hourly rate?', 'compensation', 'phone', 2, 1, 8),
('Are you comfortable with light housekeeping duties?', 'preferences', 'phone', 1, 0, 9),
('Tell me about your approach to working with clients who have dementia or Alzheimer''s.', 'skills', 'phone', 3, 0, 10);
