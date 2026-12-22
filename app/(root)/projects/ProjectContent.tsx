import Link from "next/link";
import { categoryLandingPath, type ProjectCategoryLanding } from "@/lib/seo/projectCategoryLandings";
import CollectionFrame from "@/components/shared/Page/CollectionFrame";
import ClientWrapper from "@/components/shared/Wrapper/ClientWrapper";
import { Category, ProjectWithCategory } from "@/types";

type ProjectContentProps = {
  categories: Category[];
  eligibleLandings: ProjectCategoryLanding[];
  projects: ProjectWithCategory[];
  selectedCategory: string;
  currentPage: number;
  totalPages: number;
};

function ProjectContent({
  categories,
  eligibleLandings,
  projects,
  selectedCategory,
  currentPage,
  totalPages,
}: ProjectContentProps) {
  return (
    <CollectionFrame label="پروژه‌ها" eyebrow="SELECTED PROJECTS" heading={currentPage > 1 ? `پروژه‌های آنیماهوم؛ از ایده تا واقعیت - صفحه ${currentPage.toLocaleString("fa-IR")}` : "پروژه‌های آنیماهوم؛ از ایده تا واقعیت"} intro="نمونه‌هایی از طراحی و اجرای کابینت و دکوراسیون داخلی توسط تیم آنیماهوم.">
      {eligibleLandings.length > 0 && (
        <nav aria-label="دسته‌بندی پروژه‌ها" className="space-y-3">
          <h2 className="text-foreground font-semibold">پروژه‌ها بر اساس نوع طراحی</h2>
          <ul className="flex flex-wrap gap-2">
            {eligibleLandings.map((landing) => (
              <li key={landing.id}>
                <Link
                  href={categoryLandingPath(landing.slug)}
                  className="bg-card border-border text-primary hover:border-primary focus-visible:outline-ring inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium focus-visible:outline-2"
                >
                  {landing.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <ClientWrapper
        categories={categories}
        selectedCategory={selectedCategory}
        currentPage={currentPage}
        totalPages={totalPages}
        basePath="/projects"
        items={projects}
      />
    </CollectionFrame>
  );
}

export default ProjectContent;
