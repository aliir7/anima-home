import AdminPageHeading from "@/components/shared/Admin/AdminPageHeading";
import ProductForm from "@/components/shared/Admin/Products/ProductForm";
import { getAllProductCategories } from "@/db/queries/categoriesQueries";

export default async function NewProductPage() {
  // دریافت لیست دسته‌بندی‌ها برای سلکت‌باکس
  const allCategories = await getAllProductCategories();

  const result = allCategories.success ? allCategories.data : [];
  const [id, name] = result;
  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-6">
      <AdminPageHeading title="افزودن محصول جدید" description="اطلاعات محصول، موجودی، تصاویر و مشخصات را تکمیل کنید." />
      <ProductForm categories={result} type="Create" />
    </div>
  );
}
