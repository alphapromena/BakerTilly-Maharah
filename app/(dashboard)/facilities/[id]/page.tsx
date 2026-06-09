"use client";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  UtensilsCrossed,
  LogIn,
  LogOut,
  TriangleAlert,
  Wrench,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Ring, Progress } from "@/components/ui/progress";
import { TabBar } from "@/components/ui/tabs";
import { Avatar } from "@/components/ui/avatar";
import { ActivityFeed } from "@/components/activity-feed";
import {
  getFacility,
  workersByFacility,
  mealsByFacility,
  getWorker,
  DEMO_NOW,
} from "@/lib/mock-data";
import { facilityStatusTone, workerStatusTone } from "@/lib/ui-meta";
import { useI18n } from "@/lib/i18n/provider";
import { useApp } from "@/lib/state/app-store";
import { cn, fmt, seeded, timeAgo } from "@/lib/utils";

type Tab = "overview" | "workers" | "buildings" | "meals" | "maintenance" | "compliance";

function hash(id: string) {
  return id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
}

export default function FacilityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const facility = getFacility(id);
  const { t, tf, locale } = useI18n();
  const { now } = useApp();
  const [tab, setTab] = useState<Tab>("overview");

  const workers = useMemo(() => (facility ? workersByFacility(facility.id) : []), [facility]);
  const meals = useMemo(() => (facility ? mealsByFacility(facility.id) : []), [facility]);

  if (!facility) return notFound();

  const pct = Math.round((facility.current_occupancy / facility.capacity) * 100);
  const h = hash(facility.id);

  // synthesized today's metrics
  const checkIns = 40 + Math.floor(seeded(h + 1) * 90);
  const checkOuts = 25 + Math.floor(seeded(h + 2) * 60);
  const tickets = 2 + Math.floor(seeded(h + 3) * 7);
  const fraudCaught = meals.filter((m) => m.status === "fraud_attempt").length;

  const buildings = Array.from({ length: facility.buildings }, (_, i) => {
    const letter = String.fromCharCode(65 + i);
    const floors = 3 + Math.floor(seeded(h + i * 5) * 3);
    const cap = Math.round(facility.capacity / facility.buildings);
    const occ = Math.round(cap * (0.7 + seeded(h + i * 5 + 1) * 0.27));
    return { letter, floors, cap, occ, pct: Math.round((occ / cap) * 100) };
  });

  const tabItems = [
    { key: "overview", label: t("facilityDetail.tabs.overview") },
    { key: "workers", label: t("facilityDetail.tabs.workers"), count: workers.length },
    { key: "buildings", label: t("facilityDetail.tabs.buildings"), count: facility.buildings },
    { key: "meals", label: t("facilityDetail.tabs.meals"), count: meals.length },
    { key: "maintenance", label: t("facilityDetail.tabs.maintenance"), count: tickets },
    { key: "compliance", label: t("facilityDetail.tabs.compliance") },
  ];

  const metrics = [
    { icon: UtensilsCrossed, label: t("facilityDetail.mealsServed"), value: facility.meals_today, tone: "teal" },
    { icon: LogIn, label: t("facilityDetail.checkIns"), value: checkIns, tone: "success" },
    { icon: LogOut, label: t("facilityDetail.checkOuts"), value: checkOuts, tone: "neutral" },
    { icon: TriangleAlert, label: t("facilityDetail.incidents"), value: facility.alerts_count, tone: "danger" },
    { icon: Wrench, label: t("facilityDetail.tickets"), value: tickets, tone: "warning" },
  ] as const;

  return (
    <div>
      <Link
        href="/facilities"
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4 rtl:-scale-x-100" />
        {t("facilityDetail.back")}
      </Link>

      <PageHeader
        title={tf(facility, "name")}
        subtitle={`${tf(facility, "city")} · ${t(`facilityType.${facility.type}`)}`}
        actions={
          <div className="flex items-center gap-4">
            <div className="text-end">
              <div className="text-xs text-muted-foreground">{t("common.capacity")}</div>
              <div className="tabular font-semibold">
                {fmt(facility.current_occupancy)} / {fmt(facility.capacity)}
              </div>
            </div>
            <Ring value={pct} size={56} barClass={pct >= 95 ? "text-danger" : "text-primary"}>
              <span className="tabular text-xs font-bold">{pct}%</span>
            </Ring>
            <Badge tone={facilityStatusTone[facility.status]} dot>
              {t(`facilityStatus.${facility.status}`)}
            </Badge>
          </div>
        }
      />

      <TabBar tabs={tabItems} value={tab} onChange={(k) => setTab(k as Tab)} className="mb-5" />

      {tab === "overview" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {metrics.map((m) => {
              const Icon = m.icon;
              return (
                <Card key={m.label} className="p-4">
                  <div className="flex items-center gap-3">
                    <span className={cn("grid size-9 place-items-center rounded-lg",
                      m.tone === "teal" && "bg-primary/10 text-primary",
                      m.tone === "success" && "bg-success/12 text-success",
                      m.tone === "danger" && "bg-danger/12 text-danger",
                      m.tone === "warning" && "bg-warning/15 text-warning",
                      m.tone === "neutral" && "bg-secondary text-muted-foreground",
                    )}>
                      <Icon className="size-4" />
                    </span>
                    <div>
                      <div className="tabular text-xl font-bold text-foreground">{fmt(m.value)}</div>
                      <div className="text-xs text-muted-foreground">{m.label}</div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle>{t("facilityDetail.buildingsTitle")}</CardTitle></CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {buildings.map((b) => (
                    <div key={b.letter} className="rounded-lg border border-border p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="grid size-8 place-items-center rounded-lg bg-primary/10 font-bold text-primary">
                            {b.letter}
                          </span>
                          <span className="text-sm font-medium">
                            {t("common.building")} {b.letter}
                          </span>
                        </div>
                        <span className="tabular text-xs text-muted-foreground">
                          {b.floors} {t("facilityDetail.floor")}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <Progress value={b.pct} className="h-1.5" barClassName={b.pct >= 95 ? "bg-danger" : b.pct >= 90 ? "bg-warning" : "bg-primary"} />
                        <span className="tabular text-xs font-medium">{b.pct}%</span>
                      </div>
                      <div className="mt-1 tabular text-xs text-muted-foreground">
                        {fmt(b.occ)} / {fmt(b.cap)} {t("common.beds")}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>{t("facilityDetail.recentEvents")}</CardTitle></CardHeader>
              <CardContent className="max-h-[340px] overflow-y-auto">
                <ActivityFeed facilityId={facility.id} limit={14} />
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {tab === "workers" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 text-start font-semibold">{t("common.name")}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t("common.iqama")}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t("common.nationality")}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t("common.room")}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t("common.status")}</th>
                </tr>
              </thead>
              <tbody>
                {workers.slice(0, 60).map((w) => (
                  <tr key={w.id} className="border-b border-border last:border-0 hover:bg-secondary/40">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={w.name_en} hue={w.avatarHue} size={30} />
                        <span className="font-medium">{tf(w, "name")}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 tabular text-muted-foreground">{w.id}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{tf(w, "nationality")}</td>
                    <td className="px-4 py-2.5 tabular text-muted-foreground">{w.room} · {w.bed}</td>
                    <td className="px-4 py-2.5">
                      <Badge tone={workerStatusTone[w.status]} dot>{t(`workerStatus.${w.status}`)}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {workers.length > 60 && (
            <div className="border-t border-border py-2.5 text-center text-xs text-muted-foreground">
              {t("common.showing", { n: 60, total: workers.length })}
            </div>
          )}
        </Card>
      )}

      {tab === "buildings" && (
        <div className="space-y-5">
          {buildings.map((b) => (
            <Card key={b.letter}>
              <CardHeader>
                <CardTitle>{t("common.building")} {b.letter}</CardTitle>
                <span className="tabular text-xs text-muted-foreground">{b.pct}% · {fmt(b.occ)}/{fmt(b.cap)}</span>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Array.from({ length: b.floors }, (_, fl) => (
                    <div key={fl} className="flex items-center gap-3">
                      <span className="w-16 shrink-0 text-xs text-muted-foreground">
                        {t("facilityDetail.floor")} {fl + 1}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {Array.from({ length: 14 }, (_, r) => {
                          const occ = seeded(h + b.letter.charCodeAt(0) + fl * 14 + r);
                          const level = occ > 0.85 ? 4 : occ > 0.6 ? 3 : occ > 0.35 ? 2 : occ > 0.12 ? 1 : 0;
                          const colors = ["#eef2f1", "#bfe3d9", "#7fc9b8", "#3fa98f", "#0e7c66"];
                          return (
                            <span
                              key={r}
                              title={`${b.letter}-${fl + 1}${String(r + 1).padStart(2, "0")}`}
                              className="size-5 rounded-[4px] transition-transform hover:scale-110"
                              style={{ background: colors[level] }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{t("facilityDetail.free")}</span>
                  <div className="flex gap-1">
                    {["#eef2f1", "#bfe3d9", "#7fc9b8", "#3fa98f", "#0e7c66"].map((c) => (
                      <span key={c} className="size-4 rounded-[4px]" style={{ background: c }} />
                    ))}
                  </div>
                  <span>{t("facilityDetail.occupied")}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === "meals" && (
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>{t("facilityDetail.mealLog")}</CardTitle>
            <Badge tone="danger">{fraudCaught} {t("facilityDetail.fraudHighlights")}</Badge>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-y border-border text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 text-start font-semibold">{t("meals.colWorker")}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t("meals.colMeal")}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t("meals.colTime")}</th>
                  <th className="px-4 py-3 text-start font-semibold">{t("meals.colStatus")}</th>
                </tr>
              </thead>
              <tbody>
                {meals.slice(0, 50).map((m) => {
                  const w = getWorker(m.workerId);
                  const fraud = m.status === "fraud_attempt";
                  return (
                    <tr key={m.id} className={cn("border-b border-border last:border-0", fraud ? "bg-danger/5" : "hover:bg-secondary/40")}>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          {w && <Avatar name={w.name_en} hue={w.avatarHue} size={28} />}
                          <span className="font-medium">{w ? tf(w, "name") : m.workerId}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">{t(`meals.${m.mealType}`)}</td>
                      <td className="px-4 py-2.5 tabular text-muted-foreground">{timeAgo(m.timestamp, now, locale)}</td>
                      <td className="px-4 py-2.5">
                        <Badge tone={m.status === "served" ? "success" : m.status === "fraud_attempt" ? "danger" : "warning"} dot>
                          {t(`mealStatus.${m.status}`)}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "maintenance" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>{t("facilityDetail.openTickets")}</CardTitle><Badge tone="warning">{tickets}</Badge></CardHeader>
            <CardContent className="space-y-2">
              {Array.from({ length: tickets }, (_, i) => {
                const types = [
                  { ar: "تكييف — المبنى ب", en: "AC unit — Building B" },
                  { ar: "سباكة — دورة المياه", en: "Plumbing — washroom" },
                  { ar: "كهرباء — الممر", en: "Electrical — corridor" },
                  { ar: "إضاءة الطوارئ", en: "Emergency lighting" },
                  { ar: "مصعد المبنى ج", en: "Elevator — Building C" },
                ];
                const ti = types[i % types.length];
                return (
                  <div key={i} className="flex items-center gap-3 rounded-lg border border-border p-3">
                    <span className="grid size-8 place-items-center rounded-lg bg-warning/15 text-warning"><Wrench className="size-4" /></span>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{locale === "ar" ? ti.ar : ti.en}</div>
                      <div className="text-xs text-muted-foreground tabular">#{4200 + i} · {timeAgo(new Date(DEMO_NOW.getTime() - i * 3600000 * 5).toISOString(), now, locale)}</div>
                    </div>
                    <Badge tone={i === 0 ? "danger" : "warning"}>{i === 0 ? t("severity.high") : t("severity.medium")}</Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>{t("facilityDetail.recentlyResolved")}</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="flex items-center gap-3 rounded-lg border border-border p-3">
                  <span className="grid size-8 place-items-center rounded-lg bg-success/12 text-success"><CheckCircle2 className="size-4" /></span>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{locale === "ar" ? "تم إصلاح العطل" : "Issue resolved"}</div>
                    <div className="text-xs text-muted-foreground tabular">#{4100 + i} · {timeAgo(new Date(DEMO_NOW.getTime() - (i + 1) * 3600000 * 20).toISOString(), now, locale)}</div>
                  </div>
                  <Badge tone="success">{t("common.resolved")}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "compliance" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>{t("facilityDetail.momrahChecklist")}</CardTitle><Badge tone="success">94%</Badge></CardHeader>
            <CardContent className="space-y-2">
              {["housing", "safety", "welfare", "documentation", "labor"].map((k, i) => {
                const ok = seeded(h + i * 3) > 0.25;
                return (
                  <div key={k} className="flex items-center gap-3 rounded-lg border border-border p-3">
                    {ok ? <ShieldCheck className="size-5 text-success" /> : <TriangleAlert className="size-5 text-warning" />}
                    <span className="flex-1 text-sm font-medium">{t(`compliance.categories.${k}`)}</span>
                    <Badge tone={ok ? "success" : "warning"}>{ok ? t("alertStatus.resolved") : t("severity.medium")}</Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>{t("facilityDetail.iqamaExpiry")}</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {workers
                .map((w) => ({ w, days: Math.round((new Date(w.iqamaExpiry).getTime() - DEMO_NOW.getTime()) / 86400000) }))
                .filter((x) => x.days <= 90)
                .sort((a, b) => a.days - b.days)
                .slice(0, 8)
                .map(({ w, days }) => (
                  <div key={w.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                    <Avatar name={w.name_en} hue={w.avatarHue} size={30} />
                    <div className="flex-1">
                      <div className="text-sm font-medium">{tf(w, "name")}</div>
                      <div className="tabular text-xs text-muted-foreground">{w.id}</div>
                    </div>
                    <Badge tone={days <= 30 ? "danger" : days <= 60 ? "warning" : "neutral"}>
                      <span className="tabular">{days}</span> {t("compliance.days")}
                    </Badge>
                  </div>
                ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
