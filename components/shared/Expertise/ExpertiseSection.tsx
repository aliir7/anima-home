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

      <div className="grid grid-cols-2 gap-3 md:grid-cols-[1.05fr_1fr] md:gap-4">
        {expertise.map((item, index) => (
          <article
            key={item.id}
            className={cn(
              "flex min-w-0 flex-col overflow-hidden rounded-2xl border md:rounded-3xl",
              item.featured
                ? "col-span-2 border-hero-cream/15 bg-hero-surface text-hero-cream md:col-span-1 md:row-span-2"
                : "border-border bg-secondary text-secondary-foreground",
            )}
          >
            <div
              className={cn(
                "relative overflow-hidden bg-muted",
                item.featured
                  ? "aspect-16/10 md:min-h-72 md:flex-1 md:aspect-auto"
                  : "aspect-4/5 md:aspect-16/7",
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
                    ? "(min-width: 1280px) 584px, (min-width: 768px) 50vw, calc(100vw - 32px)"
                    : "(min-width: 1280px) 552px, (min-width: 768px) 48vw, calc(50vw - 22px)"
                }
                className={cn("object-cover", item.imagePosition)}
              />
            </div>

            <div
              className={cn(
                "flex flex-1 flex-col items-start gap-1.5 p-3 md:gap-2 md:p-5",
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
                  item.featured ? "text-xl md:text-2xl" : "text-sm md:text-lg",
                )}
              >
                {item.title}
              </h3>
              <p
                className={cn(
                  "text-xs leading-6 md:text-sm md:leading-7",
                  item.featured ? "text-hero-cream/90" : "text-muted-foreground",
                )}
              >
                {item.description}
              </p>
            </div>
          </article>
        ))}
      </div>

      <ul className="mt-7 grid grid-cols-1 divide-y divide-border border-y border-border py-2 md:mt-10 md:grid-cols-3 md:divide-x md:divide-x-reverse md:divide-y-0 md:py-5">
        {brandValues.map(({ title, description, icon: Icon }) => (
          <li
            key={title}
            className="flex items-center gap-4 px-3 py-4 md:flex-col md:gap-2 md:px-4 md:py-1 md:text-center"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground dark:text-hero-gold">
              <Icon aria-hidden="true" className="size-5" strokeWidth={1.6} />
            </span>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-foreground md:text-base">
                {title}
              </h3>
              <p className="text-xs leading-6 text-muted-foreground">
                {description}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
