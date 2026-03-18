-- Add recording and transcript fields to applications table
ALTER TABLE applications ADD COLUMN recording_url TEXT;
ALTER TABLE applications ADD COLUMN transcript_url TEXT;
ALTER TABLE applications ADD COLUMN dropbox_recording_url TEXT;
ALTER TABLE applications ADD COLUMN dropbox_transcript_url TEXT;
ALTER TABLE applications ADD COLUMN call_sid TEXT;
ALTER TABLE applications ADD COLUMN call_duration INTEGER;