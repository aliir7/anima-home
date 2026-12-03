import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import BrandMark from "@/components/shared/Header/BrandMark";
import ModeToggle from "@/components/shared/Header/ModeToggle";

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="bg-background text-foreground grid min-h-dvh grid-rows-[auto_1fr] lg:grid-rows-[1fr] lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]">
      <aside className="bg-hero-surface text-hero-cream dark:bg-card relative isolate flex min-w-0 flex-col overflow-hidden px-6 py-5 lg:min-h-dvh lg:px-10 lg:py-8">
        <BrandMark className="text-hero-logo pointer-events-none absolute -end-24 -bottom-28 hidden w-[28rem] opacity-[0.055] lg:block" />
        <div className="relative flex items-center justify-between gap-3">
          <Link href="/" className="focus-visible:outline-hero-gold hover:text-hero-gold inline-flex min-h-11 items-center gap-2 rounded-full text-sm focus-visible:outline-2 focus-visible:outline-offset-4">
            <ArrowRight aria-hidden="true" className="size-4" /> بازگشت به سایت
          </Link>
          <ModeToggle className="text-hero-cream hover:bg-hero-cream/10 hover:text-hero-gold dark:hover:bg-hero-cream/10" />
        </div>
        <div className="relative flex flex-1 flex-col items-center justify-center gap-3 py-5 text-center lg:gap-6 lg:py-16">
          <Link href="/" aria-label="آنیماهوم، صفحه اصلی" className="focus-visible:outline-hero-gold flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 lg:flex-col lg:gap-4">
            <BrandMark className="text-hero-logo h-11 w-10 shrink-0 lg:h-24 lg:w-24" />
            <span className="flex flex-col gap-1">
              <span className="text-xl font-bold lg:text-4xl">آنیماهوم</span>
              <span lang="en" dir="ltr" className="text-hero-logo text-[10px] tracking-[0.25em] lg:text-sm">ANIMA HOME</span>
            </span>
          </Link>
          <div className="hidden max-w-sm space-y-4 lg:block">
            <span aria-hidden="true" className="bg-hero-decoration mx-auto block h-[3px] w-8 rounded-full dark:bg-hero-gold" />
            <p className="text-2xl leading-relaxed font-semibold">سه نسل تجربه، یک امضای <span className="text-hero-gold">ماندگار</span></p>
            <p className="text-hero-cream/80 text-sm leading-8">طراحی و اجرای تخصصی کابینت و دکوراسیون داخلی، با اصالت در طراحی و دقت در اجرا.</p>
          </div>
        </div>
        <p className="text-hero-logo relative hidden text-center text-xs lg:block">هنر طراحی، اصالت در اجرا</p>
      </aside>

      <div className="flex min-w-0 flex-col items-center px-6 py-8 md:px-8 lg:py-12">
        <div className="my-auto w-full max-w-[420px] py-2 lg:py-8">{children}</div>
        <nav aria-label="پیوندهای کمکی" className="text-muted-foreground mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs">
          <Link href="/privacy" className="hover:text-primary inline-flex min-h-11 items-center rounded-sm focus-visible:outline-2 focus-visible:outline-ring">حریم خصوصی</Link>
          <Link href="/contact" className="hover:text-primary inline-flex min-h-11 items-center rounded-sm focus-visible:outline-2 focus-visible:outline-ring">ارتباط با ما</Link>
        </nav>
      </div>
    </main>
  );
}
