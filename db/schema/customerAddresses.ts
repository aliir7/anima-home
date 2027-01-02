import { index, jsonb, pgTable, uuid } from "drizzle-orm/pg-core";
import { users } from "./user";

// Only additional addresses. The existing users.address remains the default.
export const customerAddresses = pgTable(
  "customer_addresses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    address: jsonb("address").notNull(),
  },
  (table) => [index("customer_addresses_owner_idx").on(table.userId)],
);
