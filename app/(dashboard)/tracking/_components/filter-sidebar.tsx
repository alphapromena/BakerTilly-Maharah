"use client";

import { useMemo } from "react";
import { ChevronDown, RotateCcw } from "lucide-react";
import { TRACKING_STATS } from "@/lib/mock-data";
import { useI18n } from "@/lib/i18n/provider";
import { cn, fmt } from "@/lib/utils";
import type { TrackingStatus } from "@/lib/types";
import { STATUS_COLOR } from "../_lib/tracking-meta";
import { REGIONS, citiesForRegion, type TrackingFilters } from "../_lib/filters";

const STATUSES: TrackingStatus[] = ["active", "idle", "offline", "sos"];

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

export function FilterSidebar({
  filters,
  update,
  reset,
  shown,
}: {
  filters: TrackingFilters;
  update: (patch: Partial<TrackingFilters>) => void;
  reset: () => void;
  shown: number;
}) {
  const { t, locale } = useI18n();
  const cities = useMemo(() => (filters.region ? citiesForRegion(filters.region) : []), [filters.region]);

  return (
    <div className="flex h-full w-[360px] shrink-0 flex-col border-s border-border bg-card">
      {/* Live stats */}
      <div className="shrink-0 border-b border-border p-4">
        <div className="grid grid-cols-2 gap-2.5">
          <Stat label={t("tracking.totalTracked")} value={fmt(TRACKING_STATS.total)} />
          <Stat label={t("tracking.activeNow")} value={fmt(TRACKING_STATS.active)} dot="bg-success" />
          <Stat
            label={t("tracking.sosToday")}
            value={fmt(TRACKING_STATS.sosToday)}
            valueClass={TRACKING_STATS.sosToday > 0 ? "text-danger" : "text-success"}
          />
          <Stat label={t("tracking.offline")} value={fmt(TRACKING_STATS.offline)} valueClass="text-muted-foreground" />
        </div>
        <p className="mt-3 text-[11px] text-muted-foreground">
          {t("tracking.workersShown", { n: shown })}
        </p>
      </div>

      {/* Filters: Region · City · Status */}
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
        {/* Region */}
        <Field label={t("tracking.region")}>
          <Select
            value={filters.region}
            onChange={(v) => update({ region: v, city: "" })}
            placeholder={t("tracking.all")}
            options={REGIONS.map((r) => ({ value: r.key, label: locale === "ar" ? r.ar : r.en }))}
          />
        </Field>

        {/* City — disabled until a region is chosen */}
        <Field label={t("tracking.city")}>
          <Select
            value={filters.city}
            onChange={(v) => update({ city: v })}
            placeholder={t("tracking.all")}
            disabled={!filters.region}
            options={cities.map((c) => ({ value: c.en, label: locale === "ar" ? c.ar : c.en }))}
          />
        </Field>

        {/* Status */}
        <Field label={t("tracking.status")}>
          <div className="space-y-0.5">
            {STATUSES.map((s) => (
              <label
                key={s}
                className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1.5 text-[13px] hover:bg-secondary/50"
              >
                <input
                  type="checkbox"
                  checked={filters.statuses.includes(s)}
                  onChange={() => update({ statuses: toggle(filters.statuses, s) })}
                  className="size-3.5 accent-[var(--color-primary)]"
                />
                <span className="size-2 rounded-full" style={{ background: STATUS_COLOR[s] }} />
                <span className="text-foreground">{t(`tracking.status${s[0].toUpperCase()}${s.slice(1)}`)}</span>
              </label>
            ))}
          </div>
        </Field>
      </div>

      {/* Reset */}
      <div className="shrink-0 border-t border-border p-3">
        <button
          onClick={reset}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
        >
          <RotateCcw className="size-3.5" />
          {t("tracking.reset")}
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</div>
      {children}
    </div>
  );
}

function Select({
  value,
  onChange,
  options,
  placeholder,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  disabled?: boolean;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-9 w-full appearance-none rounded-lg border border-input bg-secondary/40 ps-3 pe-8 text-sm text-foreground outline-none transition-colors focus:border-primary disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute end-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}

function Stat({ label, value, dot, valueClass }: { label: string; value: string; dot?: string; valueClass?: string }) {
  return (
    <div className="rounded-lg border border-border bg-secondary/30 p-2.5">
      <div className="flex items-center gap-1.5">
        {dot && <span className={cn("size-1.5 rounded-full", dot)} />}
        <span className={cn("text-base font-bold tabular", valueClass)}>{value}</span>
      </div>
      <div className="mt-0.5 text-[10px] leading-tight text-muted-foreground">{label}</div>
    </div>
  );
}
