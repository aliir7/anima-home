"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { restoreCatalogItem } from "@/lib/actions/trash.actions";
import type { CatalogKind } from "@/lib/services/catalogTrash";
import { showErrorToast, showSuccessToast } from "@/lib/utils/showToastMessage";

type Props = { kind: CatalogKind; id: string; canRestore: boolean };

export default function TrashActions({ kind, id, canRestore }: Props) {
  const [pending, start] = useTransition();
  const router = useRouter();

  function restore() {
    start(async () => {
      try {
        const result = await restoreCatalogItem(kind, id);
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
      {canRestore && <Button variant="outline" disabled={pending} onClick={restore}>بازیابی</Button>}
    </div>
  );
}
