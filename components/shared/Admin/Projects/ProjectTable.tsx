import { Suspense } from "react";
import ProjectTableSkeleton from "./ProjectTableSkeleton";
import ProjectTableClient from "./ProjectTableClient";
import { ProjectWithCategory } from "@/types";

type ProjectTableProps = {
  projects: ProjectWithCategory[];
  currentPage: number;
  totalPage: number;
};

function ProjectTable({
  projects,
  currentPage,
  totalPage,
}: ProjectTableProps) {
  return (
    <Suspense fallback={<ProjectTableSkeleton rows={6} />}>
      <ProjectTableClient
        projects={projects}
        currentPage={currentPage}
        totalPages={totalPage}
        basePath="/admin/projects"
      />
    </Suspense>
  );
}

export default ProjectTable;
