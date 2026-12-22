"use client";

import { Category, ProjectWithCategory } from "@/types";
import ItemCard from "../Items/ItemCard";
import EmptyState from "../Page/EmptyState";
import { Images } from "lucide-react";
import PaginationControls from "../Pagination/PaginationControls";
import { useDataFilters } from "@/hooks/useDataFilters";
import FilterDropdown from "../Filters/FilterDropDown";
import { categoryLandingById, categoryLandingPath } from "@/lib/seo/projectCategoryLandings";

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
      <div className="bg-card border-border flex flex-col justify-between gap-3 rounded-2xl border p-4 md:flex-row md:items-center">
        <div className="flex flex-col gap-3 md:flex-row">
          {/* استفاده مجدد برای دسته‌بندی پروژه‌ها */}
          <FilterDropdown
            className="w-full md:w-auto"
            title="دسته‌بندی پروژه‌ها"
            placeholder="همه پروژه‌ها"
            options={categoryOptions}
            currentValue={currentCategory}
            onChange={(val) => setFilter("category", val)}
          />
        </div>
      </div>
      {items.length > 0 ? (
      <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {items.map((item, index) => {
          if (!item.seoSlug?.trim()) return null;
          const landing = categoryLandingById(item.categoryId);
          return (
          <ItemCard
            key={item.id}
            title={item.title}
            description={item.description!}
            showDescription={true}
            buttonText="مشاهده پروژه"
            eyebrow={item.category?.name || "نمونه‌کار"}
            eyebrowHref={landing ? categoryLandingPath(landing.slug) : undefined}
            imageUrl={item.images?.[0] || "/images/placeholder.svg"}
            priority={index < 2}
            href={`${basePath}/${encodeURIComponent(item.seoSlug)}`}
          />
          );
        })}
      </div>
      ) : (
        <EmptyState icon={Images} title="پروژه‌ای یافت نشد" description="دسته‌بندی دیگری را انتخاب کنید.">
          {currentCategory && <button type="button" className="text-primary min-h-11 cursor-pointer underline underline-offset-4" onClick={() => setFilter("category", null)}>نمایش همه پروژه‌ها</button>}
        </EmptyState>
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
