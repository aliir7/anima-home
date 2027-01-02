-- Proposed only. Review before applying to an isolated development database.
BEGIN;
CREATE TABLE customer_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  address jsonb NOT NULL
);
CREATE INDEX customer_addresses_owner_idx ON customer_addresses(user_id);
COMMIT;
