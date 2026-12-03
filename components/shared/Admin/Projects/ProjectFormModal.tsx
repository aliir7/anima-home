"use client";

import { Category, ProjectFormValues } from "@/types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogHeader,
  DialogDescription,
} from "@/components/ui/dialog";
import ProjectForm from "./ProjectForm";

type ProjectFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  type: "create" | "edit";
  initialData?: ProjectFormValues;
  categories: Category[];
};

function ProjectFormModal({
  isOpen,
  onClose,
  type,
  initialData,
  categories,
}: ProjectFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent dir="rtl" data-admin-dialog-size="wide" className="admin-dialog">
        <DialogHeader>
          <DialogTitle className="pt-2 text-start">
            {type === "create" ? "ایجاد پروژه جدید" : "ویرایش پروژه"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-start text-sm leading-7">
            لطفاً اطلاعات پروژه را وارد کنید.
          </DialogDescription>
        </DialogHeader>

        <ProjectForm
          onClose={() => onClose()}
          initialData={initialData}
          categories={categories}
          type={type}
        />
      </DialogContent>
    </Dialog>
  );
}

export default ProjectFormModal;
