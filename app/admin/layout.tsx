import { requireAdmin } from "@/lib/auth/authGuard";
import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import ModeToggle from "@/components/shared/Header/ModeToggle";
import "./admin.css";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import AdminSearch from "@/components/shared/Admin/Search/AdminSearch";
import AdminBreadcrumb from "@/components/shared/Admin/AdminBreadcrumb";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: {
    template: "پنل مدیریت - %s",
    default: "پنل مدیریت",
  },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdmin();

  return (
    <SidebarProvider dir="rtl" className="admin-shell bg-background text-foreground" style={{ "--sidebar-width-icon": "4.25rem" } as CSSProperties}>
      <AppSidebar session={session} />

      <SidebarInset className="min-w-0 bg-background">
        {/* Header */}
        <header className="admin-toolbar bg-card border-border sticky top-0 z-20 flex min-h-16 flex-wrap items-center gap-2 border-b px-4 py-2 md:px-6">
          <SidebarTrigger className="size-11 rounded-xl" />
          <Separator orientation="vertical" className="h-4" />

          <div className="min-w-0 flex-1"><AdminBreadcrumb /></div>
          <AdminSearch />
          <ModeToggle className="text-muted-foreground" />
        </header>

        {/* Page Content */}
        <div className="admin-content mx-auto flex w-full max-w-[1600px] min-w-0 flex-1 flex-col gap-6 p-4 md:p-6 xl:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
