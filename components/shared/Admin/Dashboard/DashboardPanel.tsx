import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function DashboardPanel({ title, description, href, linkLabel, children, className = "" }: {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`bg-card text-card-foreground border-border flex min-w-0 flex-col gap-5 rounded-2xl border p-4 md:p-5 ${className}`}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-2">
          <h2 className="text-foreground text-lg font-bold leading-relaxed">{title}</h2>
          {description && <p className="text-muted-foreground text-xs leading-6 md:text-sm">{description}</p>}
        </div>
        {href && linkLabel && (
          <Button asChild variant="outline" className="min-h-11 shrink-0 rounded-full">
            <Link href={href}>{linkLabel}<ArrowLeft aria-hidden="true" className="size-4" /></Link>
          </Button>
        )}
      </header>
      {children}
    </section>
  );
}
