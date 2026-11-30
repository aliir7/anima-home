"use client";

import { Category, ProjectWithCategory } from "@/types";
import ItemCard from "../Items/ItemCard";
import PaginationControls from "../Pagination/PaginationControls";
import { useDataFilters } from "@/hooks/useDataFilters";
import FilterDropdown from "../Filters/FilterDropDown";

type ClientWrapperProps = {
  categories: Category[];
  selectedCategory: string;
  currentPage: number;
  totalPages: number;
  basePath: string;
  items: ProjectWithCategory[];
};

function ClientWrapper({
  categories,
  currentPage,
  totalPages,
  basePath,
  items,
}: ClientWrapperProps) {
  const { currentCategory, setFilter } = useDataFilters();

  const categoryOptions = categories.map((c) => ({
    label: c.name,
    value: c.id,
  }));

  return (
    <>
      <div className="bg-card flex flex-col justify-between gap-3 rounded-2xl border px-4 py-4 shadow-sm md:flex-row md:items-center">
        <div className="flex gap-3">
          {/* استفاده مجدد برای دسته‌بندی پروژه‌ها */}
          <FilterDropdown
            title="دسته‌بندی پروژه‌ها"
            placeholder="همه پروژه‌ها"
            options={categoryOptions}
            currentValue={currentCategory}
            onChange={(val) => setFilter("category", val)}
          />
        </div>
      </div>
      {items.length > 0 ? (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {items.map((item, index) => (
          <ItemCard
            key={item.id}
            title={item.title}
            description={item.description!}
            showDescription={true}
            buttonText="مشاهده بیشتر"
            imageUrl={item.images?.[0] || "/images/placeholder.svg"}
            priority={index < 2}
            href={`${basePath}/${item.seoSlug}`}
          />
        ))}
      </div>
      ) : (
        <div className="bg-muted/40 flex min-h-56 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-6 text-center">
          <p className="font-semibold">پروژه‌ای یافت نشد</p>
          <p className="text-muted-foreground text-sm">دسته‌بندی دیگری را انتخاب کنید.</p>
          {currentCategory && <button type="button" className="text-primary min-h-11 cursor-pointer underline underline-offset-4" onClick={() => setFilter("category", null)}>نمایش همه پروژه‌ها</button>}
        </div>
      )}
      {totalPages > 1 && <PaginationControls
        totalPages={totalPages}
        currentPage={currentPage}
        basePath={basePath}
      />}
    </>
  );
}

export default ClientWrapper;
