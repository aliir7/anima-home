import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CollectionFrame from "@/components/shared/Page/CollectionFrame";
import ItemCard from "@/components/shared/Items/ItemCard";
import PaginationControls from "@/components/shared/Pagination/PaginationControls";
import { PAGE_SIZE } from "@/lib/constants";
import { collectionMetadata, parseCollectionPage } from "@/lib/utils/collectionSeo";
import { absoluteProjectUrl, breadcrumbSchema, projectCover, projectPath, serializeProjectJsonLd } from "@/lib/utils/projectSeo";
import { categoryLandingPath } from "@/lib/seo/projectCategoryLandings";
import { getCategoryLandingPage } from "@/lib/seo/projectCategoryData";

export const revalidate = 3600;

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

async function resolvePage({ params, searchParams }: PageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const page = parseCollectionPage(query.page);
  if (page === null) return null;
  const data = await getCategoryLandingPage(slug, page);
  return data ? { ...data, page, query } : null;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const result = await resolvePage(props);
  if (!result) notFound();
  const { landing, query } = result;
  return collectionMetadata(categoryLandingPath(landing.slug), landing.seoTitle, landing.description, query, []);
}

export default async function CategoryPage(props: PageProps) {
  const result = await resolvePage(props);
  if (!result) notFound();
  const { landing, items, page, totalPages } = result;
  const basePath = categoryLandingPath(landing.slug);
  const url = absoluteProjectUrl(categoryLandingPath(landing.slug, page));
  const heading = page > 1 ? `${landing.title} - صفحه ${page.toLocaleString("fa-IR")}` : landing.title;
  const breadcrumbs = [
    { label: "صفحه اصلی", href: "/" },
    { label: "پروژه‌ها", href: "/projects" },
    ...(page > 1
      ? [{ label: landing.label, href: basePath }, { label: `صفحه ${page.toLocaleString("fa-IR")}` }]
      : [{ label: landing.label }]),
  ];
  const schema = [
    breadcrumbSchema([
      { name: "صفحه اصلی", url: absoluteProjectUrl("/") },
      { name: "پروژه‌ها", url: absoluteProjectUrl("/projects") },
      ...(page > 1
        ? [{ name: landing.label, url: absoluteProjectUrl(basePath) }, { name: `صفحه ${page.toLocaleString("fa-IR")}`, url }]
        : [{ name: landing.label, url }]),
    ]),
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      name: heading,
      description: landing.description,
      url,
      inLanguage: "fa-IR",
      isPartOf: [
        { "@id": `${absoluteProjectUrl("/")}#website` },
        { "@id": `${absoluteProjectUrl("/projects")}#webpage` },
      ],
      publisher: { "@id": `${absoluteProjectUrl("/")}#organization` },
      about: {
        "@type": "Service",
        "@id": `${absoluteProjectUrl(basePath)}#service`,
        name: landing.seoTitle,
        serviceType: landing.label,
        provider: { "@id": `${absoluteProjectUrl("/")}#organization` },
      },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: items.map((item, index) => ({
          "@type": "ListItem",
          position: (page - 1) * PAGE_SIZE + index + 1,
          name: item.title,
          url: absoluteProjectUrl(projectPath(item.seoSlug)),
        })),
      },
    },
  ];

  return (
    <CollectionFrame label={landing.label} eyebrow="SELECTED PROJECTS" heading={heading} intro={landing.intro} breadcrumbs={breadcrumbs}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeProjectJsonLd(schema) }} />
      <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {items.map((item, index) => (
          <ItemCard
            key={item.id}
            title={item.title}
            description={item.description ?? undefined}
            showDescription
            buttonText="مشاهده پروژه"
            eyebrow={landing.label}
            imageUrl={projectCover(item) || "/images/placeholder.svg"}
            priority={index < 2}
            href={projectPath(item.seoSlug)}
          />
        ))}
      </div>
      <PaginationControls totalPages={totalPages} currentPage={page} basePath={basePath} />
      {page === 1 && (
        <section className="bg-card border-border space-y-3 rounded-2xl border p-5 md:p-8">
          <h2 className="text-foreground text-lg font-semibold">{landing.question}</h2>
          <p className="text-muted-foreground text-sm leading-8">{landing.answer}</p>
        </section>
      )}
      <nav aria-label="لینک‌های مرتبط" className="text-primary flex flex-wrap gap-4 text-sm font-medium">
        <Link className="underline underline-offset-4" href="/projects">همه نمونه‌کارها</Link>
        <Link className="underline underline-offset-4" href="/materials">کاتالوگ متریال</Link>
        <Link className="underline underline-offset-4" href="/faq">سؤالات متداول طراحی و اجرا</Link>
        <Link className="underline underline-offset-4" href="/contact">درخواست مشاوره طراحی و اجرا</Link>
      </nav>
    </CollectionFrame>
  );
}
