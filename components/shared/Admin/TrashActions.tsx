"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { restoreCatalogItem, purgeTrashItem } from "@/lib/actions/trash.actions";
import type { CatalogKind } from "@/lib/services/catalogTrash";
import { showErrorToast, showSuccessToast } from "@/lib/utils/showToastMessage";

type Props = { kind: CatalogKind; id: string; canRestore: boolean; title: string };

export default function TrashActions({ kind, id, canRestore, title }: Props) {
  const [pending, start] = useTransition();
  const router = useRouter();

  function run(permanent: boolean) {
    if (permanent && !window.confirm(
      `«${title}» و فایل‌های آن برای همیشه حذف شوند؟ پس از شروع حذف فایل‌ها امکان بازیابی وجود ندارد.`,
    )) return;
    start(async () => {
      try {
        const result = await (permanent ? purgeTrashItem : restoreCatalogItem)(kind, id);
        if (result.success) showSuccessToast(result.data ?? "انجام شد.", "bottom-right");
        else if (result.error.type === "custom") showErrorToast(result.error.message, "bottom-right");
      } catch {
        showErrorToast("ارتباط قطع شد. وضعیت را دوباره بررسی کنید.", "bottom-right");
      } finally {
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {canRestore && <Button variant="outline" disabled={pending} onClick={() => run(false)}>بازیابی</Button>}
      <Button variant="destructive" disabled={pending} onClick={() => run(true)}>
        {pending ? "در حال انجام…" : canRestore ? "حذف دائمی" : "تلاش مجدد برای حذف"}
      </Button>
    </div>
  );
}
