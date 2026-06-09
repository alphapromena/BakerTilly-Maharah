"use client";

import { AI_DETECTIONS_TODAY } from "@/lib/mock-data";
import { alertTypeIcon } from "@/lib/ui-meta";
import { useI18n } from "@/lib/i18n/provider";
import type { AlertType } from "@/lib/types";

export function AiDetectionSummary() {
  const { t, locale } = useI18n();
  const max = Math.max(...AI_DETECTIONS_TODAY.flatMap((d) => [d.today, d.avg7])) * 1.15;

  return (
    <div>
      <div className="space-y-3">
        {AI_DETECTIONS_TODAY.map((d) => {
          const Icon = alertTypeIcon[d.key as AlertType];
          const up = d.today >= d.avg7;
          return (
            <div key={d.key} className="flex items-center gap-3">
              <div className="flex w-[120px] shrink-0 items-center gap-1.5 text-[12px] text-muted-foreground">
                <Icon className="size-3.5 shrink-0 text-muted-foreground/70" />
                <span className="truncate">{t(`alertTypes.${d.key}`)}</span>
              </div>
              <div className="relative h-5 flex-1 rounded-md bg-secondary/70">
                <div
                  className="absolute inset-y-0 start-0 rounded-md bg-primary/85 transition-[width] duration-500"
                  style={{ width: `${(d.today / max) * 100}%` }}
                />
                {/* 7-day average baseline marker */}
                <div
                  className="absolute -inset-y-1 w-px bg-foreground/35"
                  style={{ insetInlineStart: `${(d.avg7 / max) * 100}%` }}
                  title={`avg ${d.avg7}`}
                />
              </div>
              <span className="tabular w-7 text-end text-[12px] font-semibold text-foreground">{d.today}</span>
              <span className={up ? "text-[10px] text-danger" : "text-[10px] text-success"}>
                {up ? "▲" : "▼"}
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center gap-4 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-4 rounded bg-primary/85" />
          {locale === "ar" ? "اليوم" : "Today"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-px bg-foreground/35" />
          {locale === "ar" ? "متوسط ٧ أيام" : "7-day avg"}
        </span>
      </div>
    </div>
  );
}
