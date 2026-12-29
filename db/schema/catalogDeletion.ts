import { sql } from "drizzle-orm";
import { check, text, timestamp } from "drizzle-orm/pg-core";

export const catalogDeletion = () => ({
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  deletionStatus: text("deletion_status", {
    enum: ["active", "trashed", "deleting", "failed"],
  }).notNull().default("active"),
});

export const deletionCheck = (name: string) =>
  check(name, sql`(deletion_status = 'active' AND deleted_at IS NULL) OR
    (deletion_status IN ('trashed','deleting','failed') AND deleted_at IS NOT NULL)`);
