import Image from "next/image";
import Link from "next/link";

function HeroSection() {
  return (
    <section className="relative isolate flex min-h-88 w-full items-end overflow-hidden rounded-2xl bg-neutral-900 md:min-h-112 lg:min-h-128">
      <Image
        src="/images/hero.webp"
        alt=""
        fill
        sizes="(max-width: 1280px) 100vw, 1280px"
        priority
        fetchPriority="high"
        className="object-cover object-center"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/85 via-black/45 to-transparent" />
      <div className="relative z-10 mx-auto w-full max-w-3xl px-5 pt-24 pb-8 text-center md:px-10 md:pb-12">
        <h1 className="text-2xl leading-relaxed font-bold text-white md:text-4xl lg:text-5xl">
          آنیما هوم یعنی، خانه‌ای با روح
        </h1>
        <p className="mt-3 text-sm leading-7 text-white/90 md:text-lg">
          سادگی، زیبایی و حس خوب
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/projects" className="bg-white text-neutral-900 inline-flex min-h-11 items-center justify-center rounded-full px-6 text-sm font-semibold transition-colors hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            مشاهده نمونه‌کارها
          </Link>
          <Link href="/contact" className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/70 bg-black/25 px-6 text-sm font-semibold text-white transition-colors hover:bg-black/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            دریافت مشاوره
          </Link>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
