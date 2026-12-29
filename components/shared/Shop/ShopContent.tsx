import { CategoryWithParent, ProductWithRelations } from "@/types";
import ProductCard from "./Product/ProductCard";
import ShopFilters from "./ShopFilters";
import PaginationControls from "../Pagination/PaginationControls";
import ShopHeader from "./ShopHeader";
import EmptyState from "../Page/EmptyState";
import { PackageSearch } from "lucide-react";

type Props = {
  items: ProductWithRelations[];
  categories: CategoryWithParent[];
  totalPages: number;
  currentPage: number;
  totalItems: number;
  currentQuery: string;
};

export default function ShopContent({
  items,
  categories,
  totalPages,
  totalItems,
  currentPage,
  currentQuery,
}: Props) {

  // تبدیل دسته‌بندی‌ها به فرمت مورد نیاز دراپ‌داون
  const categoryOptions = categories.map((c) => ({
    label: c.name,
    value: c.id,
  }));

  return (
    <div className="space-y-8 md:space-y-10">
      <ShopHeader />

      {/* Toolbar */}
      <div className="bg-card border-border flex flex-col gap-4 rounded-2xl border p-4 md:flex-row md:items-center md:justify-between md:p-5">
        <ShopFilters options={categoryOptions} />

        {/* Count */}
        <p className="text-muted-foreground text-sm">
          نمایش{" "}
          <span className="text-foreground font-medium">{items.length}</span> از{" "}
          {totalItems} محصول
        </p>
      </div>

      {/* Grid */}
      {items.length > 0 ? (
        <div className="grid auto-rows-fr grid-cols-1 items-stretch md:auto-rows-auto gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {items.map((item, index) => (
            <ProductCard
              key={item.id}
              product={item}
              priority={index < 2}
              href={`/shop/products/${encodeURIComponent(item.seoSlug)}`}
            />
          ))}
        </div>
      ) : (
        <EmptyState icon={PackageSearch} title="محصولی یافت نشد" description={currentQuery ? `نتیجه‌ای برای «${currentQuery}» پیدا نشد.` : "فیلتر خود را تغییر دهید و دوباره امتحان کنید."} />
      )}

      {/* Pagination (Uncomment when ready) */}
      {totalPages > 1 && (
        <div className="flex justify-center">
          <PaginationControls
            totalPages={totalPages}
            currentPage={currentPage}
            basePath="/shop"
          />
        </div>
      )}
    </div>
  );
}
