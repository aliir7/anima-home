import AdminPageHeading from "@/components/shared/Admin/AdminPageHeading";
import { Metadata } from "next";
import { getAllProductCategories } from "@/db/queries/categoriesQueries";
import { getAllProducts, getProductsCount } from "@/db/queries/productQueries";
import { PAGE_SIZE } from "@/lib/constants";
import ProductTable from "@/components/shared/Admin/Products/ProductTable";
import { requireAdmin } from "@/lib/auth/authGuard";

export const metadata: Metadata = {
  title: "محصولات",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

type AdminProductsPageProps = {
  searchParams: Promise<{ query?: string; page?: string }>;
};

async function AdminProductsPage({ searchParams }: AdminProductsPageProps) {
  await requireAdmin();
  const resolvedParams = await searchParams;
  const currentPage = Number(resolvedParams.page ?? 1);
  const query = resolvedParams.query ?? "";

  const [categoriesResult, productsResult, totalCount] = await Promise.all([
    getAllProductCategories(),
    getAllProducts({ page: currentPage, pageSize: PAGE_SIZE, query }),
    getProductsCount(undefined, query),
  ]);
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const categories = categoriesResult.success ? categoriesResult.data : [];
  const products = productsResult.success ? productsResult.data : undefined;
  return (
    <div className="min-w-0 space-y-6">
      <AdminPageHeading title="مدیریت محصولات" description="فهرست محصولات فروشگاه و اطلاعات آن‌ها." />
      <ProductTable
        products={products}
        categories={categories}
        currentPage={currentPage}
        totalPage={totalPages}
      />
    </div>
  );
}

export default AdminProductsPage;
