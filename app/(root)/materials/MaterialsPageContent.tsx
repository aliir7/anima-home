"use client";

import CollectionFrame from "@/components/shared/Page/CollectionFrame";
import ItemCard from "@/components/shared/Items/ItemCard";
import PaginationControls from "@/components/shared/Pagination/PaginationControls";
import { getStorageUrl } from "@/lib/utils/urlUtils";
import { Material } from "@/types";

type MaterialsPageContent = {
  materials: Material[];
  currentPage: number;
  totalPages: number;
  basePath?: string;
};

function MaterialsPageContent({
  materials,
  currentPage,
  totalPages,
  basePath,
}: MaterialsPageContent) {
  return (
    <CollectionFrame label="متریال" eyebrow="MATERIAL LIBRARY" heading="متریال، جزئیات ماندگار" intro="کاتالوگ متریال و روکش‌ها را بررسی کنید و برای انتخاب رنگ و بافت پروژه خود ایده بگیرید.">
      <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {materials.map((mat, index) => (
          <ItemCard
            key={mat.id}
            title={mat.title}
            description={mat.description ?? ""}
            imageUrl={mat.image || "/images/placeholder.svg"}
            eyebrow="کاتالوگ متریال"
            priority={index === 0}
            href={getStorageUrl(mat.pdfUrl)}
            buttonText="نمایش کاتولوگ"
          />
        ))}
      </div>
      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        basePath={basePath ?? "/materials"}
      />
    </CollectionFrame>
  );
}

export default MaterialsPageContent;
