"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { INCIDENTS_6M } from "@/lib/mock-data";
import { useI18n } from "@/lib/i18n/provider";

const STACKS = [
  { key: "ppe", labelKey: "alertTypes.ppe_violation", color: "#0e7c66" },
  { key: "overcrowding", labelKey: "alertTypes.overcrowding", color: "#14ccab" },
  { key: "fall", labelKey: "alertTypes.fall_detected", color: "#a98445" },
  { key: "smoking", labelKey: "alertTypes.smoking", color: "#2d7ff9" },
  { key: "heat", labelKey: "alertTypes.heat_stress", color: "#f59e0b" },
] as const;

export function AnalyticsIncidentsChart() {
  const { locale, t } = useI18n();
  const data = INCIDENTS_6M.map((m) => ({
    ...m,
    label: locale === "ar" ? m.ar : m.en,
  }));

  return (
    <div dir="ltr" className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 6, right: 8, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#eef2f1" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "#64748b" }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
            width={32}
          />
          <Tooltip
            cursor={{ fill: "rgba(14,124,102,0.06)" }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #e6ebea",
              fontSize: 12,
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
            }}
          />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
          {STACKS.map((s) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={t(s.labelKey)}
              stackId="incidents"
              fill={s.color}
              maxBarSize={40}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
