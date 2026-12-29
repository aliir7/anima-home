import { Button } from "@/components/ui/button";
import { publicRoutes } from "@/lib/constants";
import { ArrowLeft, Headset, Images, Video } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import BreadcrumbSection from "@/components/shared/BreadcrumbSection";
import ImageGallery from "@/components/shared/ImageGallery";
import VideoPlayer from "@/components/shared/VideoPlayer";
import { getProjectBySlug } from "@/db/queries/projectQueries";
import {
  categoryLandingById,
  categoryLandingPath,
} from "@/lib/seo/projectCategoryLandings";
import {
  absoluteProjectUrl,
  breadcrumbSchema,
  projectDescription,
  projectImageUrl,
  projectMetadataText,
  projectPath,
  projectPreviewImages,
  serializeProjectJsonLd,
} from "@/lib/utils/projectSeo";

export const revalidate = 3600;

type ProjectDetailsPageProps = {
  params: Promise<{ seoSlug: string }>;
};

export async function generateMetadata({
  params,
}: ProjectDetailsPageProps): Promise<Metadata> {
  const { seoSlug } = await params;
  const res = await getProjectBySlug(seoSlug);
  if (!res.success) notFound();

  const project = res.data;
  const canonicalSlug = project.seoSlug;
  if (!canonicalSlug?.trim()) notFound();
  if (canonicalSlug !== seoSlug) permanentRedirect(projectPath(canonicalSlug));
  const canonical = absoluteProjectUrl(projectPath(canonicalSlug));
  const { title, description } = projectMetadataText(project);
  const firstImage = projectPreviewImages(project)
    .map(projectImageUrl)
    .find(Boolean);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonical,
      locale: "fa_IR",
      siteName: "آنیما هوم",
      ...(firstImage
        ? { images: [{ url: firstImage, alt: project.title }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(firstImage ? { images: [firstImage] } : {}),
    },
  };
}

async function ProjectDetailsPage({ params }: ProjectDetailsPageProps) {
  const { seoSlug } = await params;
  const res = await getProjectBySlug(seoSlug);
  if (!res.success) notFound();

  const project = res.data;
  const canonicalSlug = project.seoSlug;
  if (!canonicalSlug?.trim()) notFound();
  if (canonicalSlug !== seoSlug) permanentRedirect(projectPath(canonicalSlug));
  const categoryLanding = categoryLandingById(project.categoryId);
  const categoryHref = categoryLanding
    ? categoryLandingPath(categoryLanding.slug)
    : undefined;
  const projectVideos = project.videos ?? [];
  const hasImages = project.images.length > 0;
  const hasVideos = projectVideos.length > 0;
  const canonical = absoluteProjectUrl(projectPath(canonicalSlug));
  const images = projectPreviewImages(project)
    .map(projectImageUrl)
    .filter((url): url is string => Boolean(url));
  const description =
    project.description?.trim() || projectDescription(project.title);
  const schema = [
    breadcrumbSchema([
      { name: "صفحه اصلی", url: absoluteProjectUrl("/") },
      { name: "پروژه‌ها", url: absoluteProjectUrl("/projects") },
      ...(categoryLanding && categoryHref
        ? [
            {
              name: categoryLanding.label,
              url: absoluteProjectUrl(categoryHref),
            },
          ]
        : []),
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
      publisher: { "@id": `${absoluteProjectUrl("/")}#organization` },
      isPartOf: [
        { "@id": `${absoluteProjectUrl("/")}#website` },
        ...(categoryHref
          ? [{ "@id": `${absoluteProjectUrl(categoryHref)}#webpage` }]
          : []),
      ],
      mainEntity: {
        "@type": "CreativeWork",
        "@id": `${canonical}#project`,
        name: project.title,
        description,
        url: canonical,
        ...(images.length ? { image: images } : {}),
        creator: { "@id": `${absoluteProjectUrl("/")}#organization` },
        ...(categoryHref
          ? { about: { "@id": `${absoluteProjectUrl(categoryHref)}#service` } }
          : {}),
      },
    },
  ];

  return (
    <article className="mx-auto w-full max-w-6xl space-y-8 px-1 pt-6 pb-4 md:space-y-12 md:pt-10 md:pb-8 lg:px-2">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeProjectJsonLd(schema) }}
      />
      <BreadcrumbSection
        items={[
          { label: "صفحه اصلی", href: "/" },
          { label: "پروژه‌ها", href: publicRoutes.projects.href },
          ...(categoryLanding && categoryHref
            ? [{ label: categoryLanding.label, href: categoryHref }]
            : []),
          { label: project.title },
        ]}
      />

      <header className="mx-auto max-w-3xl space-y-3 text-center">
        <span
          aria-hidden="true"
          className="bg-hero-decoration dark:bg-hero-gold mx-auto block h-0.75 w-8 rounded-full"
        />
        <p
          lang="en"
          dir="ltr"
          className="text-ring text-xs font-medium tracking-widest"
        >
          PROJECT SHOWCASE
        </p>
        <h1 className="text-foreground text-[clamp(1.75rem,4vw,2.5rem)] leading-relaxed font-bold">
          {project.title}
        </h1>
      </header>

      {hasImages && (
        <section
          aria-labelledby="project-gallery-heading"
          className="space-y-4 md:space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="project-gallery-heading"
              className="text-foreground flex items-center gap-2 text-lg font-semibold md:text-xl"
            >
              <Images aria-hidden="true" className="text-ring size-5" /> گالری
              تصاویر
            </h2>
            <p className="text-muted-foreground text-xs md:text-sm">
              برای نمایش بزرگ‌تر، تصویر را انتخاب کنید.
            </p>
          </div>
          <ImageGallery images={project.images} title={project.title} />
        </section>
      )}

      {project.description && (
        <section
          aria-labelledby="project-description-heading"
          className="bg-card border-border rounded-2xl border p-5 md:rounded-3xl md:p-8"
        >
          <div className="mx-auto max-w-3xl space-y-4">
            <h2
              id="project-description-heading"
              className="text-foreground text-xl font-bold"
            >
              درباره این پروژه
            </h2>
            <p className="text-muted-foreground text-justify text-base leading-8 whitespace-pre-line md:leading-9">
              {project.description}
            </p>
          </div>
        </section>
      )}

      {hasVideos && (
        <section
          aria-labelledby="project-video-heading"
          className="space-y-4 md:space-y-5"
        >
          <h2
            id="project-video-heading"
            className="text-foreground flex items-center gap-2 text-lg font-semibold md:text-xl"
          >
            <Video aria-hidden="true" className="text-ring size-5" /> ویدیوی
            پروژه
          </h2>
          <VideoPlayer src={projectVideos} />
        </section>
      )}

      <nav
        aria-label="لینک‌های مرتبط با پروژه"
        className="bg-hero-surface text-hero-cream flex flex-col items-start gap-5 rounded-2xl p-5 md:rounded-3xl md:p-8 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="space-y-2">
          <Headset aria-hidden="true" className="text-hero-gold size-7" />
          <h2 className="text-lg font-semibold md:text-xl">
            برای فضای خود ایده‌ای دارید؟
          </h2>
          <p className="text-hero-cream/85 text-sm leading-7">
            برای بررسی نیازها و هماهنگی مشاوره طراحی و اجرا با ما در ارتباط
            باشید.
          </p>
        </div>
        <div className="flex w-full shrink-0 flex-col gap-3 md:w-auto md:flex-row">
          <Button
            asChild
            className="bg-hero-cta text-hero-cart-ink hover:bg-hero-cta-hover min-h-11 rounded-full px-5"
          >
            <Link href={publicRoutes.contact.href}>
              دریافت مشاوره <ArrowLeft aria-hidden="true" />
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            className="text-hero-cream border-hero-cream/30 hover:bg-hero-cream/10 hover:text-hero-cream dark:hover:bg-hero-cream/10 min-h-11 rounded-full border px-5"
          >
            <Link href={categoryHref ?? publicRoutes.projects.href}>
              سایر نمونه‌کارها
            </Link>
          </Button>
        </div>
      </nav>
    </article>
  );
}

export default ProjectDetailsPage;
