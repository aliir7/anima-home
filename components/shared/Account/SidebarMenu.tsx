"use client";

import { contactEmail } from "@/lib/auth/contact";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, UserRound } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { accountRoutes } from "@/lib/constants";
import { cn } from "@/lib/utils/utils";
import { getStorageUrl } from "@/lib/utils/urlUtils";
import SignOutForm from "./SignOutForm";

type SidebarMenuProps = {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
};

function SidebarMenu({ user }: SidebarMenuProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="منوی حساب کاربری" className="bg-card border-border rounded-2xl border p-3 lg:p-4">
      {/* خلاصه‌ی پروفایل بالای سایدبار */}
      <div className="mb-4 hidden items-center gap-3 border-b border-border pb-4 lg:flex">
        <Avatar className="h-10 w-10">
          <AvatarImage
            src={getStorageUrl(user.image)}
            alt={user.name || "کاربر"}
          />
          <AvatarFallback className="text-primary dark:text-primaryDark">
            {user.name?.charAt(0).toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            {user.name || "کاربر"}
          </p>
          {contactEmail(user.email) && (
            <p
              dir="ltr"
              className="text-muted-foreground truncate text-left text-xs"
            >
              {contactEmail(user.email)}
            </p>
          )}
        </div>
      </div>

      <details className="group lg:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-lg px-2 font-semibold [&::-webkit-details-marker]:hidden"><UserRound aria-hidden="true" className="size-5 text-primary" /><span className="flex-1">منوی حساب کاربری</span><ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180 motion-safe:transition-transform motion-safe:duration-200" /></summary>
        <AccountLinks pathname={pathname} />
      </details>
      <div className="hidden lg:block"><AccountLinks pathname={pathname} /></div>
    </nav>
  );
}

function AccountLinks({ pathname }: { pathname: string }) {
  return (
    <div className="space-y-1 pt-2 lg:pt-0">
      {accountRoutes.map((item) => {
        const isActive =
          item.href === "/my-account"
            ? pathname === "/my-account"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm motion-safe:transition-colors focus-visible:outline-ring focus-visible:outline-2",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}

      <div className="mt-3 border-t border-border pt-3">
        <SignOutForm className="[&>button]:w-full [&>button]:justify-start [&>button]:px-3 [&>button]:min-h-11 [&>button]:text-destructive" />
      </div>
    </div>
  );
}

export default SidebarMenu;
