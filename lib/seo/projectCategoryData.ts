import { cache } from "react";
import { PAGE_SIZE } from "@/lib/constants";
import { getFilteredProjects, getProjectsCount, getPublishedProjectCategoryIds } from "@/db/queries/projectQueries";
import { categoryLandingBySlug, projectCategoryLandings } from "./projectCategoryLandings";

// The category foreign key ensures each matching project belongs to an existing category.
// Use one distinct-ID query for navigation and sitemap eligibility.
export const getEligibleCategoryLandings = cache(async () => {
  const categoryIds = new Set(await getPublishedProjectCategoryIds());
  return projectCategoryLandings.filter((landing) => categoryIds.has(landing.id));
});

export const getCategoryLandingPage = cache(async (slug: string, page: number) => {
  const landing = categoryLandingBySlug(slug);
  if (!landing) return null;

  const count = await getProjectsCount(landing.id, undefined, true);
  const totalPages = Math.ceil(count / PAGE_SIZE);
  if (page > totalPages) return null;

  const result = await getFilteredProjects({
    categoryId: landing.id,
    page,
    pageSize: PAGE_SIZE,
    publishedOnly: true,
  });
  if (!result.success) throw new Error("Unable to load category projects");
  return result.data.length ? { landing, items: result.data, totalPages } : null;
});
