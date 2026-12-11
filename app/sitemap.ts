import type { MetadataRoute } from "next";
import { db } from "@/db";
import { products, projects } from "@/db/schema";
import { absoluteProjectUrl, projectPath } from "@/lib/utils/projectSeo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const allProjects = await db.select({ seoSlug: projects.seoSlug }).from(projects);
  const allProducts = await db.select({ seoSlug: products.seoSlug }).from(products);

  const paths = [
    "/", "/projects", "/shop", "/materials", "/about", "/privacy", "/terms", "/contact", "/faq",
    ...allProjects.filter((p) => Boolean(p.seoSlug?.trim())).map((p) => projectPath(p.seoSlug)),
    ...allProducts.filter((p) => Boolean(p.seoSlug?.trim())).map((p) => `/shop/products/${encodeURIComponent(p.seoSlug)}`),
  ];

  // Omit lastModified until actual content modification dates are available.
  return [...new Set(paths.map(absoluteProjectUrl))].map((url) => ({ url }));
}
