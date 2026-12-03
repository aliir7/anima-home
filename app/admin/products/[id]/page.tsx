import AdminPageHeading from "@/components/shared/Admin/AdminPageHeading";
import ProductForm from "@/components/shared/Admin/Products/ProductForm";
import { getAllProductCategories } from "@/db/queries/categoriesQueries";
import { getProductById } from "@/lib/actions/product.actions";
import { requireAdmin } from "@/lib/auth/authGuard";
import { notFound } from "next/navigation";

export default async function AdminProductUpdatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  await requireAdmin();
  // ۱. دریافت محصول (دقت کنید خروجی ActionResult است)
  const productRes = await getProductById(id);

  // ۲. اگر عملیات موفق نبود یا دیتایی نداشتیم -> صفحه 404
  if (!productRes.success || !productRes.data) {
    return notFound();
  }

  // ۳. استخراج دیتای واقعی محصول
  const product = productRes.data;

  // ۴. دریافت دسته‌بندی‌ها از کوئری موجود
  const categoriesRes = await getAllProductCategories();
  const categories = categoriesRes.success
    ? categoriesRes.data.map((c) => ({ id: c.id, name: c.name }))
    : [];

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-6">
      <AdminPageHeading title={<>ویرایش محصول: {product.title}</>} description="اطلاعات محصول را بررسی و ویرایش کنید." />

      <ProductForm
        type="Update"
        product={product}
        productId={product.id}
        categories={categories}
      />
    </div>
  );
}
