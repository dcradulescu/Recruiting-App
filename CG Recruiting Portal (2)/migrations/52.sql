-- Create table for phone interview requests
CREATE TABLE phone_interview_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  phone_number TEXT,
  call_sid TEXT,
  request_status TEXT,
  created_at DATETIME,
  updated_at DATETIME
);

CREATE INDEX idx_phone_interview_requests_phone ON phone_interview_requests(phone_number);
CREATE INDEX idx_phone_interview_requests_call_sid ON phone_interview_requests(call_sid);
CREATE INDEX idx_phone_interview_requests_status ON phone_interview_requests(request_status);