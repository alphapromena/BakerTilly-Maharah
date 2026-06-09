"use client";

import { useMemo } from "react";
import {
  Users,
  Building2,
  Gauge,
  UtensilsCrossed,
  BellRing,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { KpiCard } from "@/components/kpi-card";
import { FacilityMap } from "@/components/facility-map";
import { ActivityFeed } from "@/components/activity-feed";
import { AlertPanel } from "@/components/alert-panel";
import { OccupancyChart } from "@/components/charts/occupancy-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/lib/i18n/provider";
import { useApp } from "@/lib/state/app-store";
import {
  KPIS,
  ALERTS,
  KPI_SPARKS,
  NATIONALITY_GROUPS,
  FACILITY_STATUS_COUNTS,
} from "@/lib/mock-data";
import { fmt } from "@/lib/utils";

function LiveTitle({ children }: { children: React.ReactNode }) {
  return (
    <CardTitle className="flex items-center gap-2 text-[15px]">
      {children}
      <span className="live-indicator" />
    </CardTitle>
  );
}

export default function DashboardPage() {
  const { t, locale } = useI18n();
  const { mealsDelta, workersDelta, extraAlerts, resolvedIds } = useApp();

  const live = useMemo(() => {
    const all = [...extraAlerts, ...ALERTS].filter(
      (a) => a.status !== "resolved" && !resolvedIds.includes(a.id),
    );
    return {
      active: all.length,
      critical: all.filter((a) => a.severity === "critical").length,
      high: all.filter((a) => a.severity === "high").length,
      medium: all.filter((a) => a.severity === "medium").length,
    };
  }, [extraAlerts, resolvedIds]);

  const mealsServed = KPIS.mealsServed + mealsDelta;
  const totalWorkers = NATIONALITY_GROUPS.reduce((a, g) => a + g.value, 0);

  return (
    <div>
      <PageHeader title={t("dashboard.title")} subtitle={t("dashboard.subtitle")} />

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <KpiCard
          title={t("dashboard.kpiWorkers")}
          value={KPIS.totalWorkers + workersDelta}
          icon={Users}
          trend={{ pct: KPIS.workersTrend }}
          spark={KPI_SPARKS.workers}
          footer={
            <div>
              <div className="flex h-1.5 w-full overflow-hidden rounded-full">
                {NATIONALITY_GROUPS.map((g) => (
                  <div
                    key={g.key}
                    style={{ width: `${(g.value / totalWorkers) * 100}%`, background: g.color }}
                  />
                ))}
              </div>
              <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
                {NATIONALITY_GROUPS.map((g) => (
                  <span key={g.key} className="inline-flex items-center gap-1">
                    <span className="size-1.5 rounded-full" style={{ background: g.color }} />
                    {locale === "ar" ? g.ar : g.en}
                  </span>
                ))}
              </div>
            </div>
          }
        />

        <KpiCard
          title={t("dashboard.kpiFacilities")}
          value={KPIS.activeFacilities}
          icon={Building2}
          spark={KPI_SPARKS.facilities}
          sparkColor="var(--info)"
          footer={
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
              <Dot color="#10b981" n={FACILITY_STATUS_COUNTS.healthy} label={t("dashboard.mapLegendHealthy")} />
              <Dot color="#f59e0b" n={FACILITY_STATUS_COUNTS.attention} label={t("dashboard.mapLegendAttention")} />
              <Dot color="#ef4444" n={FACILITY_STATUS_COUNTS.critical} label={t("dashboard.mapLegendCritical")} />
            </div>
          }
        />

        <KpiCard
          title={t("dashboard.kpiOccupancy")}
          value=""
          icon={Gauge}
          ringValue={KPIS.avgOccupancy}
          footer={
            <p className="text-[11px] text-muted-foreground">
              {locale === "ar" ? "عبر ٤٢ مرفقاً" : "across 42 facilities"}
            </p>
          }
        />

        <KpiCard
          title={t("dashboard.kpiMeals")}
          value={mealsServed}
          icon={UtensilsCrossed}
          spark={KPI_SPARKS.meals}
          sparkColor="var(--brand-gold)"
          footer={
            <div>
              <Progress value={(mealsServed / KPIS.mealsExpected) * 100} className="h-1.5" barClassName="bg-brand-gold" />
              <div className="mt-1.5 tabular text-[11px] text-muted-foreground">
                {fmt(mealsServed)} / {fmt(KPIS.mealsExpected)}
              </div>
            </div>
          }
        />

        <KpiCard
          title={t("dashboard.kpiAlerts")}
          value={live.active}
          icon={BellRing}
          alert
          spark={KPI_SPARKS.alerts}
          sparkColor="var(--danger)"
          footer={
            <div className="flex flex-wrap gap-1.5">
              <Badge tone="danger"><span className="tabular">{live.critical}</span> {t("severity.critical")}</Badge>
              <Badge tone="warning"><span className="tabular">{live.high}</span> {t("severity.high")}</Badge>
              <Badge tone="info"><span className="tabular">{live.medium}</span> {t("severity.medium")}</Badge>
            </div>
          }
        />
      </div>

      {/* Map + Alerts */}
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader>
            <LiveTitle>{t("dashboard.mapTitle")}</LiveTitle>
            <Badge tone="neutral">{KPIS.activeFacilities} {locale === "ar" ? "مرفق" : "sites"}</Badge>
          </CardHeader>
          <CardContent className="pb-4">
            <FacilityMap />
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[15px]">
              {t("dashboard.alertsTitle")}
            </CardTitle>
            <Badge tone="danger">{live.active}</Badge>
          </CardHeader>
          <CardContent>
            <AlertPanel limit={5} />
          </CardContent>
        </Card>
      </div>

      {/* Occupancy trend chart */}
      <Card className="mt-5">
        <CardHeader>
          <CardTitle className="text-[15px]">{t("dashboard.occupancyTrend")}</CardTitle>
        </CardHeader>
        <CardContent>
          <OccupancyChart />
        </CardContent>
      </Card>

      {/* Activity feed */}
      <Card className="mt-5">
        <CardHeader>
          <LiveTitle>{t("dashboard.activityTitle")}</LiveTitle>
        </CardHeader>
        <CardContent className="max-h-[320px] overflow-y-auto">
          <ActivityFeed limit={24} />
        </CardContent>
      </Card>
    </div>
  );
}

function Dot({ color, n, label }: { color: string; n: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="size-1.5 rounded-full" style={{ background: color }} />
      <span className="tabular font-medium text-foreground">{n}</span>
      {label}
    </span>
  );
}

