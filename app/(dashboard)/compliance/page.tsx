"use client";

import { CheckCircle2, FileText, Download } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Ring, Progress } from "@/components/ui/progress";
import { WelfareChart } from "@/components/charts/welfare-chart";
import { useI18n } from "@/lib/i18n/provider";
import {
  MOMRAH,
  GOV_INTEGRATIONS,
  EXPIRING_IQAMAS,
  REPORTS,
  getFacility,
} from "@/lib/mock-data";

function gregorian(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export default function CompliancePage() {
  const { t, tf, locale } = useI18n();

  return (
    <div>
      <PageHeader title={t("compliance.title")} subtitle={t("compliance.subtitle")} />

      {/* Score + breakdown */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>{t("compliance.momrahScore")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-6">
            <Ring value={MOMRAH.overall} size={150} stroke={12} barClass="text-primary">
              <span className="text-3xl font-bold tabular text-foreground">
                {MOMRAH.overall}%
              </span>
            </Ring>
            <p className="mt-4 text-center text-sm font-medium text-muted-foreground">
              {t("compliance.momrahScore")}
            </p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("compliance.scoreBreakdown")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            {MOMRAH.categories.map((c) => (
              <div key={c.key}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-foreground">
                    {t(`compliance.categories.${c.key}`)}
                  </span>
                  <span className="tabular font-semibold text-muted-foreground">
                    {c.score}%
                  </span>
                </div>
                <Progress value={c.score} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Integrations + Welfare */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>{t("compliance.integrations")}</CardTitle>
            <Badge tone="success" dot>
              {t("common.live")}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-1">
            {GOV_INTEGRATIONS.map((g) => (
              <div
                key={g.key}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-secondary/40 px-3.5 py-3 transition-colors duration-200 hover:bg-secondary"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-5 text-success" />
                  <span className="text-sm font-medium text-foreground">{g.name}</span>
                </div>
                <Badge tone="success" dot>
                  {t("common.live")}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("compliance.welfareScore")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-1">
            <WelfareChart />
          </CardContent>
        </Card>
      </div>

      {/* Iqama expiry + Reports */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("compliance.iqamaExpiry")}</CardTitle>
            <Badge tone="warning">{EXPIRING_IQAMAS.length}</Badge>
          </CardHeader>
          <CardContent className="px-0 pb-2">
            <div className="max-h-[440px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-card">
                  <tr className="border-b border-border text-start text-xs font-medium text-muted-foreground">
                    <th className="px-5 py-2.5 text-start font-medium">
                      {t("compliance.colWorker")}
                    </th>
                    <th className="px-5 py-2.5 text-start font-medium">
                      {t("compliance.colFacility")}
                    </th>
                    <th className="px-5 py-2.5 text-start font-medium">
                      {t("compliance.colExpiry")}
                    </th>
                    <th className="px-5 py-2.5 text-end font-medium">
                      {t("compliance.colDaysLeft")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {EXPIRING_IQAMAS.slice(0, 25).map(({ worker, days }) => {
                    const facility = getFacility(worker.facilityId);
                    const tone = days <= 30 ? "danger" : days <= 60 ? "warning" : "neutral";
                    return (
                      <tr
                        key={worker.id}
                        className="border-b border-border/60 transition-colors duration-200 hover:bg-secondary/50"
                      >
                        <td className="px-5 py-2.5">
                          <div className="font-medium text-foreground">{tf(worker, "name")}</div>
                          <div className="tabular text-xs text-muted-foreground">{worker.id}</div>
                        </td>
                        <td className="px-5 py-2.5 text-muted-foreground">
                          {facility ? tf(facility, "name") : "—"}
                        </td>
                        <td className="px-5 py-2.5 tabular text-muted-foreground">
                          {gregorian(worker.iqamaExpiry, locale)}
                        </td>
                        <td className="px-5 py-2.5 text-end">
                          <Badge tone={tone}>
                            <span className="tabular">{days}</span> {t("compliance.days")}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>{t("compliance.reports")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-1">
            {REPORTS.map((r) => (
              <div
                key={r.key}
                className="flex items-center gap-3 rounded-lg border border-border px-3.5 py-3 transition-colors duration-200 hover:bg-secondary/50"
              >
                <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="size-4.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-foreground">
                    {t(`compliance.reportTypes.${r.key}`)}
                  </div>
                  <div className="tabular text-xs text-muted-foreground">
                    {gregorian(r.date, locale)} · {r.size}
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => {}}>
                  <Download className="size-4" />
                  {t("common.download")}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
