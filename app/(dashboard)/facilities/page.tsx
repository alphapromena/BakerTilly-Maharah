"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowUpRight, Building2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChipBar } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { FACILITIES, CITY_COUNT } from "@/lib/mock-data";
import { facilityStatusTone } from "@/lib/ui-meta";
import { useI18n } from "@/lib/i18n/provider";
import { cn, fmt } from "@/lib/utils";
import type { Facility } from "@/lib/types";

type Filter = "all" | "critical" | "high" | "compliance";

function occPct(f: Facility) {
  return Math.round((f.current_occupancy / f.capacity) * 100);
}

export default function FacilitiesPage() {
  const { t, tf } = useI18n();
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    return FACILITIES.filter((f) => {
      if (filter === "critical" && f.status !== "critical") return false;
      if (filter === "high" && occPct(f) < 92) return false;
      if (filter === "compliance" && f.alerts_count === 0) return false;
      if (query) {
        const hay = `${f.name_en} ${f.name_ar} ${f.city_en} ${f.city_ar} ${f.id}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [filter, q]);

  const chips = [
    { key: "all", label: t("facilities.filterAll"), count: FACILITIES.length },
    { key: "critical", label: t("facilities.filterCritical"), count: FACILITIES.filter((f) => f.status === "critical").length },
    { key: "high", label: t("facilities.filterHighOccupancy"), count: FACILITIES.filter((f) => occPct(f) >= 92).length },
    { key: "compliance", label: t("facilities.filterCompliance"), count: FACILITIES.filter((f) => f.alerts_count > 0).length },
  ];

  return (
    <div>
      <PageHeader
        title={t("facilities.title")}
        subtitle={t("facilities.subtitle", { n: FACILITIES.length, c: CITY_COUNT })}
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <ChipBar chips={chips} value={filter} onChange={(k) => setFilter(k as Filter)} />
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("facilities.searchPlaceholder")}
            className="h-10 w-full rounded-lg border border-border bg-card ps-10 pe-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/30"
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="border-b border-border text-start text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 text-start font-semibold">{t("facilities.colName")}</th>
                <th className="px-4 py-3 text-start font-semibold">{t("facilities.colCity")}</th>
                <th className="px-4 py-3 text-start font-semibold">{t("facilities.colOccupancy")}</th>
                <th className="px-4 py-3 text-start font-semibold">{t("facilities.colOccupancyPct")}</th>
                <th className="px-4 py-3 text-start font-semibold">{t("facilities.colMeals")}</th>
                <th className="px-4 py-3 text-center font-semibold">{t("facilities.colAlerts")}</th>
                <th className="px-4 py-3 text-start font-semibold">{t("facilities.colStatus")}</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((f) => {
                const pct = occPct(f);
                return (
                  <tr key={f.id} className="border-b border-border last:border-0 transition-colors hover:bg-secondary/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
                          <Building2 className="size-4" />
                        </span>
                        <div>
                          <div className="font-medium text-foreground">{tf(f, "name")}</div>
                          <div className="text-xs text-muted-foreground">{t(`facilityType.${f.type}`)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{tf(f, "city")}</td>
                    <td className="px-4 py-3 tabular text-foreground">
                      {fmt(f.capacity)} / {fmt(f.current_occupancy)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Progress
                          value={pct}
                          className="h-1.5 w-20"
                          barClassName={cn(
                            pct >= 95 ? "bg-danger" : pct >= 90 ? "bg-warning" : "bg-primary",
                          )}
                        />
                        <span className="tabular text-xs font-medium text-foreground">{pct}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 tabular text-foreground">{fmt(f.meals_today)}</td>
                    <td className="px-4 py-3 text-center">
                      {f.alerts_count > 0 ? (
                        <Badge tone="danger">{f.alerts_count}</Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={facilityStatusTone[f.status]} dot>
                        {t(`facilityStatus.${f.status}`)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-end">
                      <Link
                        href={`/facilities/${f.id}`}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                      >
                        {t("common.view")}
                        <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <div className="py-12 text-center text-sm text-muted-foreground">{t("common.noResults")}</div>
        )}
      </Card>
    </div>
  );
}
