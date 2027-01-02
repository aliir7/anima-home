import {
  index,
  pgTable,
  text,
  timestamp,
  uuid,
  boolean,
  check,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "./user";

const time = (column: string) =>
  timestamp(column, { withTimezone: true }).notNull().defaultNow();
const owner = () =>
  uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" });

export const tickets = pgTable(
  "support_tickets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: owner(),
    subject: text("subject").notNull(),
    status: text("status", { enum: ["open", "answered", "closed"] })
      .notNull()
      .default("open"),
    createdAt: time("created_at"),
    updatedAt: time("updated_at"),
  },
  (t) => [
    index("ticket_inbox_idx").on(t.userId, t.updatedAt),
    check("ticket_status", sql`${t.status} in ('open','answered','closed')`),
  ],
);

export const ticketMessages = pgTable(
  "ticket_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => tickets.id, { onDelete: "cascade" }),
    authorId: uuid("author_id").references(() => users.id, {
      onDelete: "set null",
    }),
    submissionId: uuid("submission_id").notNull(),
    staff: boolean("staff").notNull(),
    body: text("body").notNull(),
    createdAt: time("created_at"),
  },
  (t) => [
    index("ticket_thread_idx").on(t.ticketId, t.createdAt),
    uniqueIndex("ticket_submission_idx").on(t.authorId, t.submissionId),
  ],
);

export const notifications = pgTable(
  "customer_notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: owner(),
    title: text("title").notNull(),
    href: text("href").notNull(),
    createdAt: time("created_at"),
    readAt: timestamp("read_at", { withTimezone: true }),
  },
  (t) => [index("notification_inbox_idx").on(t.userId, t.createdAt)],
);
