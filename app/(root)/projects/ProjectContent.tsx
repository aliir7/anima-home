"use client";

import CollectionFrame from "@/components/shared/Page/CollectionFrame";
import ClientWrapper from "@/components/shared/Wrapper/ClientWrapper";
import { Category, ProjectWithCategory } from "@/types";

type ProjectContentProps = {
  categories: Category[];
  projects: ProjectWithCategory[];
  selectedCategory: string;
  currentPage: number;
  totalPages: number;
};

function ProjectContent({
  categories,
  projects,
  selectedCategory,
  currentPage,
  totalPages,
}: ProjectContentProps) {
  return (
    <CollectionFrame label="پروژه‌ها" eyebrow="SELECTED PROJECTS" heading="پروژه‌های آنیماهوم؛ از ایده تا واقعیت" intro="نمونه‌هایی از طراحی و اجرای کابینت و دکوراسیون داخلی توسط تیم آنیماهوم.">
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
