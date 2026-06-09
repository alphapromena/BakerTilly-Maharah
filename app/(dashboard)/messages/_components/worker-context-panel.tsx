"use client";

import {
  X,
  UtensilsCrossed,
  MapPin,
  Ticket,
  Globe2,
  Building2,
  BedDouble,
  CheckCircle2,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/lib/i18n/provider";
import { useApp } from "@/lib/state/app-store";
import type { WorkerContext } from "@/lib/types";

export function WorkerContextPanel({
  worker,
  onClose,
}: {
  worker: WorkerContext;
  onClose: () => void;
}) {
  const { t, locale } = useI18n();
  const { pushToast } = useApp();
  const name = locale === "ar" ? worker.name_ar : worker.name_en;

  return (
    <aside className="flex w-[280px] shrink-0 flex-col border-s border-border bg-card">
      <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-border px-4">
        <span className="text-[13px] font-semibold text-foreground">
          {t("messages.quick_facts")}
        </span>
        <button
          onClick={onClose}
          aria-label="Close"
          className="grid size-7 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {/* Identity */}
        <div className="flex flex-col items-center text-center">
          <Avatar name={name} hue={worker.hue} size={64} />
          <div className="mt-2 text-sm font-semibold text-foreground">{name}</div>
          <div className="text-[11px] tabular text-muted-foreground">{worker.iqama}</div>
          <Badge
            tone={worker.status === "active" ? "success" : "warning"}
            dot
            className="mt-2"
          >
            {worker.status === "active"
              ? t("messages.status_active")
              : t("messages.status_on_leave")}
          </Badge>
        </div>

        {/* Quick facts */}
        <dl className="mt-4 space-y-2">
          <Fact icon={Globe2} label={t("messages.nationality")} value={locale === "ar" ? worker.nationality_ar : worker.nationality_en} />
          <Fact icon={Building2} label={t("messages.facility")} value={locale === "ar" ? worker.facility_ar : worker.facility_en} />
          <Fact icon={Building2} label={t("messages.building")} value={worker.building} />
          <Fact icon={BedDouble} label={t("messages.bed")} value={worker.bed} />
        </dl>

        {/* Today's snapshot */}
        <div className="mt-5">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            {t("messages.today_snapshot")}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Snap icon={UtensilsCrossed} label={t("messages.meals_taken")} value={`${worker.mealsToday}`} />
            <Snap icon={MapPin} label={t("messages.last_seen")} value={locale === "ar" ? worker.lastSeen_ar : worker.lastSeen_en} small />
            <Snap icon={Ticket} label={t("messages.entitlements_left")} value={locale === "ar" ? worker.entitlements_ar : worker.entitlements_en} />
          </div>
        </div>

        {/* Recent events */}
        <div className="mt-5">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            {t("messages.recent_events")}
          </div>
          <ol className="relative space-y-3 ps-4">
            <span className="absolute inset-y-1 start-[5px] w-px bg-border" />
            {worker.events.map((e, i) => (
              <li key={i} className="relative">
                <span
                  className="absolute -start-4 top-1 size-2.5 rounded-full ring-2 ring-card"
                  style={{ background: "var(--color-primary)" }}
                />
                <div className="text-[12px] text-foreground">
                  {locale === "ar" ? e.label_ar : e.label_en}
                </div>
                <div className="text-[10px] tabular text-muted-foreground">{e.time}</div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="shrink-0 space-y-2 border-t border-border p-3">
        <button className="w-full rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-dark">
          {t("messages.view_profile")}
        </button>
        <button
          onClick={() => pushToast(`${name} — ${t("messages.mark_resolved")}`, "success")}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
        >
          <CheckCircle2 className="size-3.5" />
          {t("messages.mark_resolved")}
        </button>
      </div>
    </aside>
  );
}

function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 text-[12px]">
      <Icon className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="text-muted-foreground">{label}</span>
      <span className="ms-auto truncate font-medium text-foreground">{value}</span>
    </div>
  );
}

function Snap({
  icon: Icon,
  label,
  value,
  small,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  small?: boolean;
}) {
  return (
    <div className="rounded-lg border border-border p-2 text-center">
      <Icon className="mx-auto size-4 text-primary" />
      <div className={small ? "mt-1 truncate text-[10px] font-medium text-foreground" : "mt-1 text-sm font-semibold tabular text-foreground"}>
        {value}
      </div>
      <div className="mt-0.5 text-[9px] leading-tight text-muted-foreground">{label}</div>
    </div>
  );
}
