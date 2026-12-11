// فایل: app/(root)/products/page.tsx

import { Metadata } from "next";
import { getAllProductCategories } from "@/db/queries/categoriesQueries";
import { getAllProducts, getProductsCount } from "@/db/queries/productQueries";
import CollectionFrame from "@/components/shared/Page/CollectionFrame";
import { PAGE_SIZE } from "@/lib/constants";
import { ProductWithRelations } from "@/types";
import ShopContent from "@/components/shared/Shop/ShopContent";

export const metadata: Metadata = {
  title: "فروشگاه تجهیزات و یراق‌آلات کابینت",
  description: "مشاهده تجهیزات و یراق‌آلات کابینت و هماهنگی قیمت روز با کارشناسان آنیماهوم.",
};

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
  const page = (await searchParams)?.page ?? 1;
  const currentPage = Number(page);

  const categoryId = (await searchParams).category ?? "";
  const query = (await searchParams).query ?? "";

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
