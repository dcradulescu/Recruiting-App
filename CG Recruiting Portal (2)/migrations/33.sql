
ALTER TABLE shifts ADD COLUMN start_time DATETIME;
ALTER TABLE shifts ADD COLUMN end_time DATETIME;
ALTER TABLE shifts ADD COLUMN paid_hours_override REAL;
ALTER TABLE shifts ADD COLUMN billed_hours_override REAL;
ALTER TABLE shifts ADD COLUMN pay_rate_override REAL;
ALTER TABLE shifts ADD COLUMN bill_rate_override REAL;
ALTER TABLE shifts ADD COLUMN travel_miles REAL;
ALTER TABLE shifts ADD COLUMN errand_miles REAL;
ALTER TABLE shifts ADD COLUMN is_overtime BOOLEAN DEFAULT 0;
ALTER TABLE shifts ADD COLUMN is_weekend BOOLEAN DEFAULT 0;
ALTER TABLE shifts ADD COLUMN is_couple_care BOOLEAN DEFAULT 0;
ALTER TABLE shifts ADD COLUMN travel_time_minutes INTEGER;
ALTER TABLE shifts ADD COLUMN payroll_export_id TEXT;
ALTER TABLE shifts ADD COLUMN payroll_exported_at DATETIME;
ALTER TABLE shifts ADD COLUMN hourly_rate REAL;

ALTER TABLE caregivers ADD COLUMN employee_id TEXT;
ALTER TABLE caregivers ADD COLUMN hourly_rate REAL;

CREATE TABLE accounting_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  setting_type TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE caregiver_pay_rates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  shift_type TEXT,
  hourly_rate REAL NOT NULL,
  effective_date DATE NOT NULL,
  end_date DATE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE time_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shift_id INTEGER NOT NULL,
  caregiver_id INTEGER NOT NULL,
  clock_in_time DATETIME,
  clock_out_time DATETIME,
  clock_in_location TEXT,
  clock_out_location TEXT,
  mileage REAL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payroll_exports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  export_type TEXT NOT NULL,
  export_format TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_shifts INTEGER DEFAULT 0,
  total_hours REAL DEFAULT 0,
  total_pay REAL DEFAULT 0,
  status TEXT DEFAULT 'pending',
  file_url TEXT,
  exported_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_caregiver_pay_rates_caregiver ON caregiver_pay_rates(caregiver_id);
CREATE INDEX idx_time_entries_shift ON time_entries(shift_id);
CREATE INDEX idx_time_entries_caregiver ON time_entries(caregiver_id);
CREATE INDEX idx_payroll_exports_dates ON payroll_exports(start_date, end_date);

INSERT INTO accounting_settings (setting_key, setting_value, setting_type, description) VALUES
  ('regular_pay_rate', '15.00', 'decimal', 'Default regular hourly pay rate'),
  ('overtime_multiplier', '1.5', 'decimal', 'Overtime pay multiplier'),
  ('weekend_multiplier', '1.25', 'decimal', 'Weekend shift pay multiplier'),
  ('couple_care_multiplier', '1.15', 'decimal', 'Couple care pay multiplier'),
  ('travel_time_pay_rate', '12.00', 'decimal', 'Hourly rate for travel time'),
  ('mileage_rate', '0.655', 'decimal', 'Mileage reimbursement rate per mile'),
  ('time_rounding_minutes', '15', 'integer', 'Round time entries to nearest N minutes');
