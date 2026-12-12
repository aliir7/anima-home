import { cache } from "react";
import { PAGE_SIZE } from "@/lib/constants";
import { getAllProjectCategories } from "@/db/queries/categoriesQueries";
import { getFilteredProjects, getProjectsCount } from "@/db/queries/projectQueries";
import { categoryLandingBySlug, projectCategoryLandings } from "./projectCategoryLandings";

const existingCategories = cache(async () => {
  const result = await getAllProjectCategories();
  if (!result.success || !result.data) throw new Error("Unable to load project categories");
  return result.data;
});

const categoryProjects = cache(async (id: string, page: number) => {
  const result = await getFilteredProjects({ categoryId: id, page, pageSize: PAGE_SIZE });
  if (!result.success || !result.data) throw new Error("Unable to load category projects");
  return result.data.filter((project) => Boolean(project.seoSlug?.trim()));
});

// A published landing must correspond to an existing category and contain linked projects.
export const getEligibleCategoryLanding = cache(async (slug: string) => {
  const landing = categoryLandingBySlug(slug);
  if (!landing) return null;
  const categories = await existingCategories();
  if (!categories.some((category) => category.id === landing.id)) return null;
  const firstPage = await categoryProjects(landing.id, 1);
  return firstPage.length ? { landing, firstPage } : null;
});

export const getCategoryLandingPage = cache(async (slug: string, page: number) => {
  const eligible = await getEligibleCategoryLanding(slug);
  if (!eligible) return null;
  const count = await getProjectsCount(eligible.landing.id);
  if (count < eligible.firstPage.length) throw new Error("Inconsistent project category count");
  const totalPages = Math.ceil(count / PAGE_SIZE);
  if (page > totalPages) return null;
  const items = page === 1 ? eligible.firstPage : await categoryProjects(eligible.landing.id, page);
  return items.length ? { landing: eligible.landing, items, totalPages } : null;
});

export async function getEligibleCategoryLandings() {
  const results = await Promise.all(projectCategoryLandings.map((item) => getEligibleCategoryLanding(item.slug)));
  return results.flatMap((result) => result ? [result.landing] : []);
}
