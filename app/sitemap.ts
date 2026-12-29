import type { MetadataRoute } from "next";
import { db } from "@/db";
import { products, projects, productVariants } from "@/db/schema";
import { and, eq, exists } from "drizzle-orm";
import { absoluteProjectUrl, projectPath } from "@/lib/utils/projectSeo";
import { getEligibleCategoryLandings } from "@/lib/seo/projectCategoryData";
import { categoryLandingPath } from "@/lib/seo/projectCategoryLandings";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [allProjects, allProducts, categoryLandings] = await Promise.all([
    db.select({ seoSlug: projects.seoSlug }).from(projects).where(eq(projects.deletionStatus, "active")),
    db.select({ seoSlug: products.seoSlug }).from(products).where(and(
      eq(products.deletionStatus, "active"),
      eq(products.isIndexable, true),
      eq(products.isActive, true),
      exists(db.select({ id: productVariants.id }).from(productVariants).where(eq(productVariants.productId, products.id))),
    )),
    getEligibleCategoryLandings(),
  ]);

  const paths = [
    "/", "/projects", "/shop", "/materials", "/about", "/privacy", "/terms", "/contact", "/faq",
    ...categoryLandings.map((item) => categoryLandingPath(item.slug)),
    ...allProjects.filter((p) => Boolean(p.seoSlug?.trim())).map((p) => projectPath(p.seoSlug)),
    ...allProducts.filter((p) => Boolean(p.seoSlug?.trim())).map((p) => `/shop/products/${encodeURIComponent(p.seoSlug)}`),
  ];

  // Omit lastModified until actual content modification dates are available.
  return [...new Set(paths.map(absoluteProjectUrl))].map((url) => ({ url }));
}
