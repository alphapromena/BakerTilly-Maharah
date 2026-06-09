"use client";

import { useState } from "react";
import { ChevronDown, Search, RotateCcw } from "lucide-react";
import { FACILITIES, SECTORS, NATIONALITIES, getFacility, TRACKING_STATS } from "@/lib/mock-data";
import { useI18n } from "@/lib/i18n/provider";
import { cn, fmt } from "@/lib/utils";
import type { TrackingStatus } from "@/lib/types";
import { STATUS_COLOR } from "../_lib/tracking-meta";
import { LAST_UPDATE_STEPS, type TrackingFilters } from "../_lib/filters";

const STATUSES: TrackingStatus[] = ["active", "idle", "offline", "sos"];
const UPDATE_KEYS = ["withinMinute", "within5", "within15", "within1h"];

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border py-3">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-[12px] font-semibold uppercase tracking-wide text-muted-foreground"
      >
        {title}
        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
      </button>
      {open && <div className="mt-2.5">{children}</div>}
    </div>
  );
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
  const { t, tf, locale } = useI18n();
  const [facQuery, setFacQuery] = useState("");

  const singleFacility = filters.facilities.length === 1 ? getFacility(filters.facilities[0]) : null;
  const buildings = singleFacility
    ? Array.from({ length: singleFacility.buildings }, (_, i) => String.fromCharCode(65 + i))
    : [];

  const facList = FACILITIES.filter((f) => {
    const q = facQuery.trim().toLowerCase();
    if (!q) return true;
    return f.name_en.toLowerCase().includes(q) || f.name_ar.includes(q) || f.city_en.toLowerCase().includes(q);
  });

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

      {/* Filters */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4">
        {/* Facility */}
        <Section title={t("tracking.facility")}>
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={facQuery}
              onChange={(e) => setFacQuery(e.target.value)}
              placeholder={t("tracking.searchFacility")}
              className="h-8 w-full rounded-lg border border-input bg-secondary/40 ps-8 pe-2 text-xs outline-none focus:border-primary"
            />
          </div>
          <div className="max-h-44 space-y-0.5 overflow-y-auto pe-1">
            {facList.map((f) => (
              <Check
                key={f.id}
                checked={filters.facilities.includes(f.id)}
                onChange={() => update({ facilities: toggle(filters.facilities, f.id), buildings: [] })}
                label={`${tf(f, "name")} · ${tf(f, "city")}`}
              />
            ))}
          </div>
        </Section>

        {/* Building */}
        <Section title={t("tracking.building")}>
          {singleFacility ? (
            <div className="grid grid-cols-3 gap-1.5">
              {buildings.map((b) => (
                <button
                  key={b}
                  onClick={() => update({ buildings: toggle(filters.buildings, b) })}
                  className={cn(
                    "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors",
                    filters.buildings.includes(b)
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted-foreground hover:bg-secondary",
                  )}
                >
                  {locale === "ar" ? `مبنى ${b}` : `Bldg ${b}`}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-muted-foreground/70">{t("tracking.selectFacility")}</p>
          )}
        </Section>

        {/* Sector */}
        <Section title={t("tracking.sector")}>
          <div className="flex flex-wrap gap-1.5">
            {SECTORS.map((s) => (
              <Chip
                key={s.key}
                active={filters.sectors.includes(s.key)}
                onClick={() => update({ sectors: toggle(filters.sectors, s.key) })}
                label={locale === "ar" ? s.ar : s.en}
              />
            ))}
          </div>
        </Section>

        {/* Nationality */}
        <Section title={t("tracking.nationality")} defaultOpen={false}>
          <div className="space-y-0.5">
            {NATIONALITIES.map((n) => (
              <Check
                key={n.key}
                checked={filters.nationalities.includes(n.key)}
                onChange={() => update({ nationalities: toggle(filters.nationalities, n.key) })}
                label={locale === "ar" ? n.ar : n.en}
              />
            ))}
          </div>
        </Section>

        {/* Status */}
        <Section title={t("tracking.status")}>
          <div className="space-y-0.5">
            {STATUSES.map((s) => (
              <Check
                key={s}
                checked={filters.statuses.includes(s)}
                onChange={() => update({ statuses: toggle(filters.statuses, s) })}
                label={t(`tracking.status${s[0].toUpperCase()}${s.slice(1)}`)}
                dot={STATUS_COLOR[s]}
              />
            ))}
            <div className="my-1 border-t border-border/60" />
            <Check
              checked={filters.withTasks}
              onChange={() => update({ withTasks: !filters.withTasks })}
              label={t("tracking.withTasks")}
            />
          </div>
        </Section>

        {/* Last update */}
        <Section title={t("tracking.lastUpdate")}>
          <input
            type="range"
            min={0}
            max={3}
            step={1}
            value={LAST_UPDATE_STEPS.indexOf(filters.lastUpdateMin)}
            onChange={(e) => update({ lastUpdateMin: LAST_UPDATE_STEPS[Number(e.target.value)] })}
            className="w-full accent-[var(--color-primary)]"
          />
          <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
            {UPDATE_KEYS.map((k) => (
              <span key={k}>{t(`tracking.${k}`)}</span>
            ))}
          </div>
        </Section>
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

function Check({ checked, onChange, label, dot }: { checked: boolean; onChange: () => void; label: string; dot?: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-[13px] hover:bg-secondary/50">
      <input type="checkbox" checked={checked} onChange={onChange} className="size-3.5 accent-[var(--color-primary)]" />
      {dot && <span className="size-2 rounded-full" style={{ background: dot }} />}
      <span className="truncate text-foreground">{label}</span>
    </label>
  );
}

function Chip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:bg-secondary",
      )}
    >
      {label}
    </button>
  );
}
