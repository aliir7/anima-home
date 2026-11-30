import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

function HeroSection() {
  return (
    <section
      dir="rtl"
      aria-labelledby="hero-heading"
      className="isolate grid overflow-hidden rounded-2xl bg-[#293529] text-[#F9F9F9] md:min-h-[440px] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:min-h-[500px]"
    >
      <div className="order-2 flex min-w-0 flex-col items-center justify-center px-5 py-8 text-center md:order-1 md:items-start md:px-8 md:py-12 md:text-start lg:px-12">
        <h1 id="hero-heading" className="leading-[1.5]">
          <span className="block text-2xl font-medium md:text-3xl lg:text-4xl">
            سه نسل تجربه،
          </span>
          <span className="mt-1 block text-3xl font-bold md:text-4xl lg:text-5xl">
            یک امضای ماندگار
          </span>
        </h1>

        <p className="mt-4 max-w-md text-sm leading-7 text-white/85 md:text-base md:leading-8">
          طراحی و اجرای تخصصی کابینت و دکوراسیون داخلی، با اصالت در طراحی و دقت در اجرا.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 md:justify-start">
          <Link
            href="/projects"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[#EFE8DC] px-4 text-sm font-medium text-[#293529] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            نمونه‌کارها
            <ArrowLeft aria-hidden="true" size={16} />
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/60 px-4 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            مشاوره
          </Link>
        </div>
      </div>

      <div className="relative order-1 aspect-[4/3] min-w-0 overflow-hidden md:order-2 md:aspect-auto">
        <Image
          src="/images/hero.webp"
          alt=""
          fill
          sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1279px) 60vw, 768px"
          preload
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#293529]/30 via-transparent to-transparent md:bg-linear-to-l md:from-[#293529]/45 md:via-transparent"
        />
      </div>
    </section>
  );
}

export default HeroSection;
