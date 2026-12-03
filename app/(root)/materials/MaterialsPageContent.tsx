"use client";

import CollectionFrame from "@/components/shared/Page/CollectionFrame";
import EmptyState from "@/components/shared/Page/EmptyState";
import { Layers3 } from "lucide-react";
import ItemCard from "@/components/shared/Items/ItemCard";
import PaginationControls from "@/components/shared/Pagination/PaginationControls";
import { getStorageUrl } from "@/lib/utils/urlUtils";
import { Material } from "@/types";
import { useRouter } from "next/navigation";
import { useState } from "react";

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
  const [page, setPage] = useState(currentPage);
  const router = useRouter();

  // pagination handler
  const onPageChange = (newPage: number) => {
    setPage(newPage);
    router.push(`${basePath}?page=${newPage}`);
  };
  return (
    <CollectionFrame label="متریال" eyebrow="MATERIAL LIBRARY" heading="متریال، جزئیات ماندگار" intro="کاتالوگ متریال و روکش‌ها را بررسی کنید و برای انتخاب رنگ و بافت پروژه خود ایده بگیرید.">
      {materials.length ? <div className="grid auto-rows-fr grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {materials.map((mat, index) => (
          <ItemCard
            key={mat.id}
            title={mat.title}
            description={mat.description ?? ""}
            imageUrl={mat.image || "/images/placeholder.svg"}
            eyebrow="کاتالوگ متریال"
            priority={index < 2}
            href={getStorageUrl(mat.pdfUrl)}
            buttonText="نمایش کاتولوگ"
          />
        ))}
      </div> : <EmptyState icon={Layers3} title="متریالی موجود نیست" description="در حال حاضر کاتالوگی برای نمایش وجود ندارد." />}
      <PaginationControls
        currentPage={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </CollectionFrame>
  );
}

export default MaterialsPageContent;
