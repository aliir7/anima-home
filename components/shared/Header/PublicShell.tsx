"use client";

import { cn } from "@/lib/utils/utils";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function PublicHeaderFrame({ children }: { children: ReactNode }) {
  const home = usePathname() === "/";
  return (
    <header
      className={cn(
        "relative z-30 w-full bg-hero-surface text-hero-cream",
        home && "md:absolute md:inset-x-0 md:top-0 md:bg-transparent",
      )}
    >
      {children}
    </header>
  );
}

export function PublicMain({ children }: { children: ReactNode }) {
  const home = usePathname() === "/";
  return (
    <main
      aria-label="محتوای اصلی"
      className={cn("w-full flex-1", !home && "container mx-auto px-4 md:px-6")}
    >
      {children}
    </main>
  );
}
