-- Remove recording and transcript fields from applications table
ALTER TABLE applications DROP COLUMN recording_url;
ALTER TABLE applications DROP COLUMN transcript_url;
ALTER TABLE applications DROP COLUMN dropbox_recording_url;
ALTER TABLE applications DROP COLUMN dropbox_transcript_url;
ALTER TABLE applications DROP COLUMN call_sid;
ALTER TABLE applications DROP COLUMN call_duration;