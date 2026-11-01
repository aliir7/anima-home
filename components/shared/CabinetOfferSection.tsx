"use client";

import { Button } from "@/components/ui/button";
import { plans } from "@/lib/constants";
import { Check, ChevronsLeftRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import RenovationComparison from "./RenovationComparison";

export default function CabinetOfferSection() {
  const plan = plans[0];
  if (!plan) return null;

  return (
    <section
      aria-labelledby="cabinet-renovation-title"
      className="mx-auto max-w-6xl px-2 py-8 md:px-6 md:py-12"
    >
      <div className="mx-auto mb-7 max-w-2xl space-y-3 text-center md:mb-10">
        <p className="text-primary dark:text-primaryDark text-sm font-medium">
          {plan.title}
        </p>
        <h2
          id="cabinet-renovation-title"
          className="text-2xl leading-relaxed font-bold md:text-3xl"
        >
          آشپزخانه قدیمی، ظاهری تازه
        </h2>
        <p className="text-muted-foreground text-sm leading-7 md:text-base">
          بدون تعویض کامل کابینت، آشپزخانه‌تان را زیباتر و کاربردی‌تر کنید.
        </p>
      </div>
      <div className="bg-card text-card-foreground grid items-center gap-6 rounded-2xl border p-3 md:gap-8 md:p-6 lg:grid-cols-[1.1fr_1fr]">
        <RenovationComparison />
        <div className="space-y-5 px-2 pb-3 md:px-3 md:pb-0">
          <p className="text-muted-foreground text-sm leading-8 md:text-base">
            {plan.description}
          </p>
          <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {plan.features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2 text-sm leading-6"
              >
                <span className="bg-primary/10 text-primary dark:text-primaryDark mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full">
                  <Check aria-hidden="true" className="size-4" />
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <Button
            asChild
            className="min-h-11 w-full rounded-full font-medium md:w-auto md:px-8"
          >
            <Link
              href="https://ble.ir/AnimaHome"
              target="_blank"
              rel="noopener noreferrer"
            >
              مشاوره نوسازی کابینت
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
