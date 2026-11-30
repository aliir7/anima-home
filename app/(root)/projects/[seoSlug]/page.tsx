import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import BreadcrumbSection from "@/components/shared/BreadcrumbSection";
import ImageGallery from "@/components/shared/ImageGallery";
import VideoPlayer from "@/components/shared/VideoPlayer";
import { getProjectBySeoSlug } from "@/db/queries/projectQueries";
import {
  absoluteProjectUrl,
  breadcrumbSchema,
  projectDescription,
  projectImageUrl,
  projectPath,
  serializeProjectJsonLd,
} from "@/lib/utils/projectSeo";

export const revalidate = 3600;

type ProjectDetailsPageProps = {
  params: Promise<{ seoSlug: string }>;
};

export async function generateMetadata({ params }: ProjectDetailsPageProps): Promise<Metadata> {
  const { seoSlug } = await params;
  const res = await getProjectBySeoSlug(seoSlug);
  if (!res.success || !res.data) {
    return { title: "پروژه پیدا نشد", robots: { index: false, follow: true } };
  }

  const project = res.data;
  const canonical = absoluteProjectUrl(projectPath(project.seoSlug || seoSlug));
  const description = projectDescription(project.title, project.description);
  const firstImage = project.images.map(projectImageUrl).find(Boolean);

  return {
    title: project.title,
    description,
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      title: project.title,
      description,
      url: canonical,
      locale: "fa_IR",
      siteName: "آنیما هوم",
      ...(firstImage ? { images: [{ url: firstImage, alt: project.title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description,
      ...(firstImage ? { images: [firstImage] } : {}),
    },
  };
}

async function ProjectDetailsPage({ params }: ProjectDetailsPageProps) {
  const { seoSlug } = await params;
  const res = await getProjectBySeoSlug(seoSlug);
  if (!res.success || !res.data) notFound();

  const project = res.data;
  const projectVideos = project.videos ?? [];
  const hasImages = project.images.length > 0;
  const hasVideos = projectVideos.length > 0;
  const canonical = absoluteProjectUrl(projectPath(project.seoSlug || seoSlug));
  const images = project.images.map(projectImageUrl).filter((url): url is string => Boolean(url));
  const description = project.description?.trim() || projectDescription(project.title);
  const schema = [
    breadcrumbSchema([
      { name: "صفحه اصلی", url: absoluteProjectUrl("/") },
      { name: "پروژه‌ها", url: absoluteProjectUrl("/projects") },
      { name: project.title, url: canonical },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${canonical}#webpage`,
      url: canonical,
      name: project.title,
      description,
      inLanguage: "fa-IR",
      mainEntity: {
        "@type": "CreativeWork",
        "@id": `${canonical}#project`,
        name: project.title,
        description,
        url: canonical,
        ...(images.length ? { image: images } : {}),
        creator: { "@type": "Organization", name: "آنیما هوم", url: absoluteProjectUrl("/") },
      },
    },
  ];

  return (
    <article className="wrapper space-y-10 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeProjectJsonLd(schema) }} />
      <BreadcrumbSection
        items={[
          { label: "صفحه اصلی", href: "/" },
          { label: "پروژه‌ها", href: "/projects" },
          { label: project.title },
        ]}
      />

      <header className="space-y-6 text-right">
        <h1 className="text-primary pt-2 text-2xl leading-relaxed font-bold md:text-3xl">
          {project.title}
        </h1>
        {project.description && (
          <p className="text-muted-foreground max-w-4xl whitespace-pre-line leading-8">
            {project.description}
          </p>
        )}
      </header>

      {hasImages && (
        <section aria-labelledby="project-gallery-heading" className="space-y-6">
          <h2 id="project-gallery-heading" className="text-right text-xl font-semibold">گالری تصاویر</h2>
          <ImageGallery images={project.images} title={project.title} />
        </section>
      )}

      {hasImages && hasVideos && <hr className="border-dashed border-border" />}

      {hasVideos && (
        <section aria-labelledby="project-video-heading" className="space-y-6">
          <h2 id="project-video-heading" className="text-right text-xl font-semibold">ویدیو پروژه</h2>
          <VideoPlayer src={projectVideos} />
        </section>
      )}

      <nav aria-label="لینک‌های مرتبط با پروژه" className="flex flex-wrap gap-3 border-t pt-6">
        <Link href="/projects" className="text-primary rounded-full border px-5 py-3 text-sm font-medium hover:bg-muted">
          مشاهده سایر نمونه‌کارها
        </Link>
        <Link href="/contact" className="bg-primary text-primary-foreground rounded-full px-5 py-3 text-sm font-medium hover:opacity-90">
          دریافت مشاوره طراحی و اجرا
        </Link>
      </nav>
    </article>
  );
}

export default ProjectDetailsPage;
