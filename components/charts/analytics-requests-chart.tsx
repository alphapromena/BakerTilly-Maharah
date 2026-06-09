"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n/provider";
import { cn, fmt } from "@/lib/utils";
import { REQUESTS_BY_SECTOR, REQUESTS_TOTAL } from "@/lib/mock-data";

export function AnalyticsRequestsChart() {
  const { t, locale } = useI18n();
  const [hover, setHover] = useState<number | null>(null);

  const rows = [...REQUESTS_BY_SECTOR].sort((a, b) => b.value - a.value);
  const max = rows[0].value;

  return (
    <div className="space-y-2.5">
      {rows.map((r, i) => {
        const pct = Math.round((r.value / REQUESTS_TOTAL) * 100);
        const name = locale === "ar" ? r.ar : r.en;
        const changeStr = `${r.change >= 0 ? "+" : ""}${r.change}%`;
        return (
          <div
            key={r.key}
            className="group flex items-center gap-3"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover((h) => (h === i ? null : h))}
          >
            <span className="w-28 shrink-0 truncate text-end text-[12.5px] font-medium text-foreground">{name}</span>
            <div className="relative h-7 flex-1">
              <div className="absolute inset-0 rounded-md bg-secondary/50" />
              <div
                className={cn(
                  "relative flex h-full items-center justify-end rounded-md bg-primary px-2 transition-all",
                  hover === i && "brightness-110",
                )}
                style={{ width: `${(r.value / max) * 100}%`, minWidth: 40 }}
              >
                <span className="tabular text-[11px] font-bold text-white">{fmt(r.value)}</span>
              </div>
              {hover === i && (
                <div className="pointer-events-none absolute -top-2 start-2 z-20 -translate-y-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-[11px] shadow-soft-lg">
                  <div className="font-semibold text-foreground">
                    {fmt(r.value)} · {pct}% {t("analytics.ofTotal")}
                  </div>
                  <div className={cn("tabular", r.change >= 0 ? "text-success" : "text-danger")}>
                    {t("analytics.vsLastMonth", { v: changeStr })}
                  </div>
                </div>
              )}
            </div>
            <span className="w-9 shrink-0 text-end text-[11px] tabular font-semibold text-muted-foreground">{pct}%</span>
          </div>
        );
      })}
    </div>
  );
}
