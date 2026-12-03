import type { InformationPage } from "@/lib/constants/informationPages";

export default function PageHeading({ page }: { page: Pick<InformationPage, "eyebrow" | "heading" | "intro"> }) {
  return (
    <header className="mx-auto max-w-2xl space-y-3 text-center">
      <span aria-hidden="true" className="bg-hero-decoration dark:bg-hero-gold mx-auto block h-[3px] w-8 rounded-full" />
      <p lang="en" dir="ltr" className="text-ring text-xs font-medium tracking-widest">
        {page.eyebrow}
      </p>
      <h1 className="text-foreground text-[clamp(1.75rem,4vw,2.5rem)] leading-relaxed font-bold">
        {page.heading}
      </h1>
      <p className="text-muted-foreground text-sm leading-7 md:text-base md:leading-8">
        {page.intro}
      </p>
    </header>
  );
}
