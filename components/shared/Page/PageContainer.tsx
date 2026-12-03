import type { ReactNode } from "react";
import BreadcrumbSection from "@/components/shared/BreadcrumbSection";
import type { InformationPage } from "@/lib/constants/informationPages";
import { informationPageSchema } from "@/lib/utils/informationPageSeo";
import PageHeading from "./PageHeading";

export default function PageContainer({
  page,
  children,
  mainEntity,
}: {
  page: InformationPage;
  children: ReactNode;
  mainEntity?: unknown;
}) {
  const schema = JSON.stringify(informationPageSchema(page, mainEntity)).replace(/</g, "\\u003c");

  return (
    <div className="mx-auto w-full max-w-6xl px-1 pt-6 pb-4 md:pt-10 md:pb-8 lg:px-2" dir="rtl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
      <BreadcrumbSection items={[{ label: "صفحه اصلی", href: "/" }, { label: page.label }]} />
      <div className="mt-6 md:mt-10">
        <PageHeading page={page} />
      </div>
      <div className="mt-8 md:mt-12">{children}</div>
    </div>
  );
}
