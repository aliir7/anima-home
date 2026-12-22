import OrderFailed from "@/components/shared/Shop/Checkout/OrderFailed";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Row from "@/components/ui/Row";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { getOrderById } from "@/lib/services/order.service";
import { verifyPayment } from "@/lib/actions/payment.actions";
import { getCurrentSession } from "@/lib/auth/authGuard";
import formatPrice from "@/lib/utils/formatPrice";
import { CheckCircle2, CreditCard } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { PAYMENT_METHOD } from "@/lib/constants";
import CopyableCardNumber from "@/components/shared/Shop/Order/CopyableCardNumber";

export const metadata: Metadata = {
  title: "وضعیت پرداخت",
  robots: { index: false, follow: false },
};

type OrderResultPageProps = {
  searchParams: Promise<{
    orderId?: string;
    trackId?: string;
    success?: string;
    status?: string;
    method?: string;
  }>;
};

export default async function OrderResultPage({
  searchParams,
}: OrderResultPageProps) {
  // در Next.js 15 باید searchParams را await کنیم
  const { orderId, trackId, success, method } = await searchParams;

  // ۱. اگر شماره سفارش نباشد، صفحه پیدا نمی‌شود
  if (!orderId) {
    notFound();
  }

  // ۲. دریافت اطلاعات سفارش از دیتابیس
  const order = await getOrderById(orderId);
  if (!order) notFound();

  // 🔒 orderId مستقیم از URL می‌آید و کاملاً در اختیار کاربر است. اگر این
  // سفارش متعلق به یک کاربر ثبت‌نام‌شده باشد، فقط خودِ همان کاربر اجازه‌ی
  // دیدنش را دارد (سفارش‌های مهمان که userId ندارند از این چک مستثنا هستند).
  if (order.userId) {
    const session = await getCurrentSession();
    if (!session?.user?.id || session.user.id !== order.userId) {
      notFound();
    }
  }

  // ============================================================
  // سناریوی الف: روش پرداخت کارت به کارت (Card to Card)
  // ============================================================
  // اگر متد در URL برابر cardToCard بود یا در دیتابیس روی حالت CARD ثبت شده بود
  if (method === "cardToCard" || order.paymentMethod === PAYMENT_METHOD.CARD) {
    return (
      <div className="mx-auto w-full max-w-xl px-1 py-8 md:py-12">
        <Card className="bg-card border-border rounded-3xl shadow-none">
          <CardHeader className="space-y-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950">
              <CreditCard className="size-8 text-amber-800 dark:text-amber-300" />
            </div>
            <CardTitle className="text-foreground text-xl leading-relaxed md:text-2xl">
              سفارش ثبت شد، منتظر پرداخت
            </CardTitle>
            <div className="flex justify-center rounded-full">
              <Badge className="rounded-full border-transparent bg-amber-100 px-4 py-2 text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                روش پرداخت: کارت به کارت
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="bg-muted border-border rounded-xl border p-4 text-center md:p-5">
              <p className="mb-2 text-muted-foreground text-sm">
                لطفاً مبلغ سفارش را به شماره کارت زیر واریز نمایید:
              </p>

              <CopyableCardNumber
                className="mb-4"
                cardNumber="۳۴۳۰  ۱۹۵۱  ۷۲۱۲  ۵۰۴۱" // نمایشی (با فونت فارسی و فاصله)
                rawValue="5041721219513430" // مقداری که در کلیپ‌بورد کپی می‌شود (انگلیسی بدون فاصله)
              />

              <div className="text-muted-foreground flex flex-wrap justify-between gap-2 text-xs md:text-sm">
                <span>
                  به نام: <strong>امید رضایی نصرت</strong>
                </span>
                <span>
                  بانک: <strong>رسالت</strong>
                </span>
              </div>
            </div>

            <Separator className="bg-border" />

            <div className="space-y-4 text-sm">
              <Row
                label="کد رهگیری سفارش"
                value={order.refNumber ?? order.id}
              />
              <Row
                label="مبلغ قابل پرداخت"
                value={formatPrice(order.totalPrice)}
              />
              <Row label="وضعیت فعلی" value="در انتظار واریز وجه" />
            </div>

            <Separator className="bg-border" />

            <div className="flex flex-col gap-3 pt-2">
              <p className="text-muted-foreground text-center text-sm leading-7">
                پس از واریز، تصویر رسید را در واتساپ ارسال کنید تا سفارش پردازش
                شود.
              </p>
              <div className="flex flex-col gap-3">
                <Button
                  className="min-h-12 w-full rounded-full"
                  asChild
                >
                  <Link
                    href={`https://wa.me/989129277302?text=سلام، رسید پرداخت سفارش شماره ${order.refNumber} را ارسال می‌کنم.`}
                    target="_blank"
                  >
                    ارسال رسید در واتساپ
                  </Link>
                </Button>
                <Button
                  className="min-h-12 w-full rounded-full"
                  asChild
                  variant="outline"
                >
                  <Link href={`/my-account/orders/order/${orderId}`}>
                    مشاهده جزئیات سفارش
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ============================================================
  // سناریوی ب: روش پرداخت آنلاین (Online - Zibal)
  // ============================================================

  // ۳. بررسی trackId برای پرداخت آنلاین
  if (!trackId) {
    notFound();
  }

  // ۴. بررسی موفقیت اولیه (پارامتر url)
  if (success !== "1") {
    return (
      <OrderFailed
        orderId={orderId}
        reason="پرداخت توسط شما لغو شد یا با خطا مواجه گردید."
      />
    );
  }

  // ۵. تایید نهایی پرداخت (Verify) در سمت سرور
  const verificationResult = await verifyPayment(trackId, orderId);

  if (!verificationResult.success) {
    return (
      <OrderFailed
        orderId={orderId}
        reason={
          verificationResult.message ||
          "تایید نهایی پرداخت از سمت بانک با خطا مواجه شد."
        }
      />
    );
  }

  // ۶. نمایش موفقیت پرداخت آنلاین
  return (
    <div className="mx-auto w-full max-w-xl px-1 py-8 md:py-12">
      <Card className="bg-card border-border rounded-3xl shadow-none">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-950"><CheckCircle2 aria-hidden="true" className="size-9 text-green-700 dark:text-green-300" /></div>
          <CardTitle className="text-foreground text-xl leading-relaxed md:text-2xl">
            پرداخت با موفقیت انجام شد
          </CardTitle>
          <div className="flex justify-center rounded-full">
            <Badge className="rounded-full border-transparent bg-green-100 px-4 py-2 text-green-800 dark:bg-green-950 dark:text-green-300">
              پرداخت آنلاین تایید شد
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="bg-muted text-foreground rounded-xl p-4 text-center text-sm leading-7">
            پرداخت شما با موفقیت تایید شد و سفارش در صف پردازش قرار گرفت. از
            خرید شما سپاسگزاریم.
          </div>

          <Separator className="bg-border" />

          <div className="space-y-4 text-sm">
            <Row label="شماره سفارش" value={order.refNumber ?? order.id} />
            <Row
              label="مبلغ پرداخت‌شده"
              value={`${formatPrice(order.totalPrice)}`}
            />
            <Row label="شماره پیگیری درگاه" value={trackId} />
            <Row label="وضعیت سفارش" value="در حال پردازش" />
          </div>

          <Separator className="bg-border" />

          <div className="flex flex-col gap-3 pt-2">
            <Button
              className="min-h-12 w-full rounded-full"
              asChild
            >
              <Link href={`/my-account/orders/${orderId}`}>
                مشاهده سفارش من
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
