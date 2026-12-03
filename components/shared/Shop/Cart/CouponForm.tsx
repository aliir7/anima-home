"use client";

import { useId, useState, useTransition } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { X, Tag } from "lucide-react";
import {
  applyCouponToCart,
  removeCouponFromCart,
} from "@/lib/actions/coupon.actions";
import {
  showErrorToast,
  showSuccessToast,
} from "@/lib/utils/showToastMessage";

type CouponFormProps = {
  appliedCode?: string | null;
};

export default function CouponForm({ appliedCode }: CouponFormProps) {
  const id = useId();
  const [code, setCode] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleApply = () => {
    if (!code.trim()) return;

    startTransition(async () => {
      const res = await applyCouponToCart(code);

      if (!res.success) {
        showErrorToast(
          res.error.type === "custom" ? res.error.message : "کد نامعتبر است",
          "top-right",
        );
      } else {
        showSuccessToast(res.data ?? "کد تخفیف اعمال شد", "top-right");
        setCode("");
      }
    });
  };

  const handleRemove = () => {
    startTransition(async () => {
      const res = await removeCouponFromCart();
      if (!res.success) {
        showErrorToast(
          res.error.type === "custom" ? res.error.message : "خطا رخ داد",
          "top-right",
        );
      } else {
        showSuccessToast(res.data ?? "کد تخفیف حذف شد", "top-right");
      }
    });
  };

  if (appliedCode) {
    return (
      <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-sm dark:border-green-900 dark:bg-green-950">
        <div className="flex min-w-0 items-center gap-2 text-green-800 dark:text-green-300">
          <Tag aria-hidden="true" className="size-4 shrink-0" />
          <span dir="auto" className="break-all font-medium">{appliedCode}</span>
        </div>
        <button
          type="button"
          onClick={handleRemove}
          disabled={isPending}
          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 focus-visible:outline-ring flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 disabled:opacity-60"
          aria-label="حذف کد تخفیف"
        >
          {isPending ? <Spinner aria-label="در حال پردازش کد تخفیف" className="size-4 motion-reduce:animate-none" /> : <X className="h-4 w-4" />}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-foreground text-sm font-medium">کد تخفیف</Label>
      <div className="flex min-w-0 items-center gap-2">
        <Input
          id={id}
          dir="ltr"
          disabled={isPending}
          autoComplete="off"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="کد تخفیف"
          className="bg-background min-h-11 min-w-0 rounded-xl text-base"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleApply();
            }
          }}
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleApply}
          disabled={isPending || !code.trim()}
          className="min-h-11 shrink-0 rounded-full px-4"
        >
          {isPending ? <Spinner aria-label="در حال پردازش کد تخفیف" className="size-4 motion-reduce:animate-none" /> : "اعمال"}
        </Button>
      </div>
    </div>
  );
}
