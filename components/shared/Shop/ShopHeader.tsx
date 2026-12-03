"use client";

import { Info, MessageCircleMore } from "lucide-react";
import Link from "next/link";

function ShopHeader() {
  return (
    <div className="bg-secondary text-secondary-foreground border-border rounded-2xl border p-4 md:p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Content */}
        <div className="flex items-start gap-2.5">
          <div className="bg-hero-cta text-hero-olive dark:bg-hero-gold/10 dark:text-hero-gold flex h-8 w-8 shrink-0 items-center justify-center rounded-full md:h-10 md:w-10">
            <Info className="h-4 w-4 md:h-5 md:w-5" />
          </div>

          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold md:text-base">
              اطلاعیه قیمت محصولات
            </h3>

            <p className="text-sm leading-7">
              با توجه به نوسانات لحظه‌ای بازار، لطفاً پیش از نهایی کردن خرید،
              برای اطلاع از قیمت نهایی با کارشناسان آنیما هوم در ارتباط باشید.
            </p>
          </div>
        </div>

        {/* Contact */}
        <Link
          href="/contact"
          className="bg-card text-card-foreground hover:bg-accent hover:text-accent-foreground inline-flex w-fit items-center gap-2 min-h-11 shrink-0 rounded-full px-4 py-2 text-sm font-medium motion-safe:transition-colors"
        >
          <MessageCircleMore className="h-4 w-4" />
          <span>ارتباط با کارشناسان</span>
        </Link>
      </div>
    </div>
  );
}

export default ShopHeader;
