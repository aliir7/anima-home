import Link from "next/link";
import BrandMark from "./BrandMark";

export default function Logo() {
  return (
    <Link
      href="/"
      aria-label="آنیماهوم ANIMA HOME، صفحه اصلی"
      className="text-hero-cream focus-visible:outline-hero-gold flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 md:flex-col md:gap-0.5"
    >
      <BrandMark className="text-hero-logo h-8 w-8 shrink-0 md:h-7 md:w-10" />
      <span className="text-lg font-bold md:hidden">آنیماهوم</span>
      <span
        lang="en"
        dir="ltr"
        className="hidden text-xs font-medium tracking-[0.3em] md:block xl:text-sm"
      >
        ANIMA HOME
      </span>
    </Link>
  );
}
