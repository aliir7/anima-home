import type { ReactNode } from "react";
import Link from "next/link";
import { publicRoutes } from "@/lib/constants";
import type { InformationPage } from "@/lib/constants/informationPages";
import TableOfContents from "./TableOfContents";

export type LegalSection = { id: string; title: string; content: ReactNode };

export default function LegalDocument({
  introduction,
  sections,
  related,
}: {
  introduction: ReactNode;
  sections: readonly LegalSection[];
  related: Pick<InformationPage, "path" | "label">;
}) {
  return (
    <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,2.2fr)] lg:gap-8">
      <TableOfContents items={sections} />
      <article className="bg-card text-muted-foreground border-border min-w-0 space-y-7 rounded-2xl border p-5 text-base leading-8 md:p-8">
        <div className="bg-muted text-foreground rounded-xl p-4 leading-8">{introduction}</div>
        {sections.map(({ id, title, content }) => (
          <section key={id} id={id} aria-labelledby={`${id}-heading`} className="border-border scroll-mt-8 space-y-3 border-b pb-6 last:border-b-0">
            <h2 id={`${id}-heading`} className="text-foreground text-lg leading-relaxed font-semibold md:text-xl">
              {title}
            </h2>
            <div className="space-y-3 [&_ul]:list-outside [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:ps-5">
              {content}
            </div>
          </section>
        ))}
        <div className="bg-secondary text-secondary-foreground space-y-3 rounded-xl p-4 text-sm">
          <p>برای پرسش یا ثبت درخواست، از طریق راه‌های ارتباطی آنیماهوم با ما در ارتباط باشید.</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href={publicRoutes.contact.href} className="font-semibold underline underline-offset-4">تماس با ما</Link>
            <Link href={related.path} className="font-semibold underline underline-offset-4">{related.label}</Link>
          </div>
        </div>
      </article>
    </div>
  );
}
