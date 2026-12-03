import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { AlertTriangle } from "lucide-react"; // اضافه کردن یک آیکون برای زیبایی (اختیاری)

// اضافه کردن reason به تایپ‌ها
type OrderFailedProps = {
  orderId: string;
  reason?: string;
};

function OrderFailed({ orderId, reason }: OrderFailedProps) {
  return (
    <div className="mx-auto w-full max-w-xl px-1 py-8 md:py-12">
      <Card className="bg-card border-border rounded-3xl shadow-none">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto mb-2 flex size-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-950"><AlertTriangle aria-hidden="true" className="size-8 text-red-700 dark:text-red-300" /></div>
          <CardTitle className="text-foreground text-xl leading-relaxed md:text-2xl">پرداخت ناموفق</CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="flex flex-col gap-2 rounded-xl bg-red-50 p-4 text-sm leading-7 text-red-800 dark:bg-red-950 dark:text-red-200">
            {/* نمایش دلیل خطا در صورت وجود */}
            {reason && (
              <p>
                <strong>علت خطا: </strong> {reason}
              </p>
            )}

            <p>
              پرداخت شما انجام نشد یا فرآیند توسط خودتان لغو گردید. در صورتی که
              وجهی از حساب شما کسر شده است، مبلغ طی حداکثر ۷۲ ساعت آینده توسط
              بانک به حساب شما بازگشت داده خواهد شد.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {/* 
              نکته منطقی: 
              کاربر باید به صفحه خود سفارش برود و از آنجا دوباره پرداخت کند.
              نباید به مسیر checkout برگردد چون سفارش از قبل ساخته شده است.
            */}
            <Button
              asChild
              className="min-h-12 rounded-full whitespace-normal"
            >
              <Link href={`/my-account/orders/order/${orderId}`}>
                مشاهده سفارش و پرداخت مجدد
              </Link>
            </Button>

            <Button
              variant="outline"
              asChild
              className="min-h-12 rounded-full"
            >
              <Link href="/shop">بازگشت به فروشگاه</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default OrderFailed;
