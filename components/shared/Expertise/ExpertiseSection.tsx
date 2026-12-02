import Image from "next/image";
import { brandValues, expertise } from "@/lib/constants";
import BrandMark from "@/components/shared/Header/BrandMark";
import { cn } from "@/lib/utils/utils";

export default function ExpertiseSection() {
  return (
    <section
      aria-labelledby="expertise-heading"
      className="mx-auto max-w-6xl py-8 md:py-12"
    >
      <div className="mx-auto mb-7 max-w-2xl space-y-3 text-center md:mb-10">
        <div
          aria-hidden="true"
          className="mx-auto flex w-28 items-center gap-3 text-hero-decoration"
        >
          <span className="h-px flex-1 bg-current" />
          <BrandMark className="h-7 w-7 shrink-0" />
          <span className="h-px flex-1 bg-current" />
        </div>
        <p className="text-primary text-sm font-medium dark:text-hero-gold">
          هنر طراحی، اصالت در اجرا
        </p>
        <h2
          id="expertise-heading"
          className="text-foreground text-2xl leading-relaxed font-bold md:text-3xl lg:text-4xl"
        >
          فضایی که برای شما ساخته می‌شود
        </h2>
        <p className="text-muted-foreground text-sm leading-7 md:text-base md:leading-8">
          از طراحی آشپزخانه تا جزئیات دکوراسیون داخلی، متناسب با سبک زندگی شما.
        </p>
      </div>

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
                sizes={
                  item.featured
                    ? "(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
                    : "(min-width: 1280px) 560px, 50vw"
                }
                className={cn("object-cover", item.imagePosition)}
              />
              {item.id === "bespoke" && (
                <span className="absolute start-2 top-2 rounded-full bg-hero-surface px-2 py-1 text-[10px] text-hero-cream">
                  تصویرسازی
                </span>
              )}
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

      <p className="mt-3 text-end text-[11px] leading-5 text-muted-foreground">
        تصاویر برای معرفی سبک و زمینه تخصص هستند، نه مستندات پروژه‌های اجراشده.
      </p>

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
