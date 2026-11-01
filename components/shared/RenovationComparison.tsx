"use client";

import { Button } from "@/components/ui/button";
import { plans } from "@/lib/constants";
import { Check, ChevronsLeftRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";

function RenovationComparison() {
  const [position, setPosition] = useState(50);
  const captionId = useId();
  const sliderId = useId();

  return (
    <figure className="min-w-0 space-y-3">
      <div
        className="bg-muted focus-within:ring-primary focus-within:ring-offset-background relative isolate aspect-square overflow-hidden rounded-xl focus-within:ring-2 focus-within:ring-offset-2"
        dir="ltr"
      >
        <Image
          src="/images/renovation/kitchen-before.webp"
          alt="تصویرسازی آشپزخانه با کابینت چوبی پیش از نوسازی"
          fill
          sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <Image
            src="/images/renovation/kitchen-after.webp"
            alt="تصویرسازی همان آشپزخانه با کابینت کرم و صفحه طرح چوب پس از نوسازی"
            fill
            sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-sm"
          style={{ left: `${position}%` }}
        >
          <span className="bg-primary text-primary-foreground dark:bg-primaryDark absolute top-1/2 left-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 shadow-md dark:text-neutral-950">
            <ChevronsLeftRight className="size-6" />
          </span>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-3 flex justify-between gap-2 text-xs font-medium"
          dir="ltr"
        >
          <span
            className="bg-primary text-primary-foreground rounded-full px-3 py-1.5"
            dir="rtl"
          >
            بعد از نوسازی
          </span>
          <span
            className="rounded-full bg-black/75 px-3 py-1.5 text-white"
            dir="rtl"
          >
            قبل از نوسازی
          </span>
        </div>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={100}
          step={1}
          value={position}
          onChange={(event) => setPosition(Number(event.currentTarget.value))}
          aria-label="مقایسه قبل و بعد نوسازی کابینت"
          aria-describedby={captionId}
          aria-valuetext={`${position.toLocaleString("fa-IR")} درصد نمای بعد از نوسازی`}
          className="absolute inset-0 z-10 m-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <figcaption
        id={captionId}
        className="text-muted-foreground text-center text-xs leading-6"
      >
        برای مقایسه، نشانگر را جابه‌جا کنید. تصاویر شبیه‌سازی‌شده برای نمایش
        ایده نوسازی هستند و نمونه‌کار واقعی آنیماهوم نیستند.
      </figcaption>
    </figure>
  );
}

export default RenovationComparison;
