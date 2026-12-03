"use client";

import * as React from "react";
import { X } from "lucide-react";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import type { Session } from "@/lib/auth";
import { AdminNavItems } from "./shared/Admin/AdminNavItems";
import { AdminSidebarHeader } from "./shared/Admin/AdminSidebarHeader";

type AppSidebarProps = {
  session: Session;
};

export function AppSidebar({
  session,
  ...props
}: React.ComponentProps<typeof Sidebar> & AppSidebarProps) {
  const user = session.user;
  const { isMobile, setOpenMobile } = useSidebar();
  return (
    <Sidebar collapsible="icon" {...props} side="right">
      <SidebarHeader className="admin-sidebar-header p-3">
        <div className="flex min-w-0 items-center gap-1">
          <AdminSidebarHeader />
          {isMobile && (
            <button type="button" aria-label="بستن منوی مدیریت" onClick={() => setOpenMobile(false)} className="text-hero-cream hover:bg-sidebar-accent focus-visible:ring-sidebar-ring flex size-11 shrink-0 items-center justify-center rounded-xl focus-visible:ring-2">
              <X aria-hidden="true" className="size-5" />
            </button>
          )}
        </div>
      </SidebarHeader>
      <SidebarContent className="admin-sidebar-content px-1">
        <AdminNavItems />
      </SidebarContent>
      <SidebarFooter className="admin-sidebar-footer border-t border-sidebar-border p-3 group-data-[collapsible=icon]:items-center">
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
