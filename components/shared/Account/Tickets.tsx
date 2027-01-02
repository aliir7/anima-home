import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { db } from "@/db";
import { getCurrentSession, requireAdmin } from "@/lib/auth/authGuard";
import { pageNumber, ticketInbox, ticketLabels } from "@/lib/services/support";
import PaginationControls from "../Pagination/PaginationControls";
import TicketForm from "./TicketForm";

export type TicketPageProps = {
  searchParams: Promise<{ ticket?: string; page?: string }>;
};

function date(value: Date) {
  return value.toLocaleString("fa-IR", {
    timeZone: "Asia/Tehran",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function Tickets({
  staff = false,
  searchParams,
}: TicketPageProps & { staff?: boolean }) {
  const session = staff ? await requireAdmin() : await getCurrentSession();
  if (!session?.user.id) redirect("/sign-in");
  const query = await searchParams;
  const page = pageNumber(query.page);
  const base = staff ? "/admin/tickets" : "/my-account/tickets";
  const data = await ticketInbox(
    db,
    session.user.id,
    staff,
    page,
    query.ticket,
  );
  if (!data) notFound();
  if (data.type === "thread") {
    return (
      <section className="mx-auto w-full min-w-0 max-w-3xl space-y-5">
        <Link
          href={base}
          className="inline-flex min-h-11 items-center underline"
        >
          بازگشت به تیکت‌ها
        </Link>
        <h1 className="text-xl font-bold [overflow-wrap:anywhere]">
          {data.ticket.subject}
        </h1>
        <p className="text-muted-foreground text-sm">
          {ticketLabels[data.ticket.status]}
        </p>
        <ol className="space-y-3">
          {data.messages.map((m) => (
            <li
              key={m.id}
              className={`rounded-2xl border p-4 ${m.staff ? "bg-secondary text-secondary-foreground ms-4" : "bg-card text-card-foreground me-4"}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <strong>{m.staff ? "پشتیبانی آنیما" : "مشتری"}</strong>
                <time dateTime={m.createdAt.toISOString()}>
                  {date(m.createdAt)}
                </time>
              </div>
              <p
                dir="auto"
                className="mt-3 whitespace-pre-wrap text-sm leading-7 [overflow-wrap:anywhere]"
              >
                {m.body}
              </p>
            </li>
          ))}
        </ol>
        {data.ticket.status !== "closed" && (
          <TicketForm id={data.ticket.id} key={data.ticket.id} />
        )}
      </section>
    );
  }
  return (
    <section className="w-full min-w-0 space-y-5">
      <h1 className="text-2xl font-bold">
        {staff ? "تیکت‌های مشتریان" : "تیکت‌های من"}
      </h1>
      {!staff && (
        <details
          open={!data.rows.length}
          className="bg-card rounded-2xl border px-5 pb-3"
        >
          <summary className="cursor-pointer py-4 font-semibold">
            تیکت جدید
          </summary>
          <TicketForm />
        </details>
      )}
      {!data.rows.length && (
        <p className="text-muted-foreground">تیکتی برای نمایش وجود ندارد.</p>
      )}
      <ul className="space-y-3">
        {data.rows.map((ticket) => (
          <li key={ticket.id}>
            <Link
              className="bg-card hover:border-ring flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4"
              href={base + "?ticket=" + ticket.id}
            >
              <div className="min-w-0">
                <h2 className="font-semibold [overflow-wrap:anywhere]">
                  {ticket.subject}
                </h2>
                <p className="text-muted-foreground mt-2 text-xs [overflow-wrap:anywhere]">
                  {staff && (ticket.name || "مشتری") + " · "}
                  {date(ticket.updatedAt)}
                </p>
              </div>
              <span className="bg-secondary text-secondary-foreground rounded-full px-3 py-1 text-sm">
                {ticketLabels[ticket.status]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <PaginationControls
        currentPage={page}
        totalPages={data.pages}
        basePath={base}
      />
    </section>
  );
}
