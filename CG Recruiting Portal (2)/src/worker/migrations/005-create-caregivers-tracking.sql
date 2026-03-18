-- Migration: Create caregiver status tracking and events
-- Up Migration

CREATE TABLE caregiver_employment_status (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  status TEXT NOT NULL,
  status_date DATE NOT NULL,
  hire_date DATE,
  termination_date DATE,
  termination_reason TEXT,
  is_rehireable BOOLEAN,
  last_work_date DATE,
  notes TEXT,
  changed_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_employment_status_caregiver_id ON caregiver_employment_status(caregiver_id);
CREATE INDEX idx_employment_status_status ON caregiver_employment_status(status);
CREATE INDEX idx_employment_status_date ON caregiver_employment_status(status_date);

CREATE TABLE caregiver_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  note_category TEXT,
  note_text TEXT NOT NULL,
  is_visible_to_caregiver BOOLEAN DEFAULT 0,
  created_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notes_caregiver_id ON caregiver_notes(caregiver_id);
CREATE INDEX idx_notes_category ON caregiver_notes(note_category);
CREATE INDEX idx_notes_created_at ON caregiver_notes(created_at);

CREATE TABLE caregiver_documented_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  event_type TEXT NOT NULL,
  event_date DATE NOT NULL,
  shift_id INTEGER,
  client_id INTEGER,
  hours_affected REAL,
  description TEXT,
  disciplinary_action TEXT,
  created_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_documented_events_caregiver_id ON caregiver_documented_events(caregiver_id);
CREATE INDEX idx_documented_events_type ON caregiver_documented_events(event_type);
CREATE INDEX idx_documented_events_date ON caregiver_documented_events(event_date);

CREATE TABLE caregiver_work_offers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  client_id INTEGER,
  shift_id INTEGER,
  offer_date DATETIME NOT NULL,
  offer_status TEXT,
  response_date DATETIME,
  shift_start_datetime DATETIME,
  shift_end_datetime DATETIME,
  pay_rate TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_work_offers_caregiver_id ON caregiver_work_offers(caregiver_id);
CREATE INDEX idx_work_offers_client_id ON caregiver_work_offers(client_id);
CREATE INDEX idx_work_offers_status ON caregiver_work_offers(offer_status);
CREATE INDEX idx_work_offers_offer_date ON caregiver_work_offers(offer_date);
