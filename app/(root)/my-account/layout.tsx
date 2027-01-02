import { db } from "@/db";
import { unreadCount } from "@/lib/services/support";
import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import SidebarMenu from "@/components/shared/Account/SidebarMenu";
import { getCurrentSession } from "@/lib/auth/authGuard";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function MyAccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();
  if (!session?.user) {
    redirect("/");
  }

  const unread = await unreadCount(db, session.user.id);
  return (
    <div className="mx-auto grid w-full max-w-6xl min-w-0 items-start gap-6 px-1 pt-6 pb-4 md:pt-10 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-8 lg:px-2">
      <aside className="min-w-0 lg:sticky lg:top-6">
        {unread > 0 && (
          <Link href="/my-account/notifications" className="bg-secondary text-secondary-foreground mb-2 flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold">
            {unread.toLocaleString("fa-IR")} اعلان خوانده‌نشده
          </Link>
        )}
        <SidebarMenu user={session.user} />
      </aside>

      <div className="min-w-0 space-y-6">{children}</div>
    </div>
  );
}

export default MyAccountLayout;
