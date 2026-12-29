import AdminPageHeading from "@/components/shared/Admin/AdminPageHeading";
import ProjectForm from "@/components/shared/Admin/Projects/ProjectForm";
import { getAllProjectCategories } from "@/db/queries/categoriesQueries";
import { getProjectById } from "@/db/queries/projectQueries";
import { requireAdmin } from "@/lib/auth/authGuard";
import { notFound } from "next/navigation";

export default async function AdminProjectUpdatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const [result, categories] = await Promise.all([
    getProjectById(id),
    getAllProjectCategories(),
  ]);
  if (!result.success || !result.data[0]) return notFound();
  const project = result.data[0];

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-6">
      <AdminPageHeading title={<>ویرایش پروژه: {project.title}</>} description="اطلاعات پروژه و گالری تصاویر را بررسی و ویرایش کنید." />
      <ProjectForm key={project.id} type="edit" initialData={project} categories={categories.success ? categories.data : []} />
    </div>
  );
}
