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
import { OCCUPANCY_TREND } from "@/lib/mock-data";

export function OccupancyChart() {
  return (
    <div dir="ltr" className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={OCCUPANCY_TREND} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="occ-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0e7c66" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#0e7c66" stopOpacity={0} />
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
            domain={[75, 95]}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
            width={42}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #e6ebea",
              fontSize: 12,
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
            }}
            formatter={(v) => [`${v}%`, "Occupancy"]}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#0e7c66"
            strokeWidth={2.5}
            fill="url(#occ-grad)"
            dot={false}
            activeDot={{ r: 4, fill: "#0e7c66" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
