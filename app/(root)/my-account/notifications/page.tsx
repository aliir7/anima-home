import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { getCurrentSession } from "@/lib/auth/authGuard";
import { notificationInbox, pageNumber } from "@/lib/services/support";
import { markReadAction } from "@/lib/actions/support.actions";
import { Button } from "@/components/ui/button";
import PaginationControls from "@/components/shared/Pagination/PaginationControls";

export const metadata = { title: "اعلان‌های من" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const session = await getCurrentSession();
  if (!session?.user.id) redirect("/sign-in");
  const page = pageNumber((await searchParams).page);
  const { rows, pages } = await notificationInbox(db, session.user.id, page);
  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-bold">اعلان‌های من</h1>
      {!rows.length && (
        <p className="text-muted-foreground">اعلانی برای نمایش وجود ندارد.</p>
      )}
      <ul className="space-y-3">
        {rows.map((row) => (
          <li
            key={row.id}
            className="bg-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4"
          >
            <div className="min-w-0">
              <Link
                href={row.href}
                className="font-semibold underline underline-offset-4 [overflow-wrap:anywhere]"
              >
                {row.title}
              </Link>
              <p className="text-muted-foreground mt-2 text-xs">
                {row.readAt ? "خوانده شده" : "جدید"} ·{" "}
                {row.createdAt.toLocaleString("fa-IR", {
                  timeZone: "Asia/Tehran",
                })}
              </p>
            </div>
            {!row.readAt && (
              <form action={markReadAction}>
                <input type="hidden" name="id" value={row.id} />
                <Button className="min-h-11" variant="outline">
                  علامت‌گذاری به‌عنوان خوانده‌شده
                </Button>
              </form>
            )}
          </li>
        ))}
      </ul>
      <PaginationControls
        currentPage={page}
        totalPages={pages}
        basePath="/my-account/notifications"
      />
    </section>
  );
}
