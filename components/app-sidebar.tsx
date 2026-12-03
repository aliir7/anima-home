"use client";

import * as React from "react";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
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
  return (
    <Sidebar collapsible="icon" {...props} side="right">
      <SidebarHeader className="admin-sidebar-header p-3">
        <AdminSidebarHeader />
      </SidebarHeader>
      <SidebarContent className="admin-sidebar-content px-1">
        <AdminNavItems />
      </SidebarContent>
      <SidebarFooter className="admin-sidebar-footer border-t border-sidebar-border p-3">
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
