import { OrderTools } from "@/components/shared/Account/OrderTools";
import RetryPaymentButton from "@/components/shared/Shop/Order/RetryPaymentButton";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getOrderById } from "@/lib/services/order.service";
import { getCurrentSession } from "@/lib/auth/authGuard";
import formatPrice from "@/lib/utils/formatPrice";
import { getStorageUrl } from "@/lib/utils/urlUtils";
import { CalendarDays, MapPin, Phone, Receipt, User } from "lucide-react";
import { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { format } from "date-fns-jalali";
import { ShippingAddress } from "@/types";

export const metadata: Metadata = {
  title: "جزئیات سفارش",
};

export default async function UserOrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // ۲. بررسی احراز هویت
  const session = await getCurrentSession();
  if (!session?.user) {
    redirect("/sign-in");
  }

  // ۳. دریافت اطلاعات سفارش به همراه آیتم‌ها
  const order = await getOrderById(id);

  // اگر سفارش نبود، یا متعلق به کاربر نبود
  if (!order || order.userId !== session.user.id) {
    notFound();
  }

  const isPaid = order.isPaid;
  // بررسی روش پرداخت (ممکن است در دیتابیس شما حروف کوچک/بزرگ متفاوت باشد)
  const isOnlinePayment =
    order.paymentMethod === "ONLINE" || order.paymentMethod === "درگاه پرداخت";
  const shippingAddress = order.shippingAddress as ShippingAddress | null;

  // if (order.items.length === 0) {
  //   return <p className="min-w-0 space-y-6">هنوز سفارشی ثبت نکردید</p>;
  // }

  return (
    <div className="wrapper space-y-8 py-12">
      {/* هدر صفحه */}
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:flex-wrap md:items-center">
        <div>
          <h1 className="text-foreground flex items-center gap-2 text-2xl font-bold md:text-3xl">
            <Receipt className="text-primary size-6 shrink-0" />
            جزئیات سفارش
          </h1>
          <p className="text-muted-foreground mt-2 break-all text-sm">
            کد پیگیری سفارش: {order.refNumber}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPaid ? (
            <Badge className="rounded-full border-transparent bg-green-100 px-3 py-1 text-sm text-green-800 dark:bg-green-950 dark:text-green-300">
              پرداخت شده
            </Badge>
          ) : (
            <Badge
              variant="secondary"
              className="rounded-full border-transparent bg-amber-100 px-3 py-1 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-300"
            >
              در انتظار پرداخت
            </Badge>
          )}

          {/* وضعیت کلی ارسال */}
          <Badge
            variant="outline"
            className="border-border text-foreground rounded-full px-3 py-1 text-sm"
          >
            {/* فرض بر این است که فیلد isDelivered دارید */}
            {order.isDelivered ? "تحویل داده شده" : "در حال پردازش"}
          </Badge>
        </div>
      </div>

      <OrderTools id={order.id} />

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-3 xl:gap-6">
        {/* ستون راست: اطلاعات سفارش و آدرس */}
        <div className="min-w-0 space-y-5 xl:col-span-2">
          {/* بخش آدرس و اطلاعات کاربر */}
          <Card className="border-border rounded-2xl py-5 shadow-none">
            <CardHeader>
              <CardTitle className="text-lg">اطلاعات ارسال</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm leading-relaxed">
              <div className="flex items-start gap-2">
                <User className="text-muted-foreground mt-1 h-4 w-4 shrink-0" />
                <span>تحویل گیرنده: {shippingAddress?.fullName}</span>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="text-muted-foreground mt-1 h-4 w-4 shrink-0" />
                <span dir="ltr" className="w-full text-right font-medium">
                  {shippingAddress?.phone}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="text-muted-foreground mt-1 h-4 w-4 shrink-0" />
                <span>
                  {shippingAddress?.city}، {shippingAddress?.streetAddress}
                  <br />
                  <span className="text-muted-foreground mt-1 block text-xs">
                    کد پستی: {shippingAddress?.postalCode}
                  </span>
                </span>
              </div>
            </CardContent>
          </Card>

          {/* لیست محصولات سفارش داده شده */}
          <Card className="border-border rounded-2xl py-5 shadow-none">
            <CardHeader>
              <CardTitle className="text-lg">محصولات سفارش</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="divide-y">
                {order.items?.map((item: any) => (
                  <div
                    key={item.id || item.productId}
                    className="flex min-w-0 items-center gap-3 py-4"
                  >
                    {/* تصویر محصول */}
                    <div className="bg-muted relative h-16 w-16 shrink-0 overflow-hidden rounded-md border">
                      <Image
                        // استفاده از ?. برای جلوگیری از کرش کردن در صورت نبود عکس
                        src={
                          getStorageUrl(
                            item.product?.images?.[0] || item.image,
                          ) || "/images/placeholder.svg"
                        }
                        alt={item.product?.name || item.name || "محصول"}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>

                    {/* اطلاعات محصول */}
                    <div className="min-w-0 flex-1 space-y-1">
                      <h4 className="line-clamp-2 text-sm font-medium md:text-base">
                        {item.product?.name || item.name}
                      </h4>
                      {item.variant && (
                        <p className="text-muted-foreground text-xs">
                          {/* نمایش ویژگی‌ها */}
                          تنوع:{" "}
                          {item.variant?.name ||
                            item.variant?.color ||
                            item.variant?.title}
                        </p>
                      )}
                      <p className="text-sm font-semibold">
                        {formatPrice(item.price)}
                      </p>
                    </div>

                    {/* تعداد */}
                    <div className="bg-muted shrink-0 rounded-lg px-3 py-1 text-center">
                      <span className="text-muted-foreground block text-[10px] sm:text-xs">
                        تعداد
                      </span>
                      <span className="text-sm font-bold sm:text-base">
                        {item.qty}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ستون چپ: خلاصه فاکتور و پرداخت */}
        <div className="min-w-0 space-y-5">
          <Card className="border-border rounded-2xl py-5 shadow-none xl:sticky xl:top-6">
            <CardHeader>
              <CardTitle className="text-lg">خلاصه فاکتور</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-muted-foreground flex items-center gap-2 text-sm">
                <CalendarDays className="h-4 w-4" />
                {/* استفاده از date-fns-jalali برای فرمت تاریخ */}
                <span>
                  ثبت شده در:{" "}
                  {format(new Date(order.createdAt), "yyyy/MM/dd HH:mm")}
                </span>
              </div>

              <Separator />

              <div className="space-y-3 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-muted-foreground">
                    مبلغ کل محصولات:
                  </span>
                  <span>{formatPrice(order.itemsPrice)} </span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-muted-foreground">
                    مالیات بر ارزش افزوده:
                  </span>
                  <span>{formatPrice(order.taxPrice)} </span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-muted-foreground">هزینه ارسال:</span>
                  <span>پس کرایه (پرداخت در محل)</span>
                </div>
              </div>

              <Separator />

              <div className="flex flex-wrap items-center justify-between gap-2 text-base font-bold">
                <span>مبلغ قابل پرداخت:</span>
                <span className="text-primary">
                  {formatPrice(order.totalPrice)}
                </span>
              </div>

              {/* دکمه پرداخت در صورت نیاز */}
              {!isPaid && isOnlinePayment && (
                <div className="mt-4 flex flex-col gap-3 border-t pt-4">
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center text-sm leading-7 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
                    پرداخت این سفارش انجام نشده است. جهت نهایی شدن، لطفاً پرداخت
                    را انجام دهید.
                  </div>
                  <RetryPaymentButton
                    orderId={order.id}
                    amount={order.totalPrice}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
