import { services } from "@/lib/constants";
import Link from "next/link";
import ServiceItem from "./ServiceItem";
import { Button } from "@/components/ui/button";

function ServicesSection() {
  return (
    <section className="bg-muted/60 rounded-2xl px-3 py-8 md:px-6 md:py-12 dark:bg-[#1a1a1a]">
      <div className="wrapper text-center">
        <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 md:gap-6">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <ServiceItem
                key={index}
                title={service.title}
                description={service.description}
                href={service.href}
                btnText={service.btnText}
                Icon={Icon}
              />
            );
          })}
        </div>
        <Button
          asChild
          variant="default"
          className="bg-primary hover:bg-hoverBtn mt-8 min-h-11 rounded-full px-6 py-4 text-sm font-semibold text-white transition md:px-8 md:py-6 dark:bg-neutral-200 dark:text-neutral-950 dark:hover:bg-neutral-400"
        >
          <Link href="https://ble.ir/AnimaHome" target="_blank" rel="noopener noreferrer">
            دریافت مشاوره
          </Link>
        </Button>
      </div>
    </section>
  );
}

export default ServicesSection;
