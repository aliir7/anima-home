import AdminPageHeading from "@/components/shared/Admin/AdminPageHeading";
import MaterialsTable from "@/components/shared/Admin/Materials/MaterialsTable";
import {
  getAllMaterials,
  getMaterialsCount,
} from "@/db/queries/materialsQueries";
import { PAGE_SIZE } from "@/lib/constants";
import { Material } from "@/types";
import { Metadata } from "next/types";

export const metadata: Metadata = {
  title: "متریال",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

type AdminMaterialsPageProps = {
  searchParams: Promise<{ query?: string; page?: string }>;
};

async function AdminMaterialsPage({ searchParams }: AdminMaterialsPageProps) {
  const page = (await searchParams)?.page ?? 1;
  const currentPage = Number(page);
  const query = (await searchParams).query ?? "";
  const [materialsResult, totalCount] = await Promise.all([
    getAllMaterials({ page: currentPage, pageSize: PAGE_SIZE, query }),
    getMaterialsCount(query),
  ]);
  const materials: Material[] = materialsResult.success
    ? materialsResult.data
    : [];

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  if (!materialsResult.success) {
    return <p role="alert" className="admin-error">خطا در دریافت اطلاعات</p>;
  }

  return (
    <section className="min-w-0 space-y-6">
      <AdminPageHeading title="مدیریت متریال" description="کاتالوگ‌ها و اطلاعات متریال را مدیریت کنید." />
      <MaterialsTable
        materials={materials}
        currentPage={currentPage}
        totalPages={totalPages}
      />
    </section>
  );
}

export default AdminMaterialsPage;
