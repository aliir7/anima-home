import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import formatPrice from "@/lib/utils/formatPrice";
import type { Cart } from "@/types";
import { ArrowLeft, Truck } from "lucide-react";
import Link from "next/link";
import CouponForm from "./CouponForm";

type CartSummaryProps = { cart: Cart };

function CartSummary({ cart }: CartSummaryProps) {
  return (
    <Card className="bg-card border-border min-w-0 rounded-2xl py-0 shadow-none md:rounded-3xl">
      <CardContent className="space-y-5 p-4 md:p-6">
        <h2 className="text-foreground text-lg font-semibold">خلاصه سفارش</h2>
        <dl className="space-y-3 text-sm leading-7">
          <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
            <dt className="text-muted-foreground">قیمت کالاها ({cart.items.length})</dt>
            <dd className="text-foreground">{formatPrice(cart.itemsPrice)}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
            <dt className="text-muted-foreground">مالیات</dt>
            <dd className="text-foreground">{formatPrice(cart.taxPrice)}</dd>
          </div>
          {!!cart.discountAmount && cart.discountAmount > 0 && (
            <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-green-800 dark:text-green-300">
              <dt>تخفیف ({cart.couponCode})</dt>
              <dd>−{formatPrice(cart.discountAmount)}</dd>
            </div>
          )}
          <div className="bg-muted space-y-2 rounded-xl p-3">
            <dt className="text-foreground flex items-center gap-2 font-medium"><Truck aria-hidden="true" className="text-ring size-5" /> هزینه ارسال</dt>
            <dd className="text-muted-foreground text-xs leading-6">
              به عهده مشتری (تیپاکس). هزینه ارسال در مرحله بعد و بر اساس آدرس مقصد توسط تیپاکس محاسبه خواهد شد.
            </dd>
          </div>
        </dl>
        <CouponForm appliedCode={cart.couponCode} />
        <Separator />
        <dl className="bg-secondary text-secondary-foreground space-y-2 rounded-xl p-4">
          <dt className="text-sm font-medium">مبلغ قابل پرداخت</dt>
          <dd className="break-words text-xl leading-relaxed font-bold md:text-2xl">{formatPrice(cart.totalPrice)}</dd>
        </dl>
        <div className="space-y-2">
          <Button className="min-h-12 w-full rounded-full" asChild size="lg">
            <Link href="/shop/checkout/shipping-address">ادامه فرآیند خرید <ArrowLeft aria-hidden="true" /></Link>
          </Button>
          <Button asChild variant="ghost" className="text-muted-foreground min-h-11 w-full rounded-full">
            <Link href="/shop">ادامه مشاهده محصولات</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default CartSummary;
