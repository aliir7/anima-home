import { getAllProjectCategories } from "@/db/queries/categoriesQueries";
import {
  getFilteredProjects,
  getProjectsCount,
} from "@/db/queries/projectQueries";
import { PAGE_SIZE } from "@/lib/constants";
import { getEligibleCategoryLandings } from "@/lib/seo/projectCategoryData";
import {
  collectionMetadata,
  parseCollectionPage,
} from "@/lib/utils/collectionSeo";
import {
  absoluteProjectUrl,
  breadcrumbSchema,
  projectListPath,
  projectPath,
  PROJECTS_DESCRIPTION,
  PROJECTS_TITLE,
  serializeProjectJsonLd,
} from "@/lib/utils/projectSeo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import ProjectContent from "./ProjectContent";

export const revalidate = 3600;

type ProjectPageProps = {
  searchParams: Promise<{
    category?: string | string[];
    page?: string | string[];
  }>;
};

function parseFilters(params: Awaited<ProjectPageProps["searchParams"]>) {
  const page = parseCollectionPage(params.page);
  const category = params.category ?? "";
  if (page === null) return null;
  if (
    typeof category !== "string" ||
    (category &&
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        category,
      ))
  )
    return null;
  return { page, category };
}

const loadProjectList = cache(async (currentPage: number, category: string) => {
  const projectFilters = {
    categoryId: category,
    page: currentPage,
    pageSize: PAGE_SIZE,
    publishedOnly: true,
  };
  // The unfiltered first page is always a valid list, even when empty.
  // Read its cards alongside the filter options and count; validate filtered
  // or later pages before issuing their list query as before.
  const [categoriesRes, totalCount, firstPageProjects] = await Promise.all([
    getAllProjectCategories(),
    getProjectsCount(category, undefined, true),
    currentPage === 1 && !category ? getFilteredProjects(projectFilters) : null,
  ]);
  if (!categoriesRes.success)
    throw new Error("خطا در دریافت دسته‌بندی پروژه‌ها");
  if (category && !categoriesRes.data.some((item) => item.id === category))
    return null;

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  if (currentPage > Math.max(1, totalPages)) return null;
  const projectsRes =
    firstPageProjects ?? (await getFilteredProjects(projectFilters));
  if (!projectsRes.success) throw new Error("خطا در دریافت اطلاعات پروژه‌ها");
  if (currentPage > 1 && projectsRes.data.length === 0) return null;

  return {
    categories: categoriesRes.data,
    projects: projectsRes.data,
    totalPages,
  };
});

export async function generateMetadata({
  searchParams,
}: ProjectPageProps): Promise<Metadata> {
  const params = await searchParams;
  const filters = parseFilters(params);
  if (!filters || !(await loadProjectList(filters.page, filters.category)))
    notFound();
  return collectionMetadata(
    "/projects",
    PROJECTS_TITLE,
    PROJECTS_DESCRIPTION,
    params,
    ["category"],
  );
}

async function ProjectsPage({ searchParams }: ProjectPageProps) {
  const filters = parseFilters(await searchParams);
  if (!filters) notFound();
  const { page: currentPage, category } = filters;
  const [result, eligibleLandings] = await Promise.all([
    loadProjectList(currentPage, category),
    getEligibleCategoryLandings(),
  ]);
  if (!result) notFound();
  const { categories, projects, totalPages } = result;

  const url = absoluteProjectUrl(projectListPath(currentPage, category));
  const items = projects.map((project, index) => ({
    "@type": "ListItem",
    position: (currentPage - 1) * PAGE_SIZE + index + 1,
    url: absoluteProjectUrl(projectPath(project.seoSlug)),
    name: project.title,
  }));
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
      name:
        currentPage > 1
          ? `${PROJECTS_TITLE} - صفحه ${currentPage.toLocaleString("fa-IR")}`
          : PROJECTS_TITLE,
      isPartOf: { "@id": `${absoluteProjectUrl("/")}#website` },
      publisher: { "@id": `${absoluteProjectUrl("/")}#organization` },
      description: PROJECTS_DESCRIPTION,
      inLanguage: "fa-IR",
      ...(items.length
        ? { mainEntity: { "@type": "ItemList", itemListElement: items } }
        : {}),
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeProjectJsonLd(schema) }}
      />
      <ProjectContent
        categories={categories}
        projects={projects}
        eligibleLandings={eligibleLandings}
        currentPage={currentPage}
        totalPages={totalPages}
      />
    </>
  );
}

export default ProjectsPage;
