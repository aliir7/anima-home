import AdminPageHeading from "@/components/shared/Admin/AdminPageHeading";
import ProjectForm from "@/components/shared/Admin/Projects/ProjectForm";
import { getAllProjectCategories } from "@/db/queries/categoriesQueries";
import { requireAdmin } from "@/lib/auth/authGuard";

export default async function NewProjectPage() {
  await requireAdmin();
  const result = await getAllProjectCategories();

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-6">
      <AdminPageHeading title="افزودن پروژه جدید" description="اطلاعات، گالری تصاویر و آدرس پروژه را تکمیل کنید." />
      <ProjectForm type="create" categories={result.success ? result.data : []} />
    </div>
  );
}
