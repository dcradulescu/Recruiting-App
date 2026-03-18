
CREATE TABLE caregiver_addresses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  address_type TEXT NOT NULL,
  address_1 TEXT,
  address_2 TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  is_current BOOLEAN DEFAULT 1,
  lived_here_12_months BOOLEAN,
  lived_in_ny BOOLEAN,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_caregiver_addresses_caregiver_id ON caregiver_addresses(caregiver_id);
CREATE INDEX idx_caregiver_addresses_is_current ON caregiver_addresses(is_current);

CREATE TABLE caregiver_emergency_contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  relationship TEXT,
  is_primary BOOLEAN DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_emergency_contacts_caregiver_id ON caregiver_emergency_contacts(caregiver_id);

CREATE TABLE caregiver_preferences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  caregiver_category TEXT,
  desired_hourly_pay TEXT,
  ideal_hours_per_week INTEGER,
  desired_start_date DATE,
  prefers_days BOOLEAN,
  prefers_nights BOOLEAN,
  available_weekends BOOLEAN,
  full_or_part_time TEXT,
  owns_vehicle BOOLEAN,
  has_drivers_license BOOLEAN,
  light_housekeeping_ok BOOLEAN,
  has_negative_tb_test BOOLEAN,
  accommodation_needed TEXT,
  do_not_work_with TEXT,
  preferred_zip_codes TEXT,
  max_distance_miles INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_preferences_caregiver_id ON caregiver_preferences(caregiver_id);

CREATE TABLE caregiver_education (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  education_level TEXT,
  school_name TEXT,
  graduation_year INTEGER,
  years_experience INTEGER,
  special_training TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_education_caregiver_id ON caregiver_education(caregiver_id);
