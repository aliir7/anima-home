import Link from "next/link";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { plans } from "@/lib/constants";
import RenovationComparison from "./RenovationComparison";
import SectionHeading from "./SectionHeading";

export default function CabinetOfferSection() {
  const plan = plans[0];

  if (!plan) return null;

  return (
    <section
      aria-labelledby="cabinet-renovation-title"
      className="mx-auto w-full max-w-6xl"
    >
      <SectionHeading
        id="cabinet-renovation-title"
        eyebrow={plan.title}
        title="آشپزخانه قدیمی، ظاهری تازه"
        description="بدون تعویض کامل کابینت، آشپزخانه‌تان را زیباتر و کاربردی‌تر کنید."
      />

      {/* Offer card */}
      <div className="bg-card text-card-foreground border-border mx-3 grid min-w-0 grid-cols-1 items-center gap-6 rounded-2xl border p-4 shadow-sm md:mx-0 md:gap-8 md:p-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-10 lg:p-8">
        {/* Image */}
        <div className="min-w-0">
          <RenovationComparison />
        </div>

        {/* Content */}
        <div className="min-w-0 space-y-6">
          <p className="text-muted-foreground text-start text-sm leading-8 md:text-base">
            {plan.description}
          </p>

          {/* Features */}
          <ul className="grid gap-3 md:grid-cols-2">
            {plan.features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2 text-sm leading-7"
              >
                <span className="bg-secondary text-secondary-foreground mt-1 flex size-5 shrink-0 items-center justify-center rounded-full">
                  <Check aria-hidden="true" className="size-3.5" />
                </span>

                <span>{feature}</span>
              </li>
            ))}
          </ul>

          {/* CTA */}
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
