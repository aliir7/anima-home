import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectContent from "./ProjectContent";
import {
  getFilteredProjects,
  getProjectsCount,
} from "@/db/queries/projectQueries";
import { getAllProjectCategories } from "@/db/queries/categoriesQueries";
import { PAGE_SIZE } from "@/lib/constants";
import {
  absoluteProjectUrl,
  breadcrumbSchema,
  projectListPath,
  projectPath,
  PROJECTS_DESCRIPTION,
  PROJECTS_TITLE,
  serializeProjectJsonLd,
} from "@/lib/utils/projectSeo";

export const revalidate = 3600;

type ProjectPageProps = {
  searchParams: Promise<{ category?: string | string[]; page?: string | string[] }>;
};

function parseFilters(params: Awaited<ProjectPageProps["searchParams"]>) {
  const rawPage = params.page ?? "1";
  const category = params.category ?? "";
  if (typeof rawPage !== "string" || !/^\d+$/.test(rawPage)) return null;
  const page = Number(rawPage);
  if (!Number.isSafeInteger(page) || page < 1 ||
      !Number.isSafeInteger((page - 1) * PAGE_SIZE)) return null;
  if (typeof category !== "string" ||
      (category && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(category))) return null;
  return { page, category };
}

export async function generateMetadata({ searchParams }: ProjectPageProps): Promise<Metadata> {
  const filters = parseFilters(await searchParams);
  if (!filters) return { title: "پروژه‌ها", robots: { index: false, follow: true } };
  const { page, category } = filters;
  const title = page > 1 ? `${PROJECTS_TITLE} - صفحه ${page.toLocaleString("fa-IR")}` : PROJECTS_TITLE;
  const canonical = absoluteProjectUrl(projectListPath(page, category));
  return {
    title,
    description: PROJECTS_DESCRIPTION,
    alternates: { canonical },
    robots: { index: !category, follow: true },
    openGraph: {
      type: "website",
      title,
      description: PROJECTS_DESCRIPTION,
      url: canonical,
      locale: "fa_IR",
      siteName: "آنیما هوم",
    },
    twitter: { card: "summary_large_image", title, description: PROJECTS_DESCRIPTION },
  };
}

async function ProjectsPage({ searchParams }: ProjectPageProps) {
  const filters = parseFilters(await searchParams);
  if (!filters) notFound();
  const { page: currentPage, category } = filters;
  const [categoriesRes, projectsRes, totalCount] = await Promise.all([
    getAllProjectCategories(),
    getFilteredProjects({ categoryId: category, page: currentPage, pageSize: PAGE_SIZE }),
    getProjectsCount(category),
  ]);

  if (!categoriesRes.success || !projectsRes.success) {
    throw new Error("خطا در دریافت اطلاعات پروژه‌ها");
  }
  if (category && !categoriesRes.data.some((item) => item.id === category)) notFound();

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  if (currentPage > 1 && projectsRes.data.length === 0) notFound();

  const url = absoluteProjectUrl(projectListPath(currentPage, category));
  const items = projectsRes.data.flatMap((project, index) =>
    project.seoSlug ? [{
      "@type": "ListItem",
      position: (currentPage - 1) * PAGE_SIZE + index + 1,
      url: absoluteProjectUrl(projectPath(project.seoSlug)),
      name: project.title,
    }] : [],
  );
  const schema = [
    breadcrumbSchema([
      { name: "صفحه اصلی", url: absoluteProjectUrl("/") },
      { name: "پروژه‌ها", url },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      url,
      name: PROJECTS_TITLE,
      description: PROJECTS_DESCRIPTION,
      inLanguage: "fa-IR",
      ...(items.length ? { mainEntity: { "@type": "ItemList", itemListElement: items } } : {}),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeProjectJsonLd(schema) }} />
      <ProjectContent
        categories={categoriesRes.data}
        projects={projectsRes.data}
        selectedCategory={category}
        currentPage={currentPage}
        totalPages={totalPages}
      />
    </>
  );
}

export default ProjectsPage;
