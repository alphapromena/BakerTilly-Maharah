"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ENERGY_PER_FACILITY } from "@/lib/mock-data";
import { useI18n } from "@/lib/i18n/provider";

export function AnalyticsEnergyChart() {
  const { locale, t } = useI18n();
  const data = ENERGY_PER_FACILITY.map((f) => ({
    name: (locale === "ar" ? f.name_ar : f.name_en).replace(/^.*?—\s*/, ""),
    value: f.value,
  }));

  return (
    <div dir="ltr" className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 16, right: 8, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#eef2f1" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 10, fill: "#64748b" }}
            tickLine={false}
            axisLine={false}
            interval={0}
            angle={-20}
            textAnchor="end"
            height={48}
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
            formatter={(v) => [`${v} ${t("analytics.kwh")}`, t("analytics.energy")]}
          />
          <ReferenceLine
            y={38}
            stroke="#ef4444"
            strokeDasharray="5 4"
            label={{
              value: t("analytics.target"),
              position: "insideTopRight",
              fontSize: 11,
              fill: "#ef4444",
            }}
          />
          <Bar dataKey="value" fill="#2d7ff9" radius={[5, 5, 0, 0]} maxBarSize={34} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
