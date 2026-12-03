import { Headset, Images } from "lucide-react";
import { getImageProps } from "next/image";
import Link from "next/link";
import BrandMark from "./Header/BrandMark";

export default function HeroSection() {
  const common = {
    alt: "",
    sizes: "100vw",
    quality: 85,
    loading: "eager" as const,
    fetchPriority: "high" as const,
  };
  const { props: desktop } = getImageProps({
    ...common,
    src: "/images/hero-olive.webp",
    width: 1672,
    height: 941,
  });
  const { props: mobile } = getImageProps({
    ...common,
    src: "/images/hero-olive-mobile.webp",
    width: 1000,
    height: 750,
  });

  return (
    <section
      dir="rtl"
      aria-labelledby="hero-heading"
      className="relative isolate flex w-full flex-col overflow-hidden bg-hero-surface text-hero-cream md:min-h-[clamp(620px,56.25vw,1000px)] md:justify-center"
    >
      <picture className="relative block aspect-4/3 w-full overflow-hidden md:absolute md:inset-0 md:aspect-auto">
        <source
          media="(min-width: 768px)"
          srcSet={desktop.srcSet}
          sizes={desktop.sizes}
        />
        <img
          {...mobile}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      </picture>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden hero-image-overlay dark:hero-image-overlay-dark md:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 hidden h-40 bg-linear-to-b from-black/50 to-transparent md:block"
      />
      <div className="relative z-10 flex w-full flex-col items-center px-5 pt-7 pb-10 text-center md:max-w-[49%] md:items-start md:px-8 md:pt-36 md:pb-24 md:text-start lg:max-w-[43%] lg:pt-24 lg:pb-32 xl:px-[5.5vw] 2xl:max-w-[42%]">
        <div
          aria-hidden="true"
          className="mb-5 flex w-40 items-center gap-3 text-hero-decoration md:mx-auto md:w-52"
        >
          <span className="h-px flex-1 bg-current opacity-65" />
          <BrandMark className="h-7 w-9" />
          <span className="h-px flex-1 bg-current opacity-65" />
        </div>
        <h1 id="hero-heading" className="w-full leading-[1.55] font-bold">
          <span className="block text-[clamp(1.65rem,3.05vw,3.3rem)] font-semibold">
            سه نسل تجربه،
          </span>
          <span className="block text-[clamp(2rem,3.85vw,4.35rem)]">
            یک امضای{" "}
            <span className="relative inline-block whitespace-nowrap text-hero-gold">
              ماندگار
              <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 180 18"
                preserveAspectRatio="none"
                fill="currentColor"
                className="pointer-events-none absolute inset-x-0 -bottom-[0.06em] h-[0.2em] w-full text-hero-decoration/90 dark:text-hero-gold/80"
              >
                <path d="M2 12C26 6 54 7 85 5C117 3 151 3 176 6L179 9C150 7 120 10 87 12C55 14 29 13 3 16Z" />
              </svg>
            </span>
          </span>
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-8 text-hero-cream/90 md:text-base md:leading-8 xl:text-lg xl:leading-9">
          طراحی و اجرای تخصصی کابینت و دکوراسیون داخلی،
          <br className="hidden xl:block" /> با اصالت در طراحی و دقت در اجرا
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 md:justify-start xl:gap-4">
          <Link
            href="/projects"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-hero-cta px-5 py-2 text-sm font-semibold text-hero-surface transition-colors hover:bg-hero-cta-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hero-cta xl:px-7 xl:text-base"
          >
            <Images aria-hidden="true" size={19} strokeWidth={1.8} />{" "}
            نمونه‌کارها
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-hero-cta/85 bg-black/10 px-5 py-2 text-sm font-medium text-hero-cream transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hero-cta xl:px-7 xl:text-base"
          >
            <Headset aria-hidden="true" size={19} strokeWidth={1.8} /> مشاوره
          </Link>
        </div>
      </div>
    </section>
  );
}
