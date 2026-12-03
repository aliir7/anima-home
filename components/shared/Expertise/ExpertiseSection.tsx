import Image from "next/image";
import { brandValues, expertise } from "@/lib/constants";
import SectionHeading from "@/components/shared/SectionHeading";
import { cn } from "@/lib/utils/utils";

export default function ExpertiseSection() {
  return (
    <section
      aria-labelledby="expertise-heading"
      className="mx-auto w-full max-w-6xl"
    >
      <SectionHeading
        id="expertise-heading"
        eyebrow="هنر طراحی، اصالت در اجرا"
        title="فضایی که برای شما ساخته می‌شود"
        description="از طراحی آشپزخانه تا جزئیات دکوراسیون داخلی، متناسب با سبک زندگی شما."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1.05fr_1fr] md:gap-4">
        {expertise.map((item, index) => (
          <article
            key={item.id}
            className={cn(
              "flex min-w-0 flex-col overflow-hidden rounded-2xl border md:rounded-3xl",
              item.featured
                ? "border-hero-cream/15 bg-hero-surface text-hero-cream md:row-span-2"
                : "border-border bg-secondary text-secondary-foreground",
            )}
          >
            <div
              className={cn(
                "relative overflow-hidden bg-muted",
                item.featured
                  ? "aspect-16/10 md:min-h-72 md:flex-1 md:aspect-auto"
                  : "aspect-video md:aspect-16/7",
              )}
            >
              <Image
                src={item.image}
                alt={item.imageAlt}
                fill
                loading="lazy"
                fetchPriority="low"
                sizes={
                  item.featured
                    ? "(min-width: 1280px) 582px, (min-width: 768px) 50vw, calc(100vw - 40px)"
                    : "(min-width: 1280px) 554px, (min-width: 768px) 48vw, calc(100vw - 40px)"
                }
                className={cn("object-cover", item.imagePosition)}
              />
            </div>

            <div
              className={cn(
                "flex flex-1 flex-col items-start gap-1.5 p-4 md:gap-2 md:p-5",
                item.featured && "md:flex-none md:p-7",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "text-xs font-medium tabular-nums",
                  item.featured
                    ? "text-hero-gold"
                    : "text-muted-foreground dark:text-hero-gold",
                )}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3
                className={cn(
                  "font-semibold leading-relaxed",
                  item.featured ? "text-xl md:text-2xl" : "text-lg",
                )}
              >
                {item.title}
              </h3>
              <p
                className={cn(
                  "text-sm leading-7",
                  item.featured ? "text-hero-cream/90" : "text-muted-foreground",
                )}
              >
                {item.description}
              </p>
            </div>
          </article>
        ))}
      </div>

      <ul className="mt-10 grid grid-cols-1 gap-5 md:mt-14 md:grid-cols-3 md:gap-8">
        {brandValues.map(({ title, description, icon: Icon }) => (
          <li
            key={title}
            className="flex items-center gap-4 px-1 md:flex-col md:gap-3 md:px-3 md:text-center"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground dark:text-hero-gold md:size-12">
              <Icon aria-hidden="true" className="size-5" strokeWidth={1.6} />
            </span>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-foreground md:text-base">
                {title}
              </h3>
              <p className="text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
