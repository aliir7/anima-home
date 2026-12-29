"use client";

import { useState } from "react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Pencil, Trash2, MoreVertical, Plus } from "lucide-react";
import { ProjectWithCategory } from "@/types";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PaginationControls from "../../Pagination/PaginationControls";
import DeleteModal from "./DeleteModal";

type ProjectTableClientProps = {
  projects: ProjectWithCategory[];
  currentPage: number;
  totalPages: number;
  basePath?: string;
};

function ProjectTableClient({
  projects,
  currentPage,
  totalPages,
  basePath,
}: ProjectTableClientProps) {
  const [deleteProjectId, setDeleteProjectId] = useState<string | null>(null);

  const [page, setPage] = useState(currentPage);
  const router = useRouter();

  // pagination handler
  const onPageChange = (newPage: number) => {
    setPage(newPage);
    router.push(`${basePath}?page=${newPage}`);
  };

  return (
    <>
      {/* دکمه ساخت پروژه */}
      <div className="mb-4 flex flex-wrap items-center justify-start gap-3">
        <Button
          className="min-h-11 cursor-pointer rounded-full px-5"
          asChild
        >
          <Link href="/admin/projects/new">
            <Plus aria-hidden="true" className="size-4" /> ایجاد پروژه جدید
          </Link>
        </Button>
      </div>

      {/* جدول پروژه‌ها */}
      <div className="admin-table">
        <Table>
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead className="text-right">نام پروژه</TableHead>
              <TableHead className="text-right">در گروه</TableHead>
              <TableHead className="text-right">دسته‌بندی</TableHead>
              <TableHead className="text-right">تاریخ ایجاد</TableHead>
              <TableHead className="text-right">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.length > 0 ? (
              projects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell className="text-right">
                    {project.title}
                    <p className="text-muted-foreground mt-1 text-xs">
                      عنوان سئو {project.metaTitle?.trim() ? "سفارشی" : "خودکار"}
                      {" · "}توضیحات سئو {project.metaDescription?.trim() ? "سفارشی" : "خودکار"}
                      {" · "}کاور {project.coverImage ? "انتخابی" : "خودکار"}
                    </p>
                  </TableCell>
                  <TableCell className="text-right">
                    {project.category?.parentName ?? "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    {project.category?.name ?? "نامشخص"}
                  </TableCell>

                  <TableCell className="text-right">
                    {new Date(project.createdAt!).toLocaleDateString("fa-IR")}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="عملیات پروژه" className="size-11 rounded-xl">
                          <MoreVertical className="h-5 w-5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent side="left" align="end">
                        <DropdownMenuItem
                          asChild
                          className="flex justify-end gap-2"
                        >
                          <Link href={`/admin/projects/${project.id}`}>
                            ویرایش <Pencil aria-hidden="true" className="size-4" />
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="flex justify-end gap-2"
                          onClick={() => setDeleteProjectId(project.id)}
                        >
                          انتقال به سطل زباله <Trash2 className="h-4 w-4" />
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">
                  هیچ پروژه‌ای یافت نشد.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Delete Modal */}
      <DeleteModal
        id={deleteProjectId}
        type="project"
        onClose={() => setDeleteProjectId(null)}
      />

      {/* Pagination */}
      <PaginationControls
        currentPage={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </>
  );
}
export default ProjectTableClient;
