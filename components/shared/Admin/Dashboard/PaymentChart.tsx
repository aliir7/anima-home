"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { CreditCard } from "lucide-react";

const numberFormat = new Intl.NumberFormat("fa-IR");
const percentFormat = new Intl.NumberFormat("fa-IR", { style: "percent", maximumFractionDigits: 0 });

export default function PaymentChart({ paid, unpaid }: { paid: number; unpaid: number }) {
  const total = paid + unpaid;
  const data = [
    { name: "پرداخت‌شده", value: paid, color: "var(--primary)" },
    { name: "پرداخت‌نشده", value: unpaid, color: "var(--payment-unpaid)" },
  ];
  const segments = data.filter((item) => item.value > 0);
  if (!total) return (
    <div className="text-muted-foreground bg-muted/40 flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl text-sm">
      <CreditCard aria-hidden="true" className="size-8 text-ring" />
      هنوز سفارشی برای تحلیل وجود ندارد.
    </div>
  );
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-3 [--payment-unpaid:#a16207] dark:[--payment-unpaid:#9a642f]">
      <div dir="ltr" className="relative h-52 w-full max-w-64">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <PieChart accessibilityLayer>
            <Pie data={segments} dataKey="value" nameKey="name" innerRadius="69%" outerRadius="92%" paddingAngle={paid && unpaid ? 4 : 0} cornerRadius={5} stroke="none" startAngle={90} endAngle={-270} isAnimationActive={false}>
              {segments.map((item) => <Cell key={item.name} fill={item.color} />)}
            </Pie>
            <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, direction: "rtl", color: "var(--foreground)" }} itemStyle={{ color: "var(--foreground)" }} formatter={(value) => [numberFormat.format(Number(value)), "سفارش"]} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1">
          <span className="text-foreground text-3xl font-bold tabular-nums">{percentFormat.format(paid / total)}</span>
          <span className="text-muted-foreground text-xs">پرداخت شده</span>
        </div>
      </div>
      <dl className="w-full space-y-3">
        {data.map((item) => (
          <div key={item.name} className="flex items-center justify-between gap-2 text-sm">
            <dt className="text-muted-foreground flex items-center gap-2"><span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />{item.name}</dt>
            <dd className="text-foreground font-medium tabular-nums">{numberFormat.format(item.value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
