import type { Metadata } from "next";
import { ROOT_URL, PAGE_SIZE } from "@/lib/constants";
import openGraphImg from "@/public/opengraph-image.png";

type Query = Record<string, string | string[] | undefined>;

export function parseCollectionPage(raw: Query["page"]): number | null {
  if (raw === undefined) return 1;
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) return null;
  const page = Number(raw);
  return Number.isSafeInteger(page) && page >= 1 && Number.isSafeInteger((page - 1) * PAGE_SIZE) ? page : null;
}

export function collectionPath(path: string, page: number, filters: Query = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (typeof value === "string" && value) params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export function collectionMetadata(path: string, title: string, description: string, params: Query, keys: string[]): Metadata {
  const page = parseCollectionPage(params.page);
  const filters = Object.fromEntries(keys.map((key) => [key, params[key]]));
  const filtered = Object.values(filters).some(Boolean);
  const invalid = page === null || Object.values(filters).some(Array.isArray);
  const canonical = new URL(collectionPath(path, page ?? 1, filters), ROOT_URL).href;
  const name = page && page > 1 ? `${title} - صفحه ${page.toLocaleString("fa-IR")}` : title;
  const socialTitle = `${name} | آنیما هوم`;
  const image = new URL(openGraphImg.src, ROOT_URL).href;
  return {
    title: name,
    description,
    alternates: { canonical },
    robots: { index: !filtered && !invalid, follow: true },
    openGraph: { type: "website", title: { absolute: socialTitle }, description, url: canonical, siteName: "آنیما هوم", locale: "fa_IR", images: [{ url: image, width: 1200, height: 630, alt: "آنیما هوم" }] },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [image] },
  };
}
