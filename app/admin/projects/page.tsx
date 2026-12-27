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
  searchParams: Promise<{ query?: string; page?: string }>;
};

async function AdminProjectsPage({ searchParams }: AdminProjectsPageProps) {
  const page = (await searchParams)?.page ?? 1;
  const currentPage = Number(page);
  const query = (await searchParams).query ?? "";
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
      <ProjectTable
        projects={projects}
        currentPage={currentPage}
        totalPage={totalPages}
      />
    </div>
  );
}

export default AdminProjectsPage;
