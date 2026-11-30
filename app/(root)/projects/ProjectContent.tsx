"use client";

import BreadcrumbSection from "@/components/shared/BreadcrumbSection";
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
    <section className="wrapper space-y-6 py-8">
      <BreadcrumbSection
        items={[
          { label: "صفحه اصلی", href: "/" },
          { label: "پروژه‌ها", href: "/projects" },
        ]}
      />
      <div className="space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl">پروژه‌های آنیماهوم</h1>
        <p className="text-muted-foreground text-sm leading-7">نمونه‌هایی از طراحی و اجرای دکوراسیون داخلی توسط تیم آنیماهوم</p>
      </div>

      <ClientWrapper
        categories={categories}
        selectedCategory={selectedCategory}
        currentPage={currentPage}
        totalPages={totalPages}
        basePath="/projects"
        items={projects}
      />
    </section>
  );
}

export default ProjectContent;
