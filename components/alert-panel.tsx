"use client";

import { useMemo } from "react";
import { ShieldCheck } from "lucide-react";
import { ALERTS, getFacility } from "@/lib/mock-data";
import { useApp } from "@/lib/state/app-store";
import { useI18n } from "@/lib/i18n/provider";
import { alertTypeIcon, severityTone, toneBg, toneText } from "@/lib/ui-meta";
import { Badge } from "@/components/ui/badge";
import { timeAgo, cn } from "@/lib/utils";
import type { Alert, Severity } from "@/lib/types";

const severityBorder: Record<Severity, string> = {
  critical: "#ef4444",
  high: "#f59e0b",
  medium: "#2d7ff9",
  low: "#94a3b8",
};

export function AlertPanel({
  facilityId,
  limit = 6,
  showResolve = true,
}: {
  facilityId?: string;
  limit?: number;
  showResolve?: boolean;
}) {
  const { extraAlerts, resolvedIds, resolveAlert, now } = useApp();
  const { t, tf, locale } = useI18n();

  const alerts = useMemo<Alert[]>(() => {
    const merged = [...extraAlerts, ...ALERTS]
      .filter((a) => a.status !== "resolved" && !resolvedIds.includes(a.id))
      .filter((a) => (facilityId ? a.facilityId === facilityId : true));
    return merged.slice(0, limit);
  }, [extraAlerts, resolvedIds, facilityId, limit]);

  if (alerts.length === 0) {
    return (
      <div className="grid place-items-center py-12 text-center">
        <div className="grid size-12 place-items-center rounded-full bg-success/10">
          <ShieldCheck className="size-6 text-success" />
        </div>
        <p className="mt-3 text-sm font-medium text-foreground">
          {locale === "ar" ? "لا توجد تنبيهات نشطة" : "All clear"}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {locale === "ar" ? "جميع المرافق ضمن المعايير" : "Every facility within thresholds"}
        </p>
      </div>
    );
  }

  return (
    <div>
      <ul className="space-y-2">
        {alerts.map((a) => {
          const Icon = alertTypeIcon[a.type];
          const tone = severityTone[a.severity];
          const facility = getFacility(a.facilityId);
          const critical = a.severity === "critical";
          return (
            <li
              key={a.id}
              className={cn(
                "group flex items-start gap-3 rounded-lg border border-border p-3 ps-2.5 transition-all duration-150 animate-fade-in hover:border-border-strong",
                critical ? "bg-danger/[0.025] hover:bg-danger/[0.04]" : "hover:bg-secondary/50",
              )}
              style={{ borderInlineStartWidth: 4, borderInlineStartColor: severityBorder[a.severity] }}
            >
              <span className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg", toneBg[tone], toneText[tone])}>
                <Icon className="size-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[13px] font-semibold text-foreground">
                    {t(`alertTypes.${a.type}`)}
                  </span>
                  <span className="shrink-0 text-[12px] tabular text-muted-foreground/80">
                    {timeAgo(a.timestamp, now, locale)}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">
                  {tf(a, "detail")}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Badge tone={tone}>{t(`severity.${a.severity}`)}</Badge>
                  <span className="truncate text-[11px] text-muted-foreground">
                    {facility ? tf(facility, "name") : ""} · {tf(a, "location")}
                  </span>
                </div>
              </div>
              {showResolve && (
                <button
                  onClick={() => resolveAlert(a.id)}
                  title={t("common.resolve")}
                  className="shrink-0 self-center rounded-md px-2 py-1 text-[12px] font-medium text-muted-foreground opacity-0 transition-all hover:bg-success/10 hover:text-success group-hover:opacity-100"
                >
                  {t("common.resolve")}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
