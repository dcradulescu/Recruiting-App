
CREATE TABLE shifts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL,
  caregiver_id INTEGER,
  shift_type TEXT,
  status TEXT DEFAULT 'scheduled',
  scheduled_start_datetime DATETIME NOT NULL,
  scheduled_end_datetime DATETIME NOT NULL,
  actual_start_datetime DATETIME,
  actual_end_datetime DATETIME,
  scheduled_hours REAL,
  actual_hours REAL,
  pay_rate TEXT,
  bill_rate TEXT,
  location_address TEXT,
  special_instructions TEXT,
  notes TEXT,
  check_in_location TEXT,
  check_out_location TEXT,
  created_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_shifts_client_id ON shifts(client_id);
CREATE INDEX idx_shifts_caregiver_id ON shifts(caregiver_id);
CREATE INDEX idx_shifts_status ON shifts(status);
CREATE INDEX idx_shifts_start_datetime ON shifts(scheduled_start_datetime);
