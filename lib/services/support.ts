import { and, asc, count, desc, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import type { db } from "@/db";
import { users, tickets, ticketMessages, notifications } from "@/db/schema";

const message = z.object({
  body: z.string().trim().min(1).max(4000),
  submissionId: z.uuid(),
});
const command = z.discriminatedUnion("action", [
  message.extend({
    action: z.literal("create"),
    subject: z.string().trim().min(3).max(120),
  }),
  message.extend({ action: z.literal("reply"), id: z.uuid() }),
  z.object({ action: z.literal("close"), id: z.uuid() }),
]);

export const ticketLabels = {
  open: "در انتظار پاسخ",
  answered: "پاسخ داده شد",
  closed: "بسته شده",
};
export const pageSize = 15;
export function pageNumber(value?: string) {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 && n <= 100000 ? n : 1;
}

export async function ticketInbox(
  database: typeof db,
  actor: string,
  staff: boolean,
  page: number,
  id?: string,
) {
  if (staff) {
    const [admin] = await database
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.id, actor), eq(users.role, "admin")));
    if (!admin) return;
  }
  const scope = staff ? undefined : eq(tickets.userId, actor);
  if (id !== undefined) {
    if (!z.uuid().safeParse(id).success) return;
    const [ticket] = await database
      .select()
      .from(tickets)
      .where(and(scope, eq(tickets.id, id)));
    if (!ticket) return;
    const messages = await database
      .select({
        id: ticketMessages.id,
        staff: ticketMessages.staff,
        body: ticketMessages.body,
        createdAt: ticketMessages.createdAt,
      })
      .from(ticketMessages)
      .where(eq(ticketMessages.ticketId, id))
      .orderBy(asc(ticketMessages.createdAt), asc(ticketMessages.id));
    return { type: "thread" as const, ticket, messages };
  }
  const [{ total }] = await database
    .select({ total: count() })
    .from(tickets)
    .where(scope);
  const rows = await database
    .select({
      id: tickets.id,
      subject: tickets.subject,
      status: tickets.status,
      updatedAt: tickets.updatedAt,
      name: users.name,
    })
    .from(tickets)
    .innerJoin(users, eq(users.id, tickets.userId))
    .where(scope)
    .orderBy(desc(tickets.updatedAt), desc(tickets.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);
  return { type: "list" as const, rows, pages: Math.ceil(total / pageSize) };
}

export async function writeTicket(
  database: typeof db,
  actor: string,
  input: unknown,
) {
  const parsed = command.safeParse(input);
  if (!parsed.success) return;
  const op = parsed.data;
  return database.transaction(async (tx) => {
    const [author] = await tx
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, actor))
      .for("share");
    if (!author) return;
    if (op.action !== "close") {
      const [sent] = await tx
        .select({ id: ticketMessages.ticketId })
        .from(ticketMessages)
        .where(
          and(
            eq(ticketMessages.authorId, actor),
            eq(ticketMessages.submissionId, op.submissionId),
          ),
        );
      if (sent) return sent.id;
    }
    if (op.action === "create") {
      const [created] = await tx
        .insert(tickets)
        .values({ userId: actor, subject: op.subject })
        .returning({ id: tickets.id });
      await tx
        .insert(ticketMessages)
        .values({
          ticketId: created.id,
          authorId: actor,
          body: op.body,
          staff: false,
          submissionId: op.submissionId,
        });
      return created.id;
    }
    const [ticket] = await tx
      .select()
      .from(tickets)
      .where(
        and(
          eq(tickets.id, op.id),
          author.role === "admin" ? undefined : eq(tickets.userId, actor),
        ),
      )
      .for("update");
    if (!ticket || ticket.status === "closed") return;
    const staff = author.role === "admin" && ticket.userId !== actor;
    if (op.action === "reply") {
      await tx
        .insert(ticketMessages)
        .values({
          ticketId: ticket.id,
          authorId: actor,
          staff,
          body: op.body,
          submissionId: op.submissionId,
        });
    }
    await tx
      .update(tickets)
      .set({
        status: op.action === "close" ? "closed" : staff ? "answered" : "open",
        updatedAt: new Date(),
      })
      .where(eq(tickets.id, ticket.id));
    if (staff)
      await tx
        .insert(notifications)
        .values({
          userId: ticket.userId,
          title:
            (op.action === "close"
              ? "پشتیبانی تیکت را بست — "
              : "پاسخ پشتیبانی — ") + ticket.subject,
          href: "/my-account/tickets?ticket=" + ticket.id,
        });
    return ticket.id;
  });
}

export async function unreadCount(database: typeof db, owner: string) {
  const [row] = await database
    .select({ total: count() })
    .from(notifications)
    .where(and(eq(notifications.userId, owner), isNull(notifications.readAt)));
  return row.total;
}

export async function notificationInbox(
  database: typeof db,
  owner: string,
  page: number,
) {
  const scope = eq(notifications.userId, owner);
  const [{ total }] = await database
    .select({ total: count() })
    .from(notifications)
    .where(scope);
  const rows = await database
    .select()
    .from(notifications)
    .where(scope)
    .orderBy(desc(notifications.createdAt), desc(notifications.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);
  return { rows, pages: Math.ceil(total / pageSize) };
}

export async function markRead(database: typeof db, owner: string, id: string) {
  if (!z.uuid().safeParse(id).success) return false;
  const changed = await database
    .update(notifications)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(notifications.id, id),
        eq(notifications.userId, owner),
        isNull(notifications.readAt),
      ),
    )
    .returning({ id: notifications.id });
  return changed.length === 1;
}
