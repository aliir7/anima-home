"use client";

import {
  accountNavActivePaths,
  mobileAccountNavRoutes,
  mobileNavRoutes,
  type AccountHref,
} from "@/lib/constants";
import { isRouteActive } from "@/lib/utils/navigation";
import { cn } from "@/lib/utils/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

type MobileBottomNavProps = {
  accountHref: AccountHref;
};

export default function MobileBottomNav({ accountHref }: MobileBottomNavProps) {
  const pathname = usePathname();
  const items = [
    ...mobileNavRoutes,
    { href: accountHref, ...mobileAccountNavRoutes[accountHref] },
  ];

  return (
    <nav
      dir="rtl"
      aria-label="ناوبری اصلی موبایل"
      className="bg-hero-cream text-hero-olive dark:bg-hero-surface dark:text-hero-cream border-border fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] md:hidden"
    >
      <ul className="mx-auto grid min-h-18 max-w-lg grid-cols-5 items-end px-1 pt-1 pb-2">
        {items.map(({ href, label, icon: Icon }) => {
          const active =
            href === accountHref
              ? accountNavActivePaths.some((path) =>
                  isRouteActive(pathname, path),
                )
              : isRouteActive(pathname, href);

          return (
            <li key={href} className="min-w-0">
              <Link
                href={href}
                prefetch={href === accountHref ? false : undefined}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "focus-visible:outline-ring flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[11px] leading-4 font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 motion-safe:transition-colors",
                  active
                    ? "text-hero-olive dark:text-hero-gold"
                    : "text-muted-foreground hover:text-hero-olive dark:hover:text-hero-cream",
                )}
              >
                <span className="relative flex h-8 w-full shrink-0 justify-center">
                  <span
                    className={cn(
                      "absolute bottom-0 flex shrink-0 items-center justify-center rounded-full motion-safe:transition-colors",
                      active
                        ? "bg-hero-olive text-hero-cream border-hero-cream dark:border-hero-surface dark:bg-hero-cta dark:text-hero-surface size-12 border-4 shadow-sm"
                        : "size-8",
                    )}
                  >
                    <Icon
                      aria-hidden="true"
                      size={active ? 23 : 21}
                      strokeWidth={active ? 2.2 : 1.8}
                    />
                  </span>
                </span>
                <span className={cn(active && "font-semibold")}>{label}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-0.5 w-4 rounded-full",
                    active
                      ? "bg-hero-olive dark:bg-hero-gold"
                      : "bg-transparent",
                  )}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
