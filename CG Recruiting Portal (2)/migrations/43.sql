
CREATE TABLE offer_letters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  application_id INTEGER,
  caregiver_id INTEGER,
  position TEXT NOT NULL,
  hourly_rate TEXT NOT NULL,
  hours_per_week TEXT,
  start_date DATE,
  benefits TEXT,
  conditions TEXT,
  status TEXT DEFAULT 'draft',
  sent_at DATETIME,
  accepted_at DATETIME,
  declined_at DATETIME,
  decline_reason TEXT,
  expires_at DATETIME,
  pdf_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_offer_letters_application ON offer_letters(application_id);
CREATE INDEX idx_offer_letters_status ON offer_letters(status);
