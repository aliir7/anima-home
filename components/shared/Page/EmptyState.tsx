import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export default function EmptyState({ icon: Icon, title, description, children }: {
  icon: LucideIcon;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="bg-card border-border flex min-h-56 flex-col items-center justify-center gap-3 rounded-2xl border p-6 text-center md:p-8">
      <span className="bg-secondary text-secondary-foreground flex size-14 items-center justify-center rounded-full"><Icon aria-hidden="true" className="size-7" /></span>
      <h2 className="text-foreground text-lg font-semibold">{title}</h2>
      <p className="text-muted-foreground text-sm leading-7">{description}</p>
      {children}
    </div>
  );
}
