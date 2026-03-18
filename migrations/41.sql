
-- Add admin_roles table to track who has admin permissions
CREATE TABLE admin_roles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'recruiter',
  permissions TEXT,
  granted_by TEXT,
  granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_admin_roles_user_id ON admin_roles(user_id);
CREATE INDEX idx_admin_roles_role ON admin_roles(role);

-- Seed a default admin user (you'll need to update this with actual admin email)
INSERT INTO admin_roles (user_id, email, role, permissions, granted_by) VALUES
  ('system', 'admin@scvisitingangels.com', 'admin', '["manage_templates","manage_users","manage_settings","send_communications"]', 'system');
