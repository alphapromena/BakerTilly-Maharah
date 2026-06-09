"use client";

import { useMemo, useState } from "react";
import { Eye, LogIn, UtensilsCrossed, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ChipBar } from "@/components/ui/tabs";
import { Sheet } from "@/components/ui/sheet";
import { Avatar } from "@/components/ui/avatar";
import { useI18n } from "@/lib/i18n/provider";
import { useApp } from "@/lib/state/app-store";
import {
  WORKERS,
  NATIONALITIES,
  SECTORS,
  getFacility,
} from "@/lib/mock-data";
import { workerStatusTone, toneBg, toneText } from "@/lib/ui-meta";
import { fmt, timeAgo, cn } from "@/lib/utils";
import type { Worker } from "@/lib/types";

const ROW_CAP = 80;

const WORKER_STATUSES: Worker["status"][] = [
  "active",
  "on_leave",
  "off_site",
  "checked_out",
];

const mealTodayTone: Record<Worker["mealToday"], "success" | "neutral" | "danger"> = {
  served: "success",
  pending: "neutral",
  fraud_attempt: "danger",
};

function gregorian(iso: string, locale: "ar" | "en"): string {
  return new Date(iso).toLocaleDateString(locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function WorkersPage() {
  const { t, tf, locale } = useI18n();
  const { now } = useApp();

  const [query, setQuery] = useState("");
  const [nationality, setNationality] = useState("all");
  const [sector, setSector] = useState("all");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<Worker | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WORKERS.filter((w) => {
      if (nationality !== "all" && w.nationalityKey !== nationality) return false;
      if (sector !== "all" && w.sectorKey !== sector) return false;
      if (status !== "all" && w.status !== status) return false;
      if (q) {
        const hay = `${w.name_en} ${w.name_ar} ${w.id} ${w.nationality_en} ${w.nationality_ar}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, nationality, sector, status]);

  const rows = filtered.slice(0, ROW_CAP);
  const remaining = filtered.length - rows.length;

  const natChips = useMemo(
    () => [
      { key: "all", label: t("common.all") },
      ...NATIONALITIES.map((n) => ({ key: n.key, label: locale === "ar" ? n.ar : n.en })),
    ],
    [t, locale],
  );
  const sectorChips = useMemo(
    () => [
      { key: "all", label: t("common.all") },
      ...SECTORS.map((s) => ({ key: s.key, label: locale === "ar" ? s.ar : s.en })),
    ],
    [t, locale],
  );
  const statusChips = useMemo(
    () => [
      { key: "all", label: t("common.all") },
      ...WORKER_STATUSES.map((s) => ({
        key: s,
        label: t(`workerStatus.${s}`),
      })),
    ],
    [t],
  );

  return (
    <div>
      <PageHeader
        title={t("workers.title")}
        subtitle={t("workers.subtitle", { n: fmt(WORKERS.length) })}
      />

      {/* Toolbar */}
      <Card className="p-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-sm">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("workers.searchPlaceholder")}
              />
            </div>
            <p className="shrink-0 text-sm text-muted-foreground tabular">
              {t("common.showing", { n: fmt(rows.length), total: fmt(filtered.length) })}
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t("workers.filterNationality")}
              </span>
              <ChipBar chips={natChips} value={nationality} onChange={setNationality} />
            </div>
            <div className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t("workers.filterSector")}
              </span>
              <ChipBar chips={sectorChips} value={sector} onChange={setSector} />
            </div>
            <div className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t("workers.filterStatus")}
              </span>
              <ChipBar chips={statusChips} value={status} onChange={setStatus} />
            </div>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="mt-5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-start text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 text-start font-medium">{t("common.name")}</th>
                <th className="px-5 py-3 text-start font-medium">{t("common.iqama")}</th>
                <th className="px-5 py-3 text-start font-medium">{t("common.nationality")}</th>
                <th className="px-5 py-3 text-start font-medium">{t("common.facility")}</th>
                <th className="px-5 py-3 text-start font-medium">{t("common.bed")}</th>
                <th className="px-5 py-3 text-start font-medium">{t("common.sector")}</th>
                <th className="px-5 py-3 text-start font-medium">{t("common.status")}</th>
                <th className="px-5 py-3 text-end font-medium">{t("common.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((w) => {
                const facility = getFacility(w.facilityId);
                return (
                  <tr
                    key={w.id}
                    onClick={() => setSelected(w)}
                    className="cursor-pointer border-b border-border transition-colors duration-200 last:border-0 hover:bg-secondary/50"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={tf(w, "name")} hue={w.avatarHue} size={36} />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">{tf(w, "name")}</p>
                          <p className="truncate text-xs text-muted-foreground tabular">{w.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground tabular">{w.id}</td>
                    <td className="px-5 py-3 text-foreground">{tf(w, "nationality")}</td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {facility ? tf(facility, "name") : "—"}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground tabular">
                      {`${w.building} · ${w.room} · ${t("common.bed")} ${w.bed}`}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">{tf(w, "sector")}</td>
                    <td className="px-5 py-3">
                      <Badge tone={workerStatusTone[w.status]} dot>
                        {t(`workerStatus.${w.status}`)}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-end">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                        <Eye className="size-4" />
                        {t("workers.viewProfile")}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {rows.length === 0 && (
          <div className="px-5 py-12 text-center text-sm text-muted-foreground">
            {t("common.noResults")}
          </div>
        )}
        {remaining > 0 && (
          <div className="border-t border-border bg-secondary/30 px-5 py-3 text-center text-xs text-muted-foreground tabular">
            {t("common.showing", { n: fmt(rows.length), total: fmt(filtered.length) })}
            {" · "}
            {`+${fmt(remaining)}`}
          </div>
        )}
      </Card>

      <WorkerProfileSheet worker={selected} onClose={() => setSelected(null)} now={now} />
    </div>
  );
}

function WorkerProfileSheet({
  worker,
  onClose,
  now,
}: {
  worker: Worker | null;
  onClose: () => void;
  now: Date;
}) {
  const { t, tf, locale } = useI18n();
  const facility = worker ? getFacility(worker.facilityId) : undefined;

  const events = useMemo(() => {
    if (!worker) return [];
    const base = now.getTime();
    return [
      {
        type: "check_in" as const,
        tone: "success" as const,
        Icon: LogIn,
        ar: "تسجيل دخول إلى المجمع",
        en: "Checked in to the compound",
        iso: new Date(base - 1000 * 60 * 42).toISOString(),
      },
      {
        type: "meal_served" as const,
        tone: "teal" as const,
        Icon: UtensilsCrossed,
        ar: "تم تقديم وجبة الغداء",
        en: "Lunch meal served",
        iso: new Date(base - 1000 * 60 * 96).toISOString(),
      },
      {
        type: "ppe_compliance" as const,
        tone: "info" as const,
        Icon: ShieldCheck,
        ar: "تم التحقق من معدات الوقاية",
        en: "PPE verified at gate",
        iso: new Date(base - 1000 * 60 * 60 * 5).toISOString(),
      },
    ];
  }, [worker, now]);

  return (
    <Sheet open={!!worker} onClose={onClose} title={t("workers.profile")}>
      {worker && (
        <div className="space-y-6 p-5">
          {/* Identity */}
          <div className="flex items-center gap-4">
            <Avatar name={tf(worker, "name")} hue={worker.avatarHue} size={64} />
            <div className="min-w-0">
              <p className="truncate text-lg font-bold text-foreground">{tf(worker, "name")}</p>
              <p className="truncate text-sm text-muted-foreground">
                {locale === "ar" ? worker.name_en : worker.name_ar}
              </p>
              <p className="mt-0.5 font-mono text-xs text-muted-foreground tabular">{worker.id}</p>
            </div>
          </div>

          {/* Details grid */}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
            <Detail label={t("common.nationality")} value={tf(worker, "nationality")} />
            <Detail label={t("common.sector")} value={tf(worker, "sector")} />
            <Detail
              label={t("common.facility")}
              value={facility ? tf(facility, "name") : "—"}
            />
            <Detail
              label={t("common.bed")}
              value={`${worker.building} · ${worker.room} · ${t("common.bed")} ${worker.bed}`}
              tabular
            />
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                {t("common.status")}
              </dt>
              <dd className="mt-1">
                <Badge tone={workerStatusTone[worker.status]} dot>
                  {t(`workerStatus.${worker.status}`)}
                </Badge>
              </dd>
            </div>
            <Detail
              label={t("common.iqama")}
              value={gregorian(worker.iqamaExpiry, locale)}
              tabular
            />
          </dl>

          {/* Meal status today */}
          <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3">
            <span className="text-sm text-muted-foreground">{t("workers.mealStatusToday")}</span>
            <Badge tone={mealTodayTone[worker.mealToday]} dot>
              {t(`mealStatus.${worker.mealToday}`)}
            </Badge>
          </div>

          {/* Last seen */}
          <div className="flex items-center justify-between rounded-xl border border-border px-4 py-3">
            <span className="text-sm text-muted-foreground">{t("common.lastSeen")}</span>
            <span className="text-sm font-medium text-foreground">{tf(worker, "lastSeen")}</span>
          </div>

          {/* Recent events */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t("workers.recentEvents")}
            </p>
            <ul className="divide-y divide-border">
              {events.map((e, i) => (
                <li key={i} className="flex items-center gap-3 py-2.5">
                  <span
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-lg",
                      toneBg[e.tone],
                      toneText[e.tone],
                    )}
                  >
                    <e.Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                    {locale === "ar" ? e.ar : e.en}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground tabular">
                    {timeAgo(e.iso, now, locale)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Sheet>
  );
}

function Detail({
  label,
  value,
  tabular,
}: {
  label: string;
  value: string;
  tabular?: boolean;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className={cn("mt-1 truncate text-sm font-medium text-foreground", tabular && "tabular")}>
        {value}
      </dd>
    </div>
  );
}
