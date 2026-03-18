
CREATE TABLE jobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  job_type TEXT,
  pay_rate_min TEXT,
  pay_rate_max TEXT,
  pay_period TEXT,
  benefits TEXT,
  location TEXT,
  requirements TEXT,
  status TEXT DEFAULT 'draft',
  posted_at TIMESTAMP,
  expires_at TIMESTAMP,
  auto_refresh_enabled BOOLEAN DEFAULT 0,
  refresh_frequency_days INTEGER DEFAULT 30,
  last_refreshed_at TIMESTAMP,
  image_urls TEXT,
  competitor_analysis TEXT,
  posting_urls TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE job_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job_id INTEGER NOT NULL,
  candidate_id INTEGER NOT NULL,
  candidate_type TEXT DEFAULT 'scraped_candidate',
  source TEXT,
  source_url TEXT,
  application_date TIMESTAMP,
  current_stage TEXT DEFAULT 'applied',
  status TEXT DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE candidate_funnel_stages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job_application_id INTEGER NOT NULL,
  stage_name TEXT NOT NULL,
  entered_at TIMESTAMP NOT NULL,
  exited_at TIMESTAMP,
  outcome TEXT,
  rejection_reason TEXT,
  notes TEXT,
  created_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_posted_at ON jobs(posted_at);
CREATE INDEX idx_job_applications_job_id ON job_applications(job_id);
CREATE INDEX idx_job_applications_candidate_id ON job_applications(candidate_id);
CREATE INDEX idx_job_applications_current_stage ON job_applications(current_stage);
CREATE INDEX idx_candidate_funnel_stages_job_application_id ON candidate_funnel_stages(job_application_id);
CREATE INDEX idx_candidate_funnel_stages_stage_name ON candidate_funnel_stages(stage_name);
