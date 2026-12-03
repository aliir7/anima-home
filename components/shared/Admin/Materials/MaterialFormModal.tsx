"use client";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogHeader,
  DialogDescription,
} from "@/components/ui/dialog";

import { MaterialFormValues } from "@/types";
import MaterialForm from "./MaterialForm";

type MaterialFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  type: "create" | "edit";
  initialData?: MaterialFormValues & { id: string };
};

function MaterialFormModal({
  isOpen,
  onClose,
  type,
  initialData,
}: MaterialFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent dir="rtl" data-admin-dialog-size="wide" className="admin-dialog">
        <DialogHeader>
          <DialogTitle className="pt-2 text-start">
            {type === "create" ? "ایجاد متریال جدید" : "ویرایش متریال"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-start text-sm leading-7">
            لطفاً اطلاعات متریال را وارد کنید.
          </DialogDescription>
        </DialogHeader>

        <MaterialForm
          onClose={() => onClose()}
          initialData={initialData}
          type={type}
        />
      </DialogContent>
    </Dialog>
  );
}

export default MaterialFormModal;
