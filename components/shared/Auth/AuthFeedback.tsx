import type { ReactNode } from "react";
import { CheckCircle2, MailCheck } from "lucide-react";

export default function AuthFeedback({ title, description, kind = "success", children }: {
  title: string;
  description: string;
  kind?: "success" | "email";
  children: ReactNode;
}) {
  const Icon = kind === "email" ? MailCheck : CheckCircle2;
  return (
    <div className="bg-card border-border space-y-5 rounded-2xl border p-5 text-center md:p-6">
      <div role="status" className="space-y-3">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"><Icon aria-hidden="true" className="size-7" /></span>
        <h2 className="text-foreground text-xl font-bold">{title}</h2>
        <p className="text-muted-foreground text-sm leading-7">{description}</p>
      </div>
      {children}
    </div>
  );
}
