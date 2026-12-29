import { ROOT_URL } from "@/lib/constants";
import { getStorageUrl } from "@/lib/utils/urlUtils";

export const PROJECTS_TITLE = "پروژه‌های کابینت و دکوراسیون داخلی";
export const PROJECTS_DESCRIPTION =
  "پروژه‌های اجراشده آنیما هوم در طراحی و اجرای کابینت، کمد دیواری و دکوراسیون داخلی را همراه تصاویر پروژه‌ها مشاهده کنید.";

export function projectPath(slug: string) {
  return `/projects/${encodeURIComponent(slug)}`;
}

export function projectListPath(page = 1, category = "") {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/projects?${query}` : "/projects";
}

export function absoluteProjectUrl(path: string) {
  return new URL(path, ROOT_URL).href;
}

export function projectDescription(title: string, description?: string | null) {
  const text = description?.replace(/\s+/gu, " ").trim() ||
    `تصاویر و جزئیات پروژه «${title}» از تیم طراحی و اجرای دکوراسیون داخلی آنیماهوم.`;
  if (text.length <= 160) return text;
  const prefix = text.slice(0, 157);
  const boundary = prefix.lastIndexOf(" ");
  return `${boundary > 100 ? prefix.slice(0, boundary) : prefix}…`;
}

export function projectImageUrl(path: string): string | undefined {
  const src = getStorageUrl(path);
  if (!src) return undefined;
  try {
    const url = new URL(src, ROOT_URL);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {
    return undefined;
  }
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function serializeProjectJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

// Normalize existing brand prefixes/suffixes without touching stored titles or visible headings.
export function brandedSeoTitle(title: string) {
  const brand = /^(?:آنیما[\s\u200c-]*هوم|anima[\s-]*home)$/iu;
  const parts = title.split(/\s*\|\s*/u).map((part) => part.trim()).filter((part) => part && !brand.test(part));
  return [...parts, "آنیما هوم"].join(" | ");
}

export function projectMetadataText(project: {
  title: string;
  description?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
}) {
  return {
    title: brandedSeoTitle(project.metaTitle?.trim() || project.title),
    description: project.metaDescription?.trim() || projectDescription(project.title, project.description),
  };
}

type Gallery = { images: string[]; coverImage?: string | null };

export function projectCover({ images, coverImage }: Gallery) {
  return coverImage && images.includes(coverImage) ? coverImage : images[0];
}

// Only sharing previews and structured data use this order. The gallery stays intact.
export function projectPreviewImages(project: Gallery) {
  const cover = projectCover(project);
  if (!cover || project.images[0] === cover) return project.images;
  return [cover, ...project.images.filter((image) => image !== cover)];
}
