BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE projects
  ADD COLUMN cover_image text,
  ADD CONSTRAINT projects_cover_in_gallery CHECK (
    cover_image IS NULL OR
    (jsonb_typeof(images) = 'array' AND images @> jsonb_build_array(cover_image))
  );
COMMIT;
