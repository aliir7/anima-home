-- Optional overrides. Existing content continues to use generated metadata.
BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE projects
  ADD COLUMN meta_title text,
  ADD COLUMN meta_description text;
COMMIT;
