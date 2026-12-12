// فایل: app/(root)/products/page.tsx

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { collectionMetadata, parseCollectionPage } from "@/lib/utils/collectionSeo";
import { getAllProductCategories } from "@/db/queries/categoriesQueries";
import { getAllProducts, getProductsCount } from "@/db/queries/productQueries";
import CollectionFrame from "@/components/shared/Page/CollectionFrame";
import { PAGE_SIZE } from "@/lib/constants";
import { ProductWithRelations } from "@/types";
import ShopContent from "@/components/shared/Shop/ShopContent";

export async function generateMetadata({ searchParams }: ProductsPageProps): Promise<Metadata> {
  return collectionMetadata("/shop", "فروشگاه تجهیزات و یراق‌آلات کابینت", "مشاهده تجهیزات و یراق‌آلات کابینت و هماهنگی قیمت روز با کارشناسان آنیماهوم.", await searchParams, ["category", "query", "sort"]);
}

// این صفحه از سرور رندر می‌شود و می‌تواند از Caching بهره ببرد
export const revalidate = 3600; // 1hour

// تعریف تایپ برای searchParams برای خوانایی بیشتر
type ProductsPageProps = {
  searchParams: Promise<{
    category?: string;
    page?: string;
    sort?: string;
    query?: string;
  }>;
};

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  // 1. خواندن پارامترها از URL
  const params = await searchParams;
  const currentPage = parseCollectionPage(params.page);
  if (currentPage === null || Array.isArray(params.category) || Array.isArray(params.query) || Array.isArray(params.sort)) notFound();

  const categoryId = params.category ?? "";
  const query = params.query ?? "";

  // 2. واکشی همزمان داده‌های مورد نیاز
  const [categoriesRes, productsRes, totalProductsCount] = await Promise.all([
    getAllProductCategories(), // برای نمایش لیست فیلتر دسته‌بندی‌ها
    getAllProducts({
      page: currentPage,
      pageSize: PAGE_SIZE,
      categoryId: categoryId, // فیلتر را به کوئری اصلی پاس می‌دهیم
      query: query,
    }),
    getProductsCount(categoryId, query), // تعداد کل را هم با فیلتر حساب می‌کنیم
  ]);

  // 3. محاسبه تعداد کل صفحات برای Pagination
  const totalPages = Math.ceil(totalProductsCount / PAGE_SIZE);
  if (productsRes.success && currentPage > 1 && productsRes.data?.length === 0) notFound();

  // 4. استخراج داده‌ها از نتایج
  const products = productsRes.success ? productsRes.data : [];
  const categories = categoriesRes.success ? categoriesRes.data : [];

  return (
    <CollectionFrame label="فروشگاه" eyebrow="ANIMA COLLECTION" heading="فروشگاه آنیماهوم" intro="تجهیزات و جزئیات موردنیاز فضای شما؛ برای قیمت روز و موجودی با کارشناسان هماهنگ کنید.">
      <ShopContent
        items={products ?? []}
        categories={categories}
        totalPages={totalPages}
        totalItems={totalProductsCount}
        currentPage={currentPage}
      />
    </CollectionFrame>
  );
}
