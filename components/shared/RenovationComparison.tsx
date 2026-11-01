"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { ChevronsLeftRight } from "lucide-react";

export default function RenovationComparison() {
  const [position, setPosition] = useState(50);
  const captionId = useId();
  const sliderId = useId();

  return (
    <figure className="max-w-440px mx-auto w-full space-y-3">
      <div
        className="bg-muted focus-within:ring-primary focus-within:ring-offset-background relative isolate aspect-4/3 overflow-hidden rounded-xl focus-within:ring-2 focus-within:ring-offset-2"
        dir="ltr"
      >
        {/* Before image */}
        <Image
          src="/images/renovation/kitchen-before.webp"
          alt="آشپزخانه پیش از نوسازی کابینت"
          fill
          priority={false}
          sizes="(min-width: 1024px) 440px, (min-width: 640px) 80vw, 100vw"
          className="object-cover"
        />

        {/* After image */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: `inset(0 ${100 - position}% 0 0)`,
          }}
        >
          <Image
            src="/images/renovation/kitchen-after.webp"
            alt="آشپزخانه پس از نوسازی کابینت"
            fill
            sizes="(min-width: 1024px) 440px, (min-width: 640px) 80vw, 100vw"
            className="object-cover"
          />
        </div>

        {/* Comparison divider */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-1 w-0.5 -translate-x-1/2 bg-white shadow-md"
          style={{ left: `${position}%` }}
        >
          <span className="bg-primary text-primary-foreground absolute top-1/2 left-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 shadow-lg">
            <ChevronsLeftRight className="size-5" />
          </span>
        </div>

        {/* Labels */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-3 z-2 flex justify-between gap-2 text-xs font-medium"
        >
          <span className="bg-primary text-primary-foreground rounded-full px-3 py-1.5">
            بعد از نوسازی
          </span>

          <span className="rounded-full bg-black/75 px-3 py-1.5 text-white">
            قبل از نوسازی
          </span>
        </div>

        {/* Accessible range input */}
        <input
          id={sliderId}
          type="range"
          min={0}
          max={100}
          step={1}
          value={position}
          onChange={(event) => setPosition(Number(event.currentTarget.value))}
          aria-label="مقایسه تصاویر قبل و بعد نوسازی"
          aria-describedby={captionId}
          aria-valuetext={`${position.toLocaleString("fa-IR")} درصد نمای بعد از نوسازی`}
          className="absolute inset-0 z-10 m-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>

      <figcaption
        id={captionId}
        className="text-muted-foreground text-center text-xs leading-6"
      >
        برای مشاهده تفاوت، نشانگر را به چپ و راست حرکت دهید..
      </figcaption>
    </figure>
  );
}
