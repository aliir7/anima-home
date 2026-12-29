-- Existing database only. Run once before starting the new application.
BEGIN;
SET LOCAL lock_timeout = '5s';

-- Resolve FK names from the installed schema, including older Drizzle names.
DO $$
DECLARE
  target record;
  fk_name text;
BEGIN
  FOR target IN SELECT * FROM (VALUES
    ('projects'::regclass, 'category_id', 'categories'::regclass),
    ('order_items'::regclass, 'product_id', 'products'::regclass)
  ) AS links(child, col, parent)
  LOOP
    SELECT c.conname INTO STRICT fk_name
    FROM pg_constraint c
    JOIN pg_attribute a ON a.attrelid = c.conrelid AND c.conkey = ARRAY[a.attnum]
    JOIN pg_attribute b ON b.attrelid = c.confrelid AND c.confkey = ARRAY[b.attnum]
    WHERE c.contype = 'f' AND c.conrelid = target.child
      AND c.confrelid = target.parent AND a.attname = target.col AND b.attname = 'id';
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', target.child, fk_name);
    EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES %s(id) ON DELETE RESTRICT',
      target.child, fk_name, target.col, target.parent);
  END LOOP;
END $$;

ALTER TABLE projects
  ADD COLUMN deleted_at timestamptz,
  ADD COLUMN deletion_status text NOT NULL DEFAULT 'active',
  ADD CONSTRAINT projects_deletion_state CHECK (
    (deletion_status = 'active' AND deleted_at IS NULL) OR
    (deletion_status IN ('trashed','deleting','failed') AND deleted_at IS NOT NULL)
  );
ALTER TABLE products
  ADD COLUMN deleted_at timestamptz,
  ADD COLUMN deletion_status text NOT NULL DEFAULT 'active',
  ADD CONSTRAINT products_deletion_state CHECK (
    (deletion_status = 'active' AND deleted_at IS NULL) OR
    (deletion_status IN ('trashed','deleting','failed') AND deleted_at IS NOT NULL)
  );
COMMIT;
