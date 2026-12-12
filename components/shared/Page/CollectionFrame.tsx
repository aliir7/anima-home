import type { ReactNode } from "react";
import BreadcrumbSection from "@/components/shared/BreadcrumbSection";
import PageHeading, { type PageHeadingContent } from "./PageHeading";

type CollectionFrameProps = PageHeadingContent & {
  label: string;
  children: ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
};

export default function CollectionFrame({
  label, eyebrow, heading, intro, children, breadcrumbs,
}: CollectionFrameProps) {
  return (
    <section className="mx-auto w-full max-w-6xl px-1 pt-6 pb-4 md:pt-10 md:pb-8 lg:px-2">
      <BreadcrumbSection items={breadcrumbs ?? [{ label: "صفحه اصلی", href: "/" }, { label }]} />
      <div className="mt-6 md:mt-10">
        <PageHeading page={{ eyebrow, heading, intro }} />
      </div>
      <div className="mt-8 space-y-6 md:mt-12 md:space-y-8">{children}</div>
    </section>
  );
}
