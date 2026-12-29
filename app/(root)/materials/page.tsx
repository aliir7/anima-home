import {
  getAllMaterials,
  getMaterialsCount,
} from "@/db/queries/materialsQueries";
import { PAGE_SIZE } from "@/lib/constants";
import CollectionFrame from "@/components/shared/Page/CollectionFrame";
import EmptyState from "@/components/shared/Page/EmptyState";
import { AlertCircle, Layers3 } from "lucide-react";
import { Material } from "@/types";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { collectionMetadata, collectionPath, parseCollectionPage } from "@/lib/utils/collectionSeo";
import MaterialsPageContent from "./MaterialsPageContent";
import { absoluteProjectUrl, breadcrumbSchema, serializeProjectJsonLd } from "@/lib/utils/projectSeo";

export const revalidate = 86400; // 1 day

export async function generateMetadata({ searchParams }: MaterialsPageProps): Promise<Metadata> {
  return collectionMetadata("/materials", "کاتالوگ متریال کابینت و دکوراسیون داخلی", "مشاهده کاتالوگ متریال و روکش‌های مورد استفاده در طراحی کابینت و دکوراسیون داخلی آنیماهوم.", await searchParams, ["id"]);
}

type MaterialsPageProps = {
  searchParams: Promise<{ id?: string; page?: string }>;
};

async function MaterialsPage({ searchParams }: MaterialsPageProps) {
  const params = await searchParams;
  const currentPage = parseCollectionPage(params.page);
  if (currentPage === null || Array.isArray(params.id)) notFound();
  const materialsId = params.id ?? "";
  const [materialsResult, totalCount] = await Promise.all([
    getAllMaterials({ page: currentPage, pageSize: PAGE_SIZE }),
    getMaterialsCount(),
  ]);

  if (!materialsResult.success) {
    return (
      <CollectionFrame label="متریال" eyebrow="MATERIAL LIBRARY" heading="متریال، جزئیات ماندگار" intro="کاتالوگ متریال و روکش‌ها">
        <EmptyState icon={AlertCircle} title="دریافت متریال‌ها انجام نشد" description={String(materialsResult.error)} />
      </CollectionFrame>
    );
  }

  if (materialsResult.success && materialsResult.data.length === 0) {
    if (currentPage > 1) notFound();
    return (
      <CollectionFrame label="متریال" eyebrow="MATERIAL LIBRARY" heading="متریال، جزئیات ماندگار" intro="کاتالوگ متریال و روکش‌ها">
        <EmptyState icon={Layers3} title="متریالی موجود نیست" description="در حال حاضر کاتالوگی برای نمایش وجود ندارد." />
      </CollectionFrame>
    );
  }

  const materials: Material[] = materialsResult.data;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const url = absoluteProjectUrl(collectionPath("/materials", currentPage, { id: materialsId }));
  const schema = [
    breadcrumbSchema([
      { name: "صفحه اصلی", url: absoluteProjectUrl("/") },
      { name: "متریال", url },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      url,
      name: "کاتالوگ متریال آنیما هوم",
      inLanguage: "fa-IR",
      isPartOf: { "@id": `${absoluteProjectUrl("/")}#website` },
      publisher: { "@id": `${absoluteProjectUrl("/")}#organization` },
    },
  ];
  return (
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeProjectJsonLd(schema) }} />
    <MaterialsPageContent
      materials={materials}
      currentPage={currentPage}
      totalPages={totalPages}
      basePath="/materials"
    />
    </>
  );
}

export default MaterialsPage;
