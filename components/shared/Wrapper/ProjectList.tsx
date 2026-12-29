import { projectCover } from "@/lib/utils/projectSeo";
import { Category, ProjectWithCategory } from "@/types";
import ItemCard from "../Items/ItemCard";
import EmptyState from "../Page/EmptyState";
import { Images } from "lucide-react";
import PaginationControls from "../Pagination/PaginationControls";
import { ProjectFilters, ResetProjectFilter } from "./ProjectFilters";
import { categoryLandingById, categoryLandingPath } from "@/lib/seo/projectCategoryLandings";

type ProjectListProps = {
  categories: Category[];
  currentPage: number;
  totalPages: number;
  basePath: string;
  items: ProjectWithCategory[];
};

function ProjectList({
  categories,
  currentPage,
  totalPages,
  basePath,
  items,
}: ProjectListProps) {
  const categoryOptions = categories.map((c) => ({
    label: c.name,
    value: c.id,
  }));

  return (
    <>
      <ProjectFilters options={categoryOptions} />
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
            imageUrl={projectCover(item) || "/images/placeholder.svg"}
            priority={index < 2}
            href={`${basePath}/${encodeURIComponent(item.seoSlug)}`}
          />
          );
        })}
      </div>
      ) : (
        <EmptyState icon={Images} title="پروژه‌ای یافت نشد" description="دسته‌بندی دیگری را انتخاب کنید.">
          <ResetProjectFilter />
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

export default ProjectList;
