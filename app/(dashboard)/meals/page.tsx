"use client";

import { useMemo, useState } from "react";
import { ShieldAlert, ShieldCheck, Clock, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChipBar } from "@/components/ui/tabs";
import { Avatar } from "@/components/ui/avatar";
import { useI18n } from "@/lib/i18n/provider";
import { useApp } from "@/lib/state/app-store";
import { MEALS, getWorker } from "@/lib/mock-data";
import { toneBg, toneText } from "@/lib/ui-meta";
import { fmt, timeAgo, cn } from "@/lib/utils";
import type { MealStatus } from "@/lib/types";

const ROW_CAP = 100;

const mealStatusTone: Record<MealStatus, "success" | "danger" | "warning"> = {
  served: "success",
  fraud_attempt: "danger",
  no_show: "warning",
};

export default function MealsPage() {
  const { t, tf, locale } = useI18n();
  const { now } = useApp();
  const [filter, setFilter] = useState("all");

  const stats = useMemo(() => {
    let served = 0;
    let fraud = 0;
    let noShow = 0;
    for (const m of MEALS) {
      if (m.status === "served") served++;
      else if (m.status === "fraud_attempt") fraud++;
      else noShow++;
    }
    return { served, fraud, noShow };
  }, []);

  const filtered = useMemo(() => {
    return MEALS.filter((m) => {
      if (filter === "all") return true;
      if (filter === "fraud") return m.status === "fraud_attempt";
      return m.mealType === filter;
    });
  }, [filter]);

  const rows = filtered.slice(0, ROW_CAP);
  const remaining = filtered.length - rows.length;

  const chips = [
    { key: "all", label: t("common.all"), count: MEALS.length },
    { key: "lunch", label: t("meals.lunch") },
    { key: "breakfast", label: t("meals.breakfast") },
    { key: "dinner", label: t("meals.dinner") },
    { key: "fraud", label: t("meals.fraudAttempts"), count: stats.fraud },
  ];

  return (
    <div>
      <PageHeader title={t("meals.title")} subtitle={t("meals.subtitle")} />

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={ShieldCheck}
          tone="success"
          label={t("meals.served")}
          value={stats.served}
        />
        <StatCard
          icon={ShieldAlert}
          tone="danger"
          label={t("meals.fraudAttempts")}
          value={stats.fraud}
        />
        <StatCard
          icon={Clock}
          tone="warning"
          label={t("meals.noShows")}
          value={stats.noShow}
        />
      </div>

      {/* Filter */}
      <div className="mt-5">
        <ChipBar chips={chips} value={filter} onChange={setFilter} />
      </div>

      {/* Meal log */}
      <Card className="mt-5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 text-start font-medium">{t("meals.colWorker")}</th>
                <th className="px-5 py-3 text-start font-medium">{t("meals.colMeal")}</th>
                <th className="px-5 py-3 text-start font-medium">{t("meals.colTime")}</th>
                <th className="px-5 py-3 text-start font-medium">{t("meals.colStatus")}</th>
                <th className="px-5 py-3 text-start font-medium">{t("meals.colCafeteria")}</th>
                <th className="px-5 py-3 text-start font-medium">{t("meals.colStaff")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => {
                const worker = getWorker(m.workerId);
                const isFraud = m.status === "fraud_attempt";
                return (
                  <tr
                    key={m.id}
                    className={cn(
                      "border-b border-border transition-colors duration-200 last:border-0",
                      isFraud ? "bg-danger/5 hover:bg-danger/10" : "hover:bg-secondary/50",
                    )}
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        {worker ? (
                          <Avatar name={tf(worker, "name")} hue={worker.avatarHue} size={36} />
                        ) : (
                          <span className="size-9 shrink-0 rounded-full bg-secondary" />
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {worker ? tf(worker, "name") : m.workerId}
                          </p>
                          <p className="truncate text-xs text-muted-foreground tabular">{m.workerId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">{t(`meals.${m.mealType}`)}</td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground tabular">
                        <Clock className="size-3.5" />
                        {timeAgo(m.timestamp, now, locale)}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center gap-1.5">
                        {isFraud && <ShieldAlert className="size-4 text-danger" />}
                        <Badge tone={mealStatusTone[m.status]} dot>
                          {t(`mealStatus.${m.status}`)}
                        </Badge>
                      </span>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">{tf(m, "cafeteria")}</td>
                    <td className="px-5 py-3 text-muted-foreground">{tf(m, "staff")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {rows.length === 0 && (
          <div className="px-5 py-12 text-center text-sm text-muted-foreground">
            {t("common.noResults")}
          </div>
        )}
        {remaining > 0 && (
          <div className="border-t border-border bg-secondary/30 px-5 py-3 text-center text-xs text-muted-foreground tabular">
            {t("common.showing", { n: fmt(rows.length), total: fmt(filtered.length) })}
            {" · "}
            {`+${fmt(remaining)}`}
          </div>
        )}
      </Card>
    </div>
  );
}

function StatCard({
  icon: Icon,
  tone,
  label,
  value,
}: {
  icon: LucideIcon;
  tone: "success" | "danger" | "warning";
  label: string;
  value: number;
}) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <span
        className={cn(
          "grid size-12 shrink-0 place-items-center rounded-xl",
          toneBg[tone],
          toneText[tone],
        )}
      >
        <Icon className="size-6" />
      </span>
      <div className="min-w-0">
        <p className="text-2xl font-bold text-foreground tabular">{fmt(value)}</p>
        <p className="truncate text-sm text-muted-foreground">{label}</p>
      </div>
    </Card>
  );
}
