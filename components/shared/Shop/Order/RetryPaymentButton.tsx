"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { createPayment } from "@/lib/actions/payment.actions"; // آدرس اکشن زیبال خود را چک کنید
import { CreditCard } from "lucide-react";
import { useRouter } from "next/navigation";
import { showErrorToast } from "@/lib/utils/showToastMessage";
import { formatError } from "@/lib/utils/formatError";
import { Spinner } from "@/components/ui/spinner";
import formatPrice from "@/lib/utils/formatPrice";

type RetryPaymentButtonProps = {
  orderId: string;
  amount?: number;
};

export default function RetryPaymentButton({
  orderId,
  amount,
}: RetryPaymentButtonProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handlePayment = async () => {
    startTransition(async () => {
      try {
        // فراخوانی اکشن ساخت لینک درگاه
        const res = await createPayment(orderId);

        if (res.url) {
          // انتقال کاربر به درگاه زیبال
          router.push(res.url);
        } else {
          showErrorToast(
            "خطا در ارتباط با درگاه بانکی. لطفا مجددا تلاش کنید.",
            "top-right",
            res.message,
          );
        }
      } catch (error) {
        showErrorToast("خطایی رخ داد.", "top-right", formatError(error));
      }
    });
  };

  return (
    <Button
      onClick={handlePayment}
      disabled={isPending}
      className="min-h-12 w-full rounded-full whitespace-normal"
    >
      {isPending ? (
        <Spinner className="size-4 shrink-0" />
      ) : (
        <CreditCard className="size-4 shrink-0" />
      )}
      پرداخت آنلاین ({formatPrice(amount!)} تومان)
    </Button>
  );
}
