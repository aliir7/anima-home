"use client";

import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip } from "recharts";

type AdminChartProps = {
  data: { salesData: { months: string; totalSales: string | null }[] };
};

function AdminChart({ data }: AdminChartProps) {
  return (
    <ResponsiveContainer width="100%" height={280} minWidth={0}>
      <BarChart data={data.salesData} margin={{ top: 12, right: 12, left: 8, bottom: 8 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
        <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ background: "var(--card)", borderColor: "var(--border)", borderRadius: 12, color: "var(--foreground)" }} labelStyle={{ color: "var(--foreground)" }} formatter={(value) => [`${Number(value).toLocaleString("fa-IR")} تومان`, "فروش"]} />
        <XAxis
          dataKey="months"
          stroke="var(--muted-foreground)"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="var(--muted-foreground)"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          width={80}
          tickFormatter={(value) => Number(value).toLocaleString("fa-IR", { notation: "compact" })}
        />
        <Bar
          dataKey="totalSales"
          fill="currentColor"
          radius={[6, 6, 0, 0]}
          maxBarSize={56}
          isAnimationActive={false}
          className="fill-primary"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default AdminChart;
