import { and, count, desc, eq, gt, isNotNull, ne, sql } from "drizzle-orm";
import { z } from "zod";
import type { db } from "@/db";
import { accounts, orders, sessions, users } from "@/db/schema";

export const fullName = z
  .string()
  .trim()
  .max(100)
  .regex(/^[\p{L}\p{M}‌'’-]+(?: +[\p{L}\p{M}‌'’-]+)+$/u)
  .transform((value) => value.replace(/ +/g, " "))
  .refine((value) => value.split(" ").every((part) => /\p{L}/u.test(part)));

export async function customerOverview(database: typeof db, userId: string) {
  const [summary] = await database
    .select({
      total: count(),
      pending:
        sql<number>`count(*) filter (where ${orders.isPaid} and ${orders.isDelivered} is not true)`.mapWith(
          Number,
        ),
      delivered:
        sql<number>`count(*) filter (where ${orders.isDelivered})`.mapWith(
          Number,
        ),
    })
    .from(orders)
    .where(eq(orders.userId, userId));
  return summary;
}

export async function customerAccess(database: typeof db, userId: string) {
  const [credential] = await database
    .select({ id: accounts.id })
    .from(accounts)
    .where(
      and(
        eq(accounts.userId, userId),
        eq(accounts.providerId, "credential"),
        isNotNull(accounts.password),
      ),
    )
    .limit(1);
  const devices = await database
    .select({
      id: sessions.id,
      createdAt: sessions.createdAt,
      agent: sessions.userAgent,
    })
    .from(sessions)
    .where(and(eq(sessions.userId, userId), gt(sessions.expiresAt, new Date())))
    .orderBy(desc(sessions.createdAt));
  return { hasPassword: Boolean(credential), devices };
}

export async function revokeDevice(
  database: typeof db,
  userId: string,
  currentId: string,
  target: string,
) {
  if (!target || target.length > 128) return false;
  const deleted = await database
    .delete(sessions)
    .where(
      and(
        eq(sessions.userId, userId),
        ne(sessions.id, currentId),
        eq(sessions.id, target),
      ),
    )
    .returning({ id: sessions.id });
  return deleted.length === 1;
}

export async function saveCustomerName(
  database: typeof db,
  userId: string,
  input: unknown,
) {
  const parsed = fullName.safeParse(input);
  if (!parsed.success) return false;
  const updated = await database
    .update(users)
    .set({ name: parsed.data, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning({ id: users.id });
  return updated.length === 1;
}
