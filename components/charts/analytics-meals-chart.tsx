"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DAILY_MEALS } from "@/lib/mock-data";
import { fmt } from "@/lib/utils";

export function AnalyticsMealsChart() {
  return (
    <div dir="ltr" className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={DAILY_MEALS} margin={{ top: 6, right: 8, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="meals-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a98445" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#a98445" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#eef2f1" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
            interval={5}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
            width={48}
            tickFormatter={(v) => `${Math.round(v / 1000)}k`}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #e6ebea",
              fontSize: 12,
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
            }}
            formatter={(v) => [fmt(Number(v)), "Meals"]}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#a98445"
            strokeWidth={2.5}
            fill="url(#meals-grad)"
            dot={false}
            activeDot={{ r: 4, fill: "#a98445" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
