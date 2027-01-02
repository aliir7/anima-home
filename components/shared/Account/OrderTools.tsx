"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { reorderAction } from "@/lib/actions/reorder.actions";

const errors = {
  unavailable: "یک یا چند قلم این سفارش دیگر قابل خرید نیست. سبد تغییر نکرد.",
  stock: "موجودی برای تعداد سفارش و اقلام فعلی سبد کافی نیست. سبد تغییر نکرد.",
  coupon: "کد تخفیف سبد معتبر نیست. ابتدا آن را در سبد بررسی کنید.",
  invalid: "افزودن سفارش انجام نشد. سبد را بررسی کنید.",
};

export function PrintInvoice() {
  return (
    <Button className="min-h-11 print:hidden" onClick={() => window.print()}>
      چاپ یا ذخیره PDF
    </Button>
  );
}

export function OrderTools({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState("");
  const router = useRouter();
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline" className="min-h-11">
          <Link href={`/my-account/orders/order/${id}/invoice`}>
            مشاهده و چاپ فاکتور
          </Link>
        </Button>
        <Button
          className="min-h-11"
          disabled={pending}
          onClick={() =>
            start(async () => {
              try {
                const result = await reorderAction(id);
                if (result === "done") {
                  setMessage("اقلام به سبد افزوده شدند.");
                  router.push("/shop/cart");
                } else setMessage(errors[result]);
              } catch {
                setMessage(
                  "ارتباط قطع شد. پیش از تلاش دوباره سبد را بررسی کنید.",
                );
              }
            })
          }
        >
          {pending ? "در حال بررسی موجودی…" : "خرید مجدد"}
        </Button>
      </div>
      <p className="text-muted-foreground text-sm leading-6">
        خرید مجدد همهٔ اقلام را با قیمت امروز به سبد اضافه می‌کند. قبل از پرداخت،
        مبلغ و تعداد را بررسی کنید.
      </p>
      <p role="status" className="text-sm">
        {message}
      </p>
    </div>
  );
}
