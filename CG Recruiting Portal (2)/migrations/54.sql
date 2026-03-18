-- Add upload tokens table for post-interview document uploads
CREATE TABLE upload_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL UNIQUE,
  call_sid TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  is_used BOOLEAN DEFAULT 0,
  expires_at DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_upload_tokens_token ON upload_tokens(token);
CREATE INDEX idx_upload_tokens_call_sid ON upload_tokens(call_sid);