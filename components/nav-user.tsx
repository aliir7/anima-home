"use client";

import { contactEmail } from "@/lib/auth/contact";
import { ChevronUp, House, LogOut, UserRound } from "lucide-react";
import { useRef } from "react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import { userSignOut } from "@/lib/actions/auth.actions";
import { getStorageUrl } from "@/lib/utils/urlUtils";
import type { UserSchema } from "@/types";

type NavUserProps = {
  user: Pick<UserSchema, "name" | "email" | "image">;
};

function UserAvatar({ user, className }: NavUserProps & { className: string }) {
  return (
    <Avatar className={className}>
      <AvatarImage src={getStorageUrl(user.image)} alt="" className="object-cover" />
      <AvatarFallback className="bg-hero-cta text-hero-olive rounded-xl font-semibold">
        {user.name?.trim().charAt(0).toUpperCase() || <UserRound aria-hidden="true" className="size-5" />}
      </AvatarFallback>
    </Avatar>
  );
}

const menuItemClass = "min-h-11 cursor-pointer gap-3 rounded-xl px-3 py-2 text-sm focus:bg-accent focus:text-accent-foreground";

export function NavUser({ user }: NavUserProps) {
  const { isMobile, setOpenMobile } = useSidebar();
  const signOutForm = useRef<HTMLFormElement>(null);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        {/* Keep the existing server action form mounted when the dropdown closes. */}
        <form ref={signOutForm} action={userSignOut} hidden />
        <DropdownMenu dir="rtl" modal={!isMobile}>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              type="button"
              size="lg"
              aria-label={`منوی حساب مدیریت: ${user.name || "مدیر سایت"}`}
              tooltip={{ children: "حساب مدیریت", side: "left", sideOffset: 12 }}
              className="admin-account-trigger min-h-14 gap-3 rounded-2xl border border-sidebar-border bg-sidebar-accent px-2.5 text-start text-sidebar-foreground hover:bg-sidebar-accent data-[state=open]:border-hero-gold/60 data-[state=open]:bg-sidebar-accent group-data-[collapsible=icon]:size-11! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
            >
              <UserAvatar user={user} className="size-9 rounded-xl border border-hero-cream/20 group-data-[collapsible=icon]:size-8" />
              <div className="min-w-0 flex-1 space-y-1 group-data-[collapsible=icon]:hidden">
                <span className="block truncate text-sm font-semibold">{user.name || "مدیر سایت"}</span>
                <span className="text-hero-cream/75 block text-xs">حساب مدیریت</span>
              </div>
              <ChevronUp aria-hidden="true" className="text-hero-gold ms-auto size-4 shrink-0 group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="bg-popover text-popover-foreground border-border w-64 min-w-0 max-w-[calc(100vw-2rem)] rounded-2xl p-2 shadow-lg motion-reduce:animate-none"
            side={isMobile ? "top" : "left"}
            align={isMobile ? "center" : "end"}
            sideOffset={10}
            collisionPadding={12}
          >
            <DropdownMenuLabel className="bg-muted mb-1 flex min-w-0 items-center gap-3 rounded-xl p-3 font-normal">
              <UserAvatar user={user} className="size-11 rounded-xl" />
              <div className="min-w-0 flex-1 space-y-1 text-start">
                <p className="text-foreground truncate text-sm font-semibold">{user.name || "مدیر سایت"}</p>
                <p dir="ltr" className="text-muted-foreground break-all text-end text-xs leading-5">{contactEmail(user.email)}</p>
                <p className="text-ring text-xs font-medium">پنل مدیریت</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem asChild className={menuItemClass}>
                <Link href="/" onNavigate={() => { if (isMobile) setOpenMobile(false); }}>
                  <House aria-hidden="true" className="text-ring size-5" />
                  رفتن به صفحه اصلی
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="mx-1 my-1.5" />
            <DropdownMenuItem
              variant="destructive"
              className={menuItemClass}
              onSelect={() => signOutForm.current?.requestSubmit()}
            >
              <LogOut aria-hidden="true" className="size-5" />
              خروج از حساب
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
