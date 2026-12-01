"use client";

import { publicRoutes } from "@/lib/constants";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/utils";

export default function NavBar() {
  const pathname = usePathname();
  return (
    <nav aria-label="منوی اصلی دسکتاپ">
      <ul className="flex items-center justify-center gap-4 lg:justify-start lg:gap-3 xl:gap-6 2xl:gap-8">
        {Object.values(publicRoutes).map(({ href, label }) => {
          const active =
            pathname === href ||
            (href !== "/" && pathname.startsWith(`${href}/`));
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-11 items-center text-xs font-medium whitespace-nowrap transition-colors hover:text-hero-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hero-gold xl:text-sm",
                  active &&
                    "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-hero-nav-active",
                )}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
