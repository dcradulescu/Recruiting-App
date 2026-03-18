
CREATE TABLE training_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  training_module TEXT NOT NULL,
  training_category TEXT,
  status TEXT DEFAULT 'not_started',
  assigned_date DATE,
  started_date DATE,
  completion_date DATE,
  due_date DATE,
  score REAL,
  certificate_url TEXT,
  expiration_date DATE,
  instructor_name TEXT,
  hours_completed REAL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_training_records_caregiver_id ON training_records(caregiver_id);
CREATE INDEX idx_training_records_status ON training_records(status);
