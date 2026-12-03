import type { ReactNode } from "react";

export default function AdminPageHeading({ title, description, children }: {
  title: ReactNode;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 space-y-2">
        <p lang="en" dir="ltr" className="text-ring w-fit text-[10px] font-medium tracking-[0.2em]">ANIMA HOME / MANAGEMENT</p>
        <h1 className="text-foreground text-2xl leading-relaxed font-bold md:text-3xl">{title}</h1>
        {description && <p className="text-muted-foreground text-sm leading-7">{description}</p>}
      </div>
      {children}
    </header>
  );
}
