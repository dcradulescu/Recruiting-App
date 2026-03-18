
CREATE TABLE health_check_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  check_type TEXT NOT NULL,
  endpoint TEXT,
  status TEXT NOT NULL,
  response_time_ms INTEGER,
  error_message TEXT,
  error_details TEXT,
  metadata TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_health_checks_type_status ON health_check_results(check_type, status);
CREATE INDEX idx_health_checks_created ON health_check_results(created_at);

CREATE TABLE health_alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  alert_type TEXT NOT NULL,
  severity TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  affected_endpoints TEXT,
  is_resolved BOOLEAN DEFAULT 0,
  resolved_at TIMESTAMP,
  email_sent BOOLEAN DEFAULT 0,
  email_sent_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_health_alerts_resolved ON health_alerts(is_resolved);
CREATE INDEX idx_health_alerts_created ON health_alerts(created_at);

CREATE TABLE health_monitoring_config (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO health_monitoring_config (setting_key, setting_value, description) VALUES
  ('check_interval_minutes', '5', 'How often to run health checks (in minutes)'),
  ('alert_email', '', 'Email address to send alerts to'),
  ('alert_threshold', '3', 'Number of consecutive failures before sending alert'),
  ('enabled', 'true', 'Whether health monitoring is enabled'),
  ('last_check_at', '', 'Timestamp of last health check run');
