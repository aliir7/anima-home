import {
  getAllMaterials,
  getMaterialsCount,
} from "@/db/queries/materialsQueries";
import { PAGE_SIZE } from "@/lib/constants";
import CollectionFrame from "@/components/shared/Page/CollectionFrame";
import EmptyState from "@/components/shared/Page/EmptyState";
import { AlertCircle, Layers3 } from "lucide-react";
import { Material } from "@/types";
import { Metadata } from "next";
import MaterialsPageContent from "./MaterialsPageContent";
import { absoluteProjectUrl, serializeProjectJsonLd } from "@/lib/utils/projectSeo";

export const revalidate = 86400; // 1 day

export const metadata: Metadata = {
  title: "کاتالوگ متریال",
  description: "مشاهده کاتالوگ متریال و روکش‌های مورد استفاده در طراحی کابینت و دکوراسیون داخلی آنیماهوم.",
};

type MaterialsPageProps = {
  searchParams: Promise<{ id?: string; page?: string }>;
};

async function MaterialsPage({ searchParams }: MaterialsPageProps) {
  const page = (await searchParams)?.page ?? 1;
  const currentPage = Number(page);
  const materialsId = (await searchParams).id ?? "";
  const [materialsResult, totalCount] = await Promise.all([
    getAllMaterials({ page: currentPage, pageSize: PAGE_SIZE }),
    getMaterialsCount(materialsId),
  ]);

  if (!materialsResult.success) {
    return (
      <CollectionFrame label="متریال" eyebrow="MATERIAL LIBRARY" heading="متریال، جزئیات ماندگار" intro="کاتالوگ متریال و روکش‌ها">
        <EmptyState icon={AlertCircle} title="دریافت متریال‌ها انجام نشد" description={String(materialsResult.error)} />
      </CollectionFrame>
    );
  }

  if (materialsResult.success && materialsResult.data.length === 0) {
    return (
      <CollectionFrame label="متریال" eyebrow="MATERIAL LIBRARY" heading="متریال، جزئیات ماندگار" intro="کاتالوگ متریال و روکش‌ها">
        <EmptyState icon={Layers3} title="متریالی موجود نیست" description="در حال حاضر کاتالوگی برای نمایش وجود ندارد." />
      </CollectionFrame>
    );
  }

  const materials: Material[] = materialsResult.data;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const url = absoluteProjectUrl(currentPage > 1 ? `/materials?page=${currentPage}` : "/materials");
  const schema = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${url}#webpage`, url, name: "کاتالوگ متریال آنیما هوم", inLanguage: "fa-IR" };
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
