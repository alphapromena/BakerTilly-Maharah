"use client";

import { ShieldCheck, IdCard, HardHat, HeartPulse } from "lucide-react";
import { Sparkline } from "@/components/sparkline";
import { COMPLIANCE_PULSE } from "@/lib/mock-data";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

export function CompliancePulse() {
  const { locale } = useI18n();
  const items = [
    {
      icon: ShieldCheck,
      ar: "امتثال وزارة الموارد",
      en: "MOMRAH score",
      m: COMPLIANCE_PULSE.momrah,
      color: "var(--brand-teal)",
      tone: "text-primary",
    },
    {
      icon: IdCard,
      ar: "إقامات تنتهي هذا الأسبوع",
      en: "Iqama expiries this week",
      m: COMPLIANCE_PULSE.iqamaWeek,
      color: "var(--warning)",
      tone: "text-warning",
    },
    {
      icon: HardHat,
      ar: "التزام معدات الوقاية اليوم",
      en: "PPE compliance today",
      m: COMPLIANCE_PULSE.ppeRate,
      color: "var(--brand-turquoise)",
      tone: "text-brand-turquoise",
    },
    {
      icon: HeartPulse,
      ar: "متوسط رفاهية العمالة",
      en: "Worker welfare avg",
      m: COMPLIANCE_PULSE.welfare,
      color: "var(--brand-gold)",
      tone: "text-brand-gold",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <div key={it.en} className="lift flex items-center justify-between rounded-xl border border-border bg-card p-3.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Icon className={cn("size-3.5", it.tone)} />
                <span className="truncate">{locale === "ar" ? it.ar : it.en}</span>
              </div>
              <div className="mt-1.5 flex items-baseline gap-0.5">
                <span className="tabular text-2xl font-semibold text-foreground">{it.m.value}</span>
                <span className="text-xs text-muted-foreground">{it.m.suffix}</span>
              </div>
            </div>
            <div className="w-16 shrink-0">
              <Sparkline data={it.m.spark} height={32} color={it.color} fill />
            </div>
          </div>
        );
      })}
    </div>
  );
}
