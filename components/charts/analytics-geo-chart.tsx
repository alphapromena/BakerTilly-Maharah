"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n/provider";
import { cn, fmt } from "@/lib/utils";
import { GEO_DISTRIBUTION } from "@/lib/mock-data";

const TEAL = "#0E7C66";
const GOLD = "#A98445";

export function AnalyticsGeoChart() {
  const { t, locale } = useI18n();
  const [hover, setHover] = useState<number | null>(null);

  const rows = [...GEO_DISTRIBUTION].sort((a, b) => b.requests - a.requests);
  const maxReq = Math.max(...rows.map((r) => r.requests));
  const maxCli = Math.max(...rows.map((r) => r.clients));

  return (
    <div>
      {/* legend */}
      <div className="mb-3 flex items-center gap-4 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full" style={{ background: TEAL }} />
          {t("analytics.requests")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full" style={{ background: GOLD }} />
          {t("analytics.clients")}
        </span>
      </div>

      <div className="space-y-3">
        {rows.map((r, i) => {
          const name = locale === "ar" ? r.ar : r.en;
          const ratio = (r.requests / r.clients).toFixed(1);
          return (
            <div
              key={r.key}
              className="group relative"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover((h) => (h === i ? null : h))}
            >
              <div className="mb-1 flex items-center justify-between text-[12px]">
                <span className="font-medium text-foreground">{name}</span>
                <span className="tabular text-[11px] text-muted-foreground">
                  {fmt(r.requests)} · {fmt(r.clients)}
                </span>
              </div>
              <div className="space-y-1">
                <Bar value={r.requests} max={maxReq} color={TEAL} hover={hover === i} />
                <Bar value={r.clients} max={maxCli} color={GOLD} hover={hover === i} />
              </div>
              {hover === i && (
                <div className="pointer-events-none absolute -top-1 end-0 z-20 -translate-y-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-[11px] shadow-soft-lg">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full" style={{ background: TEAL }} />
                    <span className="tabular font-semibold text-foreground">{fmt(r.requests)}</span>
                    <span className="text-muted-foreground">{t("analytics.requests")}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full" style={{ background: GOLD }} />
                    <span className="tabular font-semibold text-foreground">{fmt(r.clients)}</span>
                    <span className="text-muted-foreground">{t("analytics.clients")}</span>
                  </div>
                  <div className="mt-0.5 text-muted-foreground">{t("analytics.reqPerClient", { v: ratio })}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Bar({ value, max, color, hover }: { value: number; max: number; color: string; hover: boolean }) {
  return (
    <div className="relative h-4 w-full overflow-hidden rounded">
      <div className="absolute inset-0 rounded bg-secondary/40" />
      <div
        className={cn("relative h-full rounded transition-all", hover && "brightness-110")}
        style={{ width: `${(value / max) * 100}%`, background: color, minWidth: 6 }}
      />
    </div>
  );
}
