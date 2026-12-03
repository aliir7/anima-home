import AdminPageHeading from "@/components/shared/Admin/AdminPageHeading";
import { Metadata } from "next";
import {
  getAllProductCategories,
  getAllProjectCategories,
} from "@/db/queries/categoriesQueries";

import ProjectCategoryTable from "@/components/shared/Admin/Category/ProjectCategoryTable";
import ProductCategoriesTable from "@/components/shared/Admin/Category/ProductCategoriesTable";

export const metadata: Metadata = {
  title: "دسته بندی ها",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminCategoriesPage() {
  const projectResult = await getAllProjectCategories();
  const productResult = await getAllProductCategories();
  const projectCategories = projectResult.success ? projectResult.data : [];
  const productCategories = productResult.success ? productResult.data : [];
  return (
    <div className="min-w-0 space-y-6">
      <AdminPageHeading title="مدیریت دسته‌بندی‌ها" description="دسته‌بندی پروژه‌ها و محصولات را مدیریت کنید." />
      <div>
        <h2 className="text-lg font-semibold">
          لیست دسته بندی پروژه ها
        </h2>
      </div>

      {/* ✅ Project */}
      <ProjectCategoryTable categories={projectCategories} />

      <div className="border-border border-t pt-6 text-lg font-semibold">
        <h2>لیست دسته بندی محصولات</h2>
      </div>

      {/* ✅ Product */}
      <ProductCategoriesTable categories={productCategories} />
    </div>
  );
}
