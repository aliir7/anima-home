import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ArrowLeft, BadgeDollarSign, Barcode, CreditCard, FolderKanban, Plus, Users, type LucideIcon } from "lucide-react";
import { format } from "date-fns-jalali";
import Link from "next/link";
import { getOrderSummary } from "@/lib/actions/order.actions";
import { getAllProjects } from "@/db/queries/projectQueries";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import BrandMark from "@/components/shared/Header/BrandMark";
import AdminChart from "@/components/shared/Admin/AdminChart";
import DashboardPanel from "@/components/shared/Admin/Dashboard/DashboardPanel";
import LiveClock from "@/components/shared/Admin/Dashboard/LiveClock";
import PaymentChart from "@/components/shared/Admin/Dashboard/PaymentChart";
import formatPrice from "@/lib/utils/formatPrice";

export const metadata: Metadata = { title: "داشبورد" };
const numberFormat = new Intl.NumberFormat("fa-IR");

export default async function AdminDashboardPage() {
  const [summary, projectsResult] = await Promise.all([
    getOrderSummary(),
    getAllProjects({ page: 1, pageSize: 5 }),
  ]);
  const paid = summary.latestOrders.filter((order) => order.isPaid).length;

  return (
    <div className="@container/dashboard min-w-0 space-y-5 md:space-y-6">
      <header className="bg-hero-surface text-hero-cream relative isolate overflow-hidden rounded-2xl p-5 md:rounded-3xl md:p-7">
        <BrandMark className="pointer-events-none absolute -end-10 -bottom-16 -z-10 size-64 opacity-[0.06]" />
        <div className="flex flex-col gap-5 @3xl/dashboard:flex-row @3xl/dashboard:items-center @3xl/dashboard:justify-between">
          <div className="min-w-0 space-y-3">
            <p dir="ltr" lang="en" className="text-hero-gold w-fit text-[10px] tracking-[0.22em]">ANIMA HOME / MANAGEMENT</p>
            <h1 className="text-2xl font-bold leading-relaxed md:text-3xl">داشبورد مدیریت</h1>
            <p className="text-hero-cream/85 max-w-lg text-sm leading-7">نمای کلی فعالیت‌ها، فروش و پروژه‌های اخیر آنیماهوم.</p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button asChild className="bg-hero-cta text-hero-olive hover:bg-hero-cta-hover min-h-11 rounded-full"><Link href="/admin/products/new"><Plus aria-hidden="true" /> افزودن محصول</Link></Button>
              <Button asChild variant="outline" className="border-hero-cream/30 text-hero-cream hover:bg-hero-cream/10 hover:text-hero-cream min-h-11 rounded-full bg-transparent"><Link href="/admin/projects"><FolderKanban aria-hidden="true" /> مدیریت پروژه‌ها</Link></Button>
            </div>
          </div>
          <LiveClock />
        </div>
      </header>

      <section aria-label="شاخص‌های مدیریت" className="grid min-w-0 grid-cols-1 gap-3 @md/dashboard:grid-cols-2 @4xl/dashboard:grid-cols-4 md:gap-4">
        <MetricCard title="مجموع درآمد" description="سفارش‌های پرداخت‌شده" icon={BadgeDollarSign} featured>
          {formatPrice(Number(summary.ordersPrice))}
        </MetricCard>
        <MetricCard title="تعداد سفارش‌ها" icon={CreditCard}>{numberFormat.format(Number(summary.ordersCount))}</MetricCard>
        <MetricCard title="مشتریان" icon={Users}>{numberFormat.format(Number(summary.usersCount))}</MetricCard>
        <MetricCard title="محصولات" icon={Barcode}>{numberFormat.format(Number(summary.productsCount))}</MetricCard>
      </section>

      <div className="grid min-w-0 grid-cols-1 gap-4 @4xl/dashboard:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
        <DashboardPanel title="روند فروش" description="مبلغ سفارش‌های پرداخت‌شده بر حسب تومان، به تفکیک ماه میلادی">
          <AdminChart data={{ salesData: summary.salesData }} />
        </DashboardPanel>
        <DashboardPanel title="وضعیت پرداخت" description={`بر اساس ${numberFormat.format(summary.latestOrders.length)} سفارش اخیر، نه کل سفارش‌ها`}>
          <PaymentChart paid={paid} unpaid={summary.latestOrders.length - paid} />
        </DashboardPanel>
      </div>

      <div className="grid min-w-0 grid-cols-1 items-start gap-4 @6xl/dashboard:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <DashboardPanel title="آخرین سفارش‌ها" description="پیگیری سفارش‌های ثبت‌شده" href="/admin/orders" linkLabel="همه سفارش‌ها">
          <div className="admin-table">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-start">خریدار</TableHead>
                  <TableHead className="text-start">تاریخ</TableHead>
                  <TableHead className="text-start">مبلغ</TableHead>
                  <TableHead className="text-start">پرداخت</TableHead>
                  <TableHead className="text-start">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.latestOrders.length === 0 && <TableRow><TableCell colSpan={5} className="text-muted-foreground text-center">هنوز سفارشی ثبت نشده است.</TableCell></TableRow>}
                {summary.latestOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order?.user?.name ? order.user.name : "کاربر حذف‌شده"}</TableCell>
                    <TableCell>{format(order.createdAt, "yyyy/MM/dd")}</TableCell>
                    <TableCell>{formatPrice(order.totalPrice)}</TableCell>
                    <TableCell><Badge variant="outline" className={order.isPaid ? "border-transparent bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300" : "border-transparent bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300"}>{order.isPaid ? "پرداخت‌شده" : "پرداخت‌نشده"}</Badge></TableCell>
                    <TableCell><Button asChild variant="ghost" className="min-h-11 rounded-full"><Link href={`/admin/orders/order/${order.id}`}>جزئیات <ArrowLeft aria-hidden="true" className="size-4" /></Link></Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </DashboardPanel>
        <DashboardPanel title="پروژه‌های اخیر" description="آخرین پروژه‌ها بر اساس تاریخ ایجاد" href="/admin/projects" linkLabel="همه پروژه‌ها">
          {!projectsResult.success ? (
            <p role="status" className="admin-error text-sm">در دریافت پروژه‌های اخیر مشکلی پیش آمد.</p>
          ) : projectsResult.data.length === 0 ? (
            <div className="text-muted-foreground bg-muted/40 flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl p-4 text-sm">
              <FolderKanban aria-hidden="true" className="size-7 text-ring" /> هنوز پروژه‌ای ثبت نشده است.
            </div>
          ) : (
            <ul className="divide-border divide-y">
              {projectsResult.data.map((project) => (
                <li key={project.id} className="flex min-w-0 items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="bg-secondary text-secondary-foreground flex size-11 shrink-0 items-center justify-center rounded-xl"><FolderKanban aria-hidden="true" className="size-5" /></div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-foreground break-words text-sm font-semibold leading-6">{project.title}</p>
                    <p className="text-muted-foreground text-xs leading-6">{project.category?.name ?? "بدون دسته‌بندی"}</p>
                    <p className="text-muted-foreground text-xs tabular-nums">{project.createdAt ? format(project.createdAt, "yyyy/MM/dd") : "—"}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </DashboardPanel>
      </div>
    </div>
  );
}

function MetricCard({ title, icon: Icon, featured = false, description, children }: { title: string; icon: LucideIcon; featured?: boolean; description?: string; children: ReactNode }) {
  return (
    <article className={`border-border flex min-w-0 flex-col gap-3 rounded-2xl border p-4 md:p-5 ${featured ? "bg-secondary text-secondary-foreground" : "bg-card text-card-foreground"}`}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium leading-6">{title}</h2>
        <div className="bg-background text-primary flex size-10 shrink-0 items-center justify-center rounded-xl"><Icon aria-hidden="true" className="size-5" /></div>
      </div>
      <p className="break-words text-xl font-bold leading-relaxed tabular-nums 2xl:text-2xl">{children}</p>
      {description && <p className="text-muted-foreground text-xs leading-5">{description}</p>}
    </article>
  );
}
