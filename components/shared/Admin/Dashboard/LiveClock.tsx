"use client";

import { useSyncExternalStore } from "react";
import { CalendarDays, Clock3 } from "lucide-react";

const locale = "fa-IR-u-ca-persian-nu-arabext";
const timeZone = "Asia/Tehran";
const dateFormatter = new Intl.DateTimeFormat(locale, {
  timeZone, weekday: "long", year: "numeric", month: "long", day: "numeric",
});
const timeFormatter = new Intl.DateTimeFormat(locale, {
  timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
});

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 1000);
  return () => window.clearInterval(timer);
}
function getSnapshot() { return Math.floor(Date.now() / 1000); }
function getServerSnapshot() { return null; }

export default function LiveClock() {
  const seconds = useSyncExternalStore<number | null>(subscribe, getSnapshot, getServerSnapshot);
  const now = seconds === null ? null : new Date(seconds * 1000);
  return (
    <div className="border-hero-cream/15 flex min-w-0 flex-col gap-3 rounded-2xl border bg-white/5 p-4 md:min-w-64 md:p-5">
      <div className="text-hero-gold flex items-center gap-2 text-xs">
        <Clock3 aria-hidden="true" className="size-4" />
        ساعت تهران
      </div>
      <time dateTime={now?.toISOString()} dir="ltr" className="text-hero-cream text-start text-3xl font-semibold tabular-nums md:text-4xl">
        {now ? timeFormatter.format(now) : "––:––:––"}
      </time>
      <div className="text-hero-cream/85 flex items-center gap-2 text-sm leading-6">
        <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
        <span>{now ? dateFormatter.format(now) : "تاریخ شمسی"}</span>
      </div>
    </div>
  );
}
