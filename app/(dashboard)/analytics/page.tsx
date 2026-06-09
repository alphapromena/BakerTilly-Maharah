"use client";

import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AnalyticsMealsChart } from "@/components/charts/analytics-meals-chart";
import { AnalyticsNationalityChart } from "@/components/charts/analytics-nationality-chart";
import { AnalyticsSectorChart } from "@/components/charts/analytics-sector-chart";
import { AnalyticsIncidentsChart } from "@/components/charts/analytics-incidents-chart";
import { AnalyticsEnergyChart } from "@/components/charts/analytics-energy-chart";
import { useI18n } from "@/lib/i18n/provider";
import { TURNOVER_RISK, getFacility } from "@/lib/mock-data";

export default function AnalyticsPage() {
  const { t, tf } = useI18n();

  return (
    <div>
      <PageHeader title={t("analytics.title")} subtitle={t("analytics.subtitle")} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("analytics.dailyMeals")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-1">
            <AnalyticsMealsChart />
          </CardContent>
        </Card>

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

        <Card>
          <CardHeader>
            <CardTitle>{t("analytics.incidentsByType")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-1">
            <AnalyticsIncidentsChart />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("analytics.energy")}</CardTitle>
            <Badge tone="neutral">{t("analytics.kwh")}</Badge>
          </CardHeader>
          <CardContent className="pt-1">
            <AnalyticsEnergyChart />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("analytics.turnoverRisk")}</CardTitle>
          </CardHeader>
          <CardContent className="px-0 pb-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-medium text-muted-foreground">
                  <th className="px-5 py-2.5 text-start font-medium">
                    {t("common.name")}
                  </th>
                  <th className="px-5 py-2.5 text-start font-medium">
                    {t("common.facility")}
                  </th>
                  <th className="w-[42%] px-5 py-2.5 text-start font-medium">
                    {t("analytics.riskScore")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {TURNOVER_RISK.map(({ worker, score }) => {
                  const facility = getFacility(worker.facilityId);
                  const tone = score >= 80 ? "danger" : score >= 65 ? "warning" : "neutral";
                  const barClass =
                    score >= 80
                      ? "bg-danger"
                      : score >= 65
                        ? "bg-warning"
                        : "bg-muted-foreground";
                  return (
                    <tr
                      key={worker.id}
                      className="border-b border-border/60 transition-colors duration-200 hover:bg-secondary/50"
                    >
                      <td className="px-5 py-3">
                        <div className="font-medium text-foreground">{tf(worker, "name")}</div>
                        <div className="tabular text-xs text-muted-foreground">{worker.id}</div>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {facility ? tf(facility, "name") : "—"}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Progress value={score} barClassName={barClass} className="flex-1" />
                          <Badge tone={tone}>
                            <span className="tabular">{score}%</span>
                          </Badge>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
