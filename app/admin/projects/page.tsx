import { requireAdmin } from "@/lib/auth/authGuard";
import CatalogTrash from "@/components/shared/Admin/CatalogTrash";
import Link from "next/link";
import AdminPageHeading from "@/components/shared/Admin/AdminPageHeading";
import ProjectTable from "@/components/shared/Admin/Projects/ProjectTable";
import { getAllProjects, getProjectsCount } from "@/db/queries/projectQueries";
import { PAGE_SIZE } from "@/lib/constants";
import { ProjectWithCategory } from "@/types";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "پروژه‌ها",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

type AdminProjectsPageProps = {
  searchParams: Promise<{ trash?: string; query?: string; page?: string }>;
};

async function AdminProjectsPage({ searchParams }: AdminProjectsPageProps) {
  await requireAdmin();
  const resolvedParams = await searchParams;
  const page = resolvedParams.page ?? 1;
  if (resolvedParams.trash === "1") return <CatalogTrash kind="project" page={resolvedParams.page} />;
  const currentPage = Number(page);
  const query = resolvedParams.query ?? "";
  const [projectsResult, totalCount] = await Promise.all([
    getAllProjects({ page: currentPage, pageSize: PAGE_SIZE, query }),
    getProjectsCount(undefined, query),
  ]);
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const projects: ProjectWithCategory[] = projectsResult.success
    ? projectsResult.data
    : [];
  return (
    <div className="min-w-0 space-y-6">
      <AdminPageHeading title="مدیریت پروژه‌ها" description="نمونه‌کارها و محتوای پروژه‌های اجرایی." />
      <Link className="inline-block text-sm underline" href="/admin/projects?trash=1">سطل زباله</Link>
      <ProjectTable
        projects={projects}
        currentPage={currentPage}
        totalPage={totalPages}
      />
    </div>
  );
}

export default AdminProjectsPage;
