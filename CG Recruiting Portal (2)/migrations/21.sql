
ALTER TABLE interviews ADD COLUMN status TEXT DEFAULT 'scheduled';
ALTER TABLE interviews ADD COLUMN scheduled_at DATETIME;
