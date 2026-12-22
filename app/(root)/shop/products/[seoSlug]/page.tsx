import ProductDetailsContent from "@/components/shared/Shop/Product/ProductDetailsContent";
import { getProductBySeoSlug } from "@/db/queries/productQueries";
import { getMyCart } from "@/lib/actions/cart.actions";
import {
  getProductReviews,
  getReviewEligibility,
} from "@/lib/actions/review.actions";
import { getCurrentSession } from "@/lib/auth/authGuard";
import { ROOT_URL } from "@/lib/constants";
import { absoluteProjectUrl, brandedSeoTitle, breadcrumbSchema, projectImageUrl, serializeProjectJsonLd } from "@/lib/utils/projectSeo";
import { Cart } from "@/types";
import { Metadata } from "next";
import { notFound } from "next/navigation";

type ProductDetailsPageProps = {
  params: Promise<{
    seoSlug: string;
  }>;
};

// =================================================================
// Metadata
// =================================================================

export async function generateMetadata({
  params,
}: ProductDetailsPageProps): Promise<Metadata> {
  const { seoSlug } = await params;

  const res = await getProductBySeoSlug(seoSlug);

  if (!res.success || !res.data.variants.length) notFound();

  const product = res.data;
  const canonical = new URL(`/shop/products/${encodeURIComponent(product.seoSlug)}`, ROOT_URL).href;
  const title = brandedSeoTitle(product.metaTitle?.trim() || product.title);
  const description = product.metaDescription?.trim() ||
    product.shortDescription?.trim() || product.description?.trim() || "";
  const firstImage = product.variants[0].images.map(projectImageUrl).find(Boolean);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    robots: { index: product.isIndexable && product.isActive, follow: true },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonical,
      locale: "fa_IR",
      siteName: "آنیما هوم",
      ...(firstImage ? { images: [{ url: firstImage, alt: product.title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(firstImage ? { images: [firstImage] } : {}),
    },
  };
}

// =================================================================
// Page
// =================================================================

export default async function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  const { seoSlug } = await params;
  const productResult = await getProductBySeoSlug(seoSlug);
  if (!productResult.success || !productResult.data.variants.length) {
    notFound();
  }
  const product = productResult.data;
  const session = await getCurrentSession();
  const userId = session?.user?.id;
  const cart = (await getMyCart()) as Cart;

  const [reviewsResult, eligibility] = await Promise.all([
    getProductReviews(product.id, 1),
    getReviewEligibility(product.id),
  ]);

  const initialReviews =
    reviewsResult.success && reviewsResult.data
      ? reviewsResult.data.reviews
      : [];
  const initialHasMore =
    reviewsResult.success && reviewsResult.data
      ? reviewsResult.data.hasMore
      : false;

  const canonical = absoluteProjectUrl(`/shop/products/${encodeURIComponent(product.seoSlug)}`);
  const schema = [
    breadcrumbSchema([
      { name: "صفحه اصلی", url: absoluteProjectUrl("/") },
      { name: "فروشگاه", url: absoluteProjectUrl("/shop") },
      { name: product.title, url: canonical },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${canonical}#webpage`,
      url: canonical,
      name: product.title,
      ...(product.description?.trim() ? { description: product.description.trim() } : {}),
      inLanguage: "fa-IR",
      isPartOf: { "@id": `${absoluteProjectUrl("/")}#website` },
      publisher: { "@id": `${absoluteProjectUrl("/")}#organization` },
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeProjectJsonLd(schema) }} />
      <ProductDetailsContent
        product={product}
        userId={userId}
        cart={cart}
        initialReviews={initialReviews}
        initialHasMore={initialHasMore}
        eligibility={eligibility}
      />
    </>
  );
}
