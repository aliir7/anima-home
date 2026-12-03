"use client";

import { useId } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartNoAxesCombined } from "lucide-react";
import formatPrice from "@/lib/utils/formatPrice";

type AdminChartProps = {
  data: { salesData: { months: string; totalSales: string | null }[] };
};

const compactNumber = new Intl.NumberFormat("fa-IR", { notation: "compact", maximumFractionDigits: 1 });
const monthLabel = new Intl.NumberFormat("fa-IR", { useGrouping: false, minimumIntegerDigits: 2 });
const monthKey = (value: string) => {
  const [month, year] = value.split("/").map(Number);
  return year * 12 + month;
};

export default function AdminChart({ data }: AdminChartProps) {
  const gradient = useId().replace(/:/g, "");
  const rows = data.salesData
    .filter((row) => row.totalSales !== null && Number.isFinite(Number(row.totalSales)))
    .map((row) => ({ months: row.months, totalSales: Number(row.totalSales) }))
    .sort((a, b) => monthKey(a.months) - monthKey(b.months));

  if (!rows.length) {
    return (
      <div className="bg-muted/40 text-muted-foreground flex h-64 flex-col items-center justify-center gap-3 rounded-xl text-sm">
        <ChartNoAxesCombined aria-hidden="true" className="size-8 text-ring" />
        هنوز داده فروشی برای نمایش وجود ندارد.
      </div>
    );
  }

  return (
    <div className="h-64 min-w-0 w-full md:h-80" dir="ltr">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <AreaChart data={rows} margin={{ top: 16, right: 12, left: 0, bottom: 8 }} accessibilityLayer>
          <defs>
            <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
          <XAxis dataKey="months" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} tickMargin={12} minTickGap={16} tickFormatter={(value: string) => value.split("/").map((part) => monthLabel.format(Number(part))).join("/")} />
          <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={66} tickFormatter={(value: number) => compactNumber.format(value)} />
          <Tooltip
            cursor={{ stroke: "var(--ring)", strokeDasharray: "4 4" }}
            contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, direction: "rtl", color: "var(--foreground)" }}
            labelStyle={{ color: "var(--muted-foreground)" }}
            itemStyle={{ color: "var(--foreground)" }}
            labelFormatter={(value) => `ماه میلادی: ${value}`}
            formatter={(value) => [formatPrice(Number(value)), "فروش"]}
          />
          <Area type="linear" dataKey="totalSales" stroke="var(--primary)" strokeWidth={2.5} fill={`url(#${gradient})`} dot={rows.length === 1 ? { r: 4, fill: "var(--primary)" } : false} activeDot={{ r: 5, fill: "var(--primary)", stroke: "var(--card)", strokeWidth: 2 }} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
