import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Metadata } from "next";
import { getOrderSummary } from "@/lib/actions/order.actions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BadgeDollarSign, CreditCard, Users, Barcode, ArrowLeft, Plus, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { format } from "date-fns-jalali";
import AdminChart from "@/components/shared/Admin/AdminChart";
import Link from "next/link";
import formatPrice from "@/lib/utils/formatPrice";
import AdminPageHeading from "@/components/shared/Admin/AdminPageHeading";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "داشبورد",
};

export default async function AdminDashboardPage() {
  const summary = await getOrderSummary();

  return (
    <div className="min-w-0 space-y-6">
      <AdminPageHeading title="داشبورد مدیریت" description="نمای کلی فروش، سفارش‌ها، مشتریان و محصولات آنیماهوم.">
        <Button asChild className="min-h-11 rounded-full"><Link href="/admin/products/new"><Plus aria-hidden="true" /> افزودن محصول</Link></Button>
      </AdminPageHeading>

      <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="مجموع درآمد" icon={BadgeDollarSign} featured>
          {formatPrice(Number(summary.ordersPrice))}
        </MetricCard>
        <MetricCard title="تعداد سفارش‌ها" icon={CreditCard}>{summary.ordersCount}</MetricCard>
        <MetricCard title="مشتریان" icon={Users}>{summary.usersCount}</MetricCard>
        <MetricCard title="محصولات" icon={Barcode}>{summary.productsCount}</MetricCard>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>روند فروش</CardTitle>
            <p className="text-muted-foreground text-sm">مجموع فروش به تفکیک ماه، بر اساس داده‌های موجود.</p>
          </CardHeader>
          <CardContent>
            <AdminChart
              data={{
                salesData: summary.salesData,
              }}
            />
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-2"><CardTitle>آخرین سفارش‌ها</CardTitle><p className="text-muted-foreground text-sm">سفارش‌های اخیر ثبت‌شده</p></div>
            <Button asChild variant="outline" className="min-h-11 rounded-full"><Link href="/admin/orders">همه سفارش‌ها <ArrowLeft aria-hidden="true" /></Link></Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">خریدار</TableHead>
                  <TableHead className="text-right">تاریخ</TableHead>
                  <TableHead className="text-right">مبلغ</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {summary.latestOrders.length === 0 && (
                  <TableRow><TableCell colSpan={4} className="text-muted-foreground text-center">هنوز سفارشی برای نمایش وجود ندارد.</TableCell></TableRow>
                )}
                {summary.latestOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      {order?.user?.name ? order.user.name : "کاربر حذف‌شده"}
                    </TableCell>
                    <TableCell>
                      {format(order.createdAt, "yyyy/MM/dd")}
                    </TableCell>
                    <TableCell>{formatPrice(order.totalPrice)}</TableCell>
                    <TableCell>
                      <Link href={`/admin/orders/order/${order.id}`}>
                        <span className="text-primary inline-flex min-h-11 items-center gap-1 font-medium hover:underline underline-offset-4">جزئیات <ArrowLeft aria-hidden="true" className="size-3.5" /></span>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({ title, icon: Icon, featured = false, children }: { title: string; icon: LucideIcon; featured?: boolean; children: ReactNode }) {
  return (
    <Card className={featured ? "admin-kpi admin-kpi-featured" : "admin-kpi"}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 px-4 pb-0">
        <CardTitle className="text-sm leading-6 font-medium">{title}</CardTitle>
        <Icon aria-hidden="true" />
      </CardHeader>
      <CardContent className="px-4">
        <div className="text-xl leading-relaxed font-bold tabular-nums 2xl:text-2xl">{children}</div>
      </CardContent>
    </Card>
  );
}
