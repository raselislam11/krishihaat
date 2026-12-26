"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatTaka } from "@/lib/format";

// "2026-12" ফরম্যাটের মাসকে "Dec 2026" দেখাই
function monthLabel(month: string) {
  const [year, monthNumber] = month.split("-");
  const date = new Date(Number(year), Number(monthNumber) - 1, 1);
  if (Number.isNaN(date.getTime())) return month;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(date);
}

// admin ড্যাশবোর্ডের মাসিক আয়ের Recharts bar chart
export function RevenueChart({
  data,
}: {
  data: { month: string; revenue: number }[];
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-dashed text-center">
        <span className="text-3xl">📊</span>
        <p className="mt-2 text-sm font-medium">No revenue data yet</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Valid payments will appear here month by month.
        </p>
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis
            dataKey="month"
            tickFormatter={monthLabel}
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tickFormatter={(value) => `৳${Number(value).toLocaleString("en-BD")}`}
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={72}
          />
          <Tooltip
            formatter={(value) => [formatTaka(Number(value)), "Revenue"]}
            labelFormatter={(label) => monthLabel(String(label))}
            cursor={{ fill: "rgba(5, 150, 105, 0.08)" }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              fontSize: 12,
            }}
          />
          <Bar dataKey="revenue" fill="#059669" radius={[8, 8, 0, 0]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
