"use client";

import { MapPinned, TrendingUp } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnalyticsMealsChart } from "@/components/charts/analytics-meals-chart";
import { AnalyticsNationalityChart } from "@/components/charts/analytics-nationality-chart";
import { AnalyticsSectorChart } from "@/components/charts/analytics-sector-chart";
import { AnalyticsIncidentsChart } from "@/components/charts/analytics-incidents-chart";
import { AnalyticsRequestsChart } from "@/components/charts/analytics-requests-chart";
import { AnalyticsGeoChart } from "@/components/charts/analytics-geo-chart";
import { useI18n } from "@/lib/i18n/provider";
import { REQUESTS_TOTAL, REQUESTS_MOM_CHANGE } from "@/lib/mock-data";
import { fmt } from "@/lib/utils";

export default function AnalyticsPage() {
  const { t } = useI18n();

  return (
    <div>
      <PageHeader title={t("analytics.title")} subtitle={t("analytics.subtitle")} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Row 1 — Daily meals (full width) */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("analytics.dailyMeals")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-1">
            <AnalyticsMealsChart />
          </CardContent>
        </Card>

        {/* Row 2 — Nationality | Sector */}
        <Card>
          <CardHeader>
            <CardTitle>{t("analytics.byNationality")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-1">
            <AnalyticsNationalityChart />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("analytics.bySector")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-1">
            <AnalyticsSectorChart />
          </CardContent>
        </Card>

        {/* Row 3 — Requests by sector | Geographic distribution (NEW) */}
        <Card>
          <CardHeader>
            <div className="min-w-0">
              <CardTitle>{t("analytics.requestsBySector")}</CardTitle>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t("analytics.requestsTotal", { n: fmt(REQUESTS_TOTAL) })}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success/10 px-2 py-1 text-[11px] font-semibold text-success">
              <TrendingUp className="size-3.5" />
              <span className="tabular">+{REQUESTS_MOM_CHANGE}%</span>
            </span>
          </CardHeader>
          <CardContent className="pt-2">
            <AnalyticsRequestsChart />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="min-w-0">
              <CardTitle className="flex items-center gap-2">
                <MapPinned className="size-4 text-primary" />
                {t("analytics.geoTitle")}
              </CardTitle>
              <p className="mt-0.5 text-xs text-muted-foreground">{t("analytics.geoSubtitle")}</p>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <AnalyticsGeoChart />
          </CardContent>
        </Card>

        {/* Row 4 — Incidents by type (full width) */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("analytics.incidentsByType")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-1">
            <AnalyticsIncidentsChart />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
