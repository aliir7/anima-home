import Link from "next/link";
import { desc, ne } from "drizzle-orm";
import { db } from "@/db";
import { projects, products } from "@/db/schema";
import { PAGE_SIZE } from "@/lib/constants";
import type { CatalogKind } from "@/lib/services/catalogTrash";
import AdminPageHeading from "./AdminPageHeading";
import TrashActions from "./TrashActions";

export default async function CatalogTrash({ kind, page }: { kind: CatalogKind; page?: string }) {
  const project = kind === "project";
  const table = project ? projects : products;
  const path = `/admin/${kind}s`;
  const current = page && /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1;
  const rows = await db.select({
    id: table.id, title: table.title, date: table.deletedAt, status: table.deletionStatus,
  }).from(table).where(ne(table.deletionStatus, "active"))
    .orderBy(desc(table.deletedAt), table.id)
    .offset((current - 1) * PAGE_SIZE).limit(PAGE_SIZE + 1);

  return (
    <div className="space-y-5">
      <AdminPageHeading title={project ? "سطل زباله پروژه‌ها" : "سطل زباله محصولات"}
        description="این موارد از سایت پنهان شده‌اند. حذف خودکار انجام نمی‌شود." />
      <Link href={path} className="inline-block underline">بازگشت به فهرست</Link>
      {!rows.length && <p>موردی در این صفحه نیست.</p>}
      <ul className="divide-y">
        {rows.slice(0, PAGE_SIZE).map((row) => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="min-w-0 break-words">
              <strong>{row.title}</strong>
              <p className="text-muted-foreground text-sm">{row.date?.toLocaleDateString("fa-IR")}</p>
              {row.status !== "trashed" && (
                <p className="text-destructive text-sm">
                  {row.status === "failed" ? "حذف فایل‌ها تأیید نشد" : "حذف در حال انجام یا متوقف شده"} · بازیابی ممکن نیست
                </p>
              )}
            </div>
            <TrashActions kind={kind} title={row.title} id={row.id} canRestore={row.status === "trashed"} />
          </li>
        ))}
      </ul>
      <nav className="flex gap-4">
        {current > 1 && <Link href={`${path}?trash=1&page=${current - 1}`}>صفحه قبل</Link>}
        {rows.length > PAGE_SIZE && <Link href={`${path}?trash=1&page=${current + 1}`}>صفحه بعد</Link>}
      </nav>
    </div>
  );
}
