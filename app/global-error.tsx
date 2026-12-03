"use client";

import { useEffect } from "react";
import ErrorRecovery from "@/components/shared/Page/ErrorRecovery";
import "./globals.css";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  retry?: () => void;
  reset?: () => void;
  unstable_retry?: () => void;
};

export default function GlobalError({ error, retry, reset, unstable_retry }: GlobalErrorProps) {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const root = document.documentElement;
    const previousDark = root.classList.contains("dark");
    const applyTheme = () => {
      let theme: string | null = null;
      try { theme = window.localStorage.getItem("theme"); }
      catch { /* Fall back to the system preference when storage is unavailable. */ }
      root.classList.toggle("dark", theme === "dark" || (theme !== "light" && media.matches));
    };
    applyTheme();
    media.addEventListener("change", applyTheme);
    return () => {
      media.removeEventListener("change", applyTheme);
      root.classList.toggle("dark", previousDark);
    };
  }, []);

  const recover = retry ?? unstable_retry ?? reset ?? (() => window.location.reload());

  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body style={{ fontFamily: "Tahoma, Arial, sans-serif" }}>
        <title>خطا در بارگذاری | آنیماهوم</title>
        <ErrorRecovery error={error} retry={recover} />
      </body>
    </html>
  );
}
