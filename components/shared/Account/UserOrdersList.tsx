import Link from "next/link";

import { Order } from "@/types";
import { format } from "date-fns-jalali";
import formatPrice from "@/lib/utils/formatPrice";
import { Badge } from "@/components/ui/badge";
import { Activity } from "react";
import { ChevronLeft, PackageOpen } from "lucide-react";
import EmptyState from "../Page/EmptyState";

type UserOrdersListProps = {
  orders: Order[];
};

export default function UserOrdersList({ orders }: UserOrdersListProps) {
  if (orders.length === 0) {
    return (
      <EmptyState icon={PackageOpen} title="هنوز سفارشی ثبت نکرده‌اید" description="سفارش‌های ثبت‌شده در این بخش نمایش داده می‌شوند." />
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <Link
          key={order.id}
          href={`/my-account/orders/order/${order.id}`}
          className="bg-card text-card-foreground border-border hover:border-ring block rounded-2xl border p-4 motion-safe:transition-colors focus-visible:outline-ring focus-visible:outline-2 md:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <p className="text-muted-foreground text-sm">
                {format(order.createdAt, "yyyy/MM/dd")}
              </p>

              <div className="space-y-1">
                <p className="text-muted-foreground break-all text-xs font-normal">
                  کدرهگیری: {order.refNumber}
                </p>
                <p className="font-medium">
                  مبلغ: {formatPrice(order.totalPrice)}
                </p>
              </div>
            </div>

            <Activity
              mode={order.paymentMethod === "ONLINE" ? "visible" : "hidden"}
            >
              <div className="flex flex-col items-end gap-2">
                <Badge
                  variant="outline"
                  className="rounded-full border-border px-3 py-1 text-foreground"
                >
                  {order.paymentMethod === "ONLINE"
                    ? "پرداخت آنلاین"
                    : "کارت به کارت"}
                </Badge>
                <Badge
                  variant={order.isPaid ? "default" : "destructive"}
                  className={order.isPaid ? "rounded-full border-transparent bg-green-100 px-3 py-1 text-green-800 dark:bg-green-950 dark:text-green-300" : "rounded-full px-3 py-1"}
                >
                  {order.isPaid ? "پرداخت شده" : "ناموفق"}
                </Badge>
              </div>
            </Activity>
            <Activity
              mode={order.paymentMethod === "CARD" ? "visible" : "hidden"}
            >
              <div className="flex flex-col items-end gap-2">
                <Badge
                  variant="outline"
                  className="rounded-full border-border px-3 py-1 text-foreground"
                >
                  {order.paymentMethod === "ONLINE"
                    ? "پرداخت آنلاین"
                    : "کارت به کارت"}
                </Badge>
                <Badge
                  variant={order.isPaid ? "default" : "destructive"}
                  className={
                    !order.isPaid
                      ? "rounded-full border-transparent bg-amber-100 px-3 py-1 text-amber-900 dark:bg-amber-950 dark:text-amber-300"
                      : "rounded-full border-transparent bg-green-100 px-3 py-1 text-green-800 dark:bg-green-950 dark:text-green-300"
                  }
                >
                  {order.isPaid ? "پرداخت شده" : "در انتظار پرداخت"}
                </Badge>
              </div>
            </Activity>
          </div>
          <div className="border-border text-primary mt-4 flex items-center justify-between gap-2 border-t pt-3 text-sm font-medium"><span>مشاهده جزئیات سفارش</span><ChevronLeft aria-hidden="true" className="size-4" /></div>
        </Link>
      ))}
    </div>
  );
}
