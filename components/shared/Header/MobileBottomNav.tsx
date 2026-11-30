"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Images, Layers3, ShoppingBag, UserRound } from "lucide-react";
import { cn } from "@/lib/utils/utils";

type MobileBottomNavProps = {
  accountHref: "/sign-in" | "/my-account" | "/admin";
};

export default function MobileBottomNav({ accountHref }: MobileBottomNavProps) {
  const pathname = usePathname();
  const items = [
    { href: "/projects", label: "پروژه‌ها", icon: Images, active: pathname === "/projects" || pathname.startsWith("/projects/") },
    { href: "/materials", label: "متریال", icon: Layers3, active: pathname === "/materials" || pathname.startsWith("/materials/") },
    { href: "/", label: "خانه", icon: House, active: pathname === "/", central: true },
    { href: "/shop", label: "فروشگاه", icon: ShoppingBag, active: pathname === "/shop" || pathname.startsWith("/shop/") },
    { href: accountHref, label: "حساب من", icon: UserRound, active: ["/my-account", "/admin", "/sign-in", "/sign-up"].some((path) => pathname === path || pathname.startsWith(path + "/")) },
  ];

  return (
    <nav
      dir="rtl"
      aria-label="ناوبری اصلی موبایل"
      className="bg-card text-card-foreground border-border fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] md:hidden"
    >
      <ul className="mx-auto grid min-h-[72px] max-w-lg grid-cols-5 items-end px-1 pb-2 pt-1">
        {items.map(({ href, label, icon: Icon, active, central }) => (
          <li key={href} className="min-w-0">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[11px] leading-4 font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                active ? "text-primary dark:text-primaryDark" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full",
                active && !central && "bg-primary/10 dark:bg-primaryDark/15",
                central && "bg-primary text-primary-foreground -mt-5 size-12 border-4 border-card shadow-sm dark:bg-primaryDark dark:text-neutral-950",
              )}>
                <Icon aria-hidden="true" size={central ? 23 : 21} strokeWidth={active ? 2.2 : 1.8} />
              </span>
              <span className={cn(active && "font-semibold")}>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
