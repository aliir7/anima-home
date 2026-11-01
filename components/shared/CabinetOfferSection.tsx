import Link from "next/link";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { plans } from "@/lib/constants";
import RenovationComparison from "./RenovationComparison";

export default function CabinetOfferSection() {
  const plan = plans[0];

  if (!plan) return null;

  return (
    <section
      aria-labelledby="cabinet-renovation-title"
      className="mx-auto max-w-6xl px-4 py-10 md:px-6 md:py-14"
    >
      {/* Section heading */}
      <div className="mx-auto mb-8 max-w-2xl space-y-3 text-center md:mb-10">
        <p className="text-primary text-sm font-medium dark:text-neutral-700">
          {plan.title}
        </p>

        <h2
          id="cabinet-renovation-title"
          className="text-2xl leading-relaxed font-bold md:text-3xl"
        >
          آشپزخانه قدیمی، ظاهری تازه
        </h2>

        <p className="text-muted-foreground text-sm leading-7 md:text-base dark:text-neutral-500">
          بدون تعویض کامل کابینت، آشپزخانه‌تان را زیباتر و کاربردی‌تر کنید.
        </p>
      </div>

      {/* Offer card */}
      <div className="bg-card text-card-foreground grid items-center gap-7 rounded-2xl border p-4 shadow-sm sm:p-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-10 lg:p-8">
        {/* Image */}
        <div className="min-w-0">
          <RenovationComparison />
        </div>

        {/* Content */}
        <div className="min-w-0 space-y-6">
          <p className="text-muted-foreground text-center text-sm leading-8 md:text-base">
            {plan.description}
          </p>

          {/* Features */}
          <ul className="grid gap-3 sm:grid-cols-2">
            {plan.features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2 text-sm leading-7"
              >
                <span className="bg-primary/10 text-primary dark:text-primaryDark mt-1 flex size-5 shrink-0 items-center justify-center rounded-full">
                  <Check aria-hidden="true" className="size-3.5" />
                </span>

                <span>{feature}</span>
              </li>
            ))}
          </ul>

          {/* CTA */}
          <Button
            asChild
            className="min-h-11 w-full rounded-full font-medium sm:w-auto sm:px-8"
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
