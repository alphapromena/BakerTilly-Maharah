"use client";

import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { BY_NATIONALITY } from "@/lib/mock-data";
import { useI18n } from "@/lib/i18n/provider";
import { fmt } from "@/lib/utils";

const PALETTE = [
  "#0e7c66",
  "#14ccab",
  "#a98445",
  "#2d7ff9",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#10b981",
];

export function AnalyticsNationalityChart() {
  const { locale } = useI18n();
  const data = BY_NATIONALITY.map((n) => ({
    name: locale === "ar" ? n.ar : n.en,
    value: n.value,
  }));

  return (
    <div dir="ltr" className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={82}
            paddingAngle={2}
            stroke="#fff"
            strokeWidth={2}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #e6ebea",
              fontSize: 12,
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
            }}
            formatter={(v, n) => [fmt(Number(v)), n as string]}
          />
          <Legend
            verticalAlign="middle"
            align="right"
            layout="vertical"
            iconType="circle"
            wrapperStyle={{ fontSize: 12, lineHeight: "20px" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
