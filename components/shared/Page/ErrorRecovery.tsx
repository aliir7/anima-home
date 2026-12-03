"use client";

import { useEffect, useState, useTransition } from "react";
import { AlertTriangle, House, RefreshCw } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import StatusFrame from "./StatusFrame";

type ErrorRecoveryProps = {
  error: unknown;
  retry: () => void | Promise<void>;
  title?: string;
};

const actionClass = "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-colors";

export default function ErrorRecovery({ error, retry, title = "در بارگذاری صفحه مشکلی پیش آمد" }: ErrorRecoveryProps) {
  const [pending, startTransition] = useTransition();
  const [retryFailed, setRetryFailed] = useState(false);
  const digest = typeof error === "object" && error !== null && "digest" in error && typeof error.digest === "string" ? error.digest : undefined;

  useEffect(() => {
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);

  const handleRetry = () => {
    if (pending) return;
    setRetryFailed(false);
    startTransition(async () => {
      try { await retry(); }
      catch { setRetryFailed(true); }
    });
  };

  return (
    <StatusFrame>
      <div className="bg-card border-border w-full max-w-md space-y-5 rounded-2xl border p-5 md:rounded-3xl md:p-8">
        <div role="alert" className="space-y-3">
          <span className="bg-destructive/10 text-destructive mx-auto flex size-16 items-center justify-center rounded-full"><AlertTriangle aria-hidden="true" className="size-8" /></span>
          <h1 className="text-foreground text-xl leading-relaxed font-bold md:text-2xl">{title}</h1>
          <p className="text-muted-foreground text-sm leading-7">ممکن است مشکل موقتی باشد. دوباره تلاش کنید یا اگر مشکل ادامه داشت، به صفحه اصلی برگردید.</p>
        </div>
        {digest && (
          <div className="bg-muted space-y-1 rounded-xl p-3">
            <p className="text-muted-foreground text-xs">شناسه خطا برای پیگیری</p>
            <p dir="ltr" className="text-foreground break-all text-sm font-medium tabular-nums">{digest}</p>
          </div>
        )}
        {process.env.NODE_ENV === "development" && (
          <details dir="ltr" className="bg-muted text-muted-foreground rounded-xl p-3 text-left text-xs">
            <summary className="cursor-pointer font-medium">Development error details</summary>
            <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-all">{error instanceof Error ? error.message : "Unknown error"}</pre>
          </details>
        )}
        <div aria-busy={pending} className="space-y-3">
          <button type="button" disabled={pending} onClick={handleRetry} className={`${actionClass} bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-60`}>
            {pending ? <Spinner aria-hidden="true" className="size-4 motion-reduce:animate-none" /> : <RefreshCw aria-hidden="true" className="size-4" />}
            {pending ? "در حال تلاش مجدد..." : "تلاش دوباره"}
          </button>
          {retryFailed && <p role="status" className="text-destructive text-sm leading-7">تلاش مجدد موفق نبود. صفحه را دوباره بارگذاری کنید.</p>}
          <a href="/" className={`${actionClass} border-border hover:bg-accent hover:text-accent-foreground border`}><House aria-hidden="true" className="size-4" /> بازگشت به خانه</a>
          <button type="button" onClick={() => window.location.reload()} className="text-primary hover:underline min-h-11 w-full rounded-md text-sm underline-offset-4 focus-visible:outline-ring focus-visible:outline-2">بارگذاری مجدد کامل صفحه</button>
          <a href="/contact" className="text-muted-foreground hover:text-primary inline-flex min-h-11 items-center rounded-md text-sm underline underline-offset-4 focus-visible:outline-ring focus-visible:outline-2">ارتباط با پشتیبانی</a>
        </div>
      </div>
    </StatusFrame>
  );
}
