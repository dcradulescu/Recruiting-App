
CREATE TABLE documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  application_id INTEGER,
  caregiver_id INTEGER,
  client_id INTEGER,
  document_type TEXT NOT NULL,
  document_name TEXT,
  file_url TEXT,
  file_size INTEGER,
  status TEXT,
  uploaded_by TEXT,
  description TEXT,
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_documents_application_id ON documents(application_id);
