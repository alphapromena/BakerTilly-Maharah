"use client";

import { useState } from "react";
import {
  ScanLine,
  Loader2,
  CheckCircle2,
  XCircle,
  Search,
  UtensilsCrossed,
  ShieldAlert,
  UserSearch,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { TabletFrame } from "@/components/tablet-frame";
import { Avatar } from "@/components/ui/avatar";
import { LogoMark } from "@/components/brand/logo";
import { WORKERS } from "@/lib/mock-data";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";
import type { Worker } from "@/lib/types";

type Mode = "idle" | "scanning" | "success" | "fraud" | "manual";

function pickWorker(): Worker {
  return WORKERS[Math.floor(Math.random() * WORKERS.length)];
}

export default function StaffAppPage() {
  const { t, tf, locale } = useI18n();
  const [mode, setMode] = useState<Mode>("idle");
  const [served, setServed] = useState(287);
  const [fraudCaught, setFraudCaught] = useState(4);
  const [subject, setSubject] = useState<Worker>(WORKERS[7]);

  function simulate(next: "success" | "fraud") {
    setSubject(pickWorker());
    setMode("scanning");
    window.setTimeout(() => {
      setMode(next);
      if (next === "fraud") setFraudCaught((f) => f + 1);
    }, 1000);
  }

  function markServed() {
    setServed((s) => s + 1);
    setMode("idle");
  }

  const scenarioBtns = [
    { label: t("apps.staff.simSuccess"), onClick: () => simulate("success"), cls: "border-success/40 text-success hover:bg-success/10" },
    { label: t("apps.staff.simFraud"), onClick: () => simulate("fraud"), cls: "border-danger/40 text-danger hover:bg-danger/10" },
    { label: t("apps.staff.simManual"), onClick: () => setMode("manual"), cls: "border-border text-foreground hover:bg-secondary" },
  ];

  return (
    <div>
      <PageHeader title={t("apps.staffTitle")} subtitle={t("apps.staffSubtitle")} />

      <div className="flex justify-center">
        <TabletFrame>
          <div className="flex h-full flex-col">
            {/* App top bar */}
            <div className="flex items-center gap-3 border-b border-border bg-card px-4 py-2.5">
              <LogoMark size={26} />
              <div className="rounded-full bg-brand-gold/12 px-3 py-1 text-xs font-semibold text-brand-gold">
                {t("apps.staff.lunchBanner")}
              </div>
              <div className="ms-auto flex items-center gap-1.5">
                {scenarioBtns.map((b) => (
                  <button
                    key={b.label}
                    onClick={b.onClick}
                    className={cn(
                      "rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors",
                      b.cls,
                    )}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex min-h-0 flex-1">
              {/* Main scanner area */}
              <div className="flex flex-1 flex-col items-center justify-center p-5">
                {(mode === "idle" || mode === "scanning") && (
                  <Viewfinder mode={mode} t={t} onScan={() => simulate("success")} />
                )}
                {mode === "success" && (
                  <ResultCard
                    worker={subject}
                    tone="success"
                    t={t}
                    tf={tf}
                    onPrimary={markServed}
                  />
                )}
                {mode === "fraud" && (
                  <ResultCard worker={subject} tone="fraud" t={t} tf={tf} onPrimary={() => setMode("idle")} />
                )}
                {mode === "manual" && <ManualLookup t={t} onClose={() => setMode("idle")} />}
              </div>

              {/* Side stats panel */}
              <div className="w-48 shrink-0 space-y-3 border-s border-border bg-card/60 p-4">
                <StatBox icon={UtensilsCrossed} tone="success" label={t("apps.staff.mealsServedToday")} value={served} />
                <StatBox icon={ShieldAlert} tone="danger" label={t("apps.staff.fraudCaught")} value={fraudCaught} />
                <div className="rounded-xl border border-border bg-card p-3 text-center shadow-soft">
                  <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                    {locale === "ar" ? "نسبة الإقبال" : "Turnout"}
                  </div>
                  <div className="tabular mt-1 text-2xl font-bold text-primary">
                    {Math.round((served / 330) * 100)}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TabletFrame>
      </div>
    </div>
  );
}

function Viewfinder({
  mode,
  t,
  onScan,
}: {
  mode: "idle" | "scanning";
  t: (k: string) => string;
  onScan: () => void;
}) {
  return (
    <>
      <div className="relative aspect-square w-full max-w-[280px] overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-700 to-zinc-900 shadow-soft">
        {/* crosshair frame */}
        <div className="absolute inset-6 rounded-xl border-2 border-white/40">
          <Corner className="start-0 top-0" />
          <Corner className="end-0 top-0 rotate-90" />
          <Corner className="start-0 bottom-0 -rotate-90" />
          <Corner className="end-0 bottom-0 rotate-180" />
        </div>
        {/* continuous scanning beam */}
        <div className="animate-scan absolute inset-x-6 h-0.5 rounded-full bg-brand-turquoise shadow-[0_0_12px_2px_var(--color-brand-turquoise)]" />
        {mode === "scanning" ? (
          <div className="absolute inset-0 grid place-items-center">
            <Loader2 className="size-8 animate-spin text-white" />
          </div>
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            <ScanLine className="size-12 text-white/50" />
          </div>
        )}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {mode === "scanning" ? t("apps.staff.scanning") : t("apps.staff.viewfinderHint")}
      </p>
      <button
        onClick={onScan}
        disabled={mode === "scanning"}
        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-8 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-dark active:scale-[0.98] disabled:opacity-50"
      >
        <ScanLine className="size-5" />
        {t("apps.staff.scanQr")}
      </button>
    </>
  );
}

function Corner({ className }: { className: string }) {
  return (
    <span
      className={cn("absolute size-5 border-s-2 border-t-2 border-brand-turquoise", className)}
    />
  );
}

function ResultCard({
  worker,
  tone,
  t,
  tf,
  onPrimary,
}: {
  worker: Worker;
  tone: "success" | "fraud";
  t: (k: string) => string;
  tf: (obj: object, base: string) => string;
  onPrimary: () => void;
}) {
  const ok = tone === "success";

  // Fraud = the demo's moment of impact: a near-full red wash overlay.
  if (!ok) {
    return (
      <div
        className="animate-pop-in relative flex aspect-square w-full max-w-[280px] flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl p-6 text-center text-white shadow-soft-lg"
        style={{
          background: "linear-gradient(160deg, #ef4444 0%, #b91c1c 100%)",
        }}
      >
        <XCircle className="size-16" strokeWidth={2.25} />
        <div className="text-lg font-bold leading-tight">
          {t("apps.staff.alreadyTaken").replace("{time}", "12:14")}
        </div>
        <div className="tabular text-xs font-medium text-white/80">
          {tf(worker, "name")} · {worker.id}
        </div>
        <button
          onClick={onPrimary}
          className="mt-2 w-full rounded-xl bg-white py-3 text-sm font-bold text-danger transition-all hover:bg-white/90 active:scale-[0.98]"
        >
          {t("apps.staff.showSupervisor")}
        </button>
      </div>
    );
  }

  return (
    <div className="animate-pop-in w-full max-w-sm rounded-2xl border-2 border-success/40 bg-card p-6 text-center shadow-soft-lg">
      <div className="flex justify-center">
        <CheckCircle2 className="size-12 text-success" />
      </div>
      <div className="mt-3 flex flex-col items-center">
        <Avatar
          name={worker.name_en}
          hue={worker.avatarHue}
          size={56}
          className="ring-2 ring-white shadow-soft"
        />
        <div className="mt-2 text-base font-bold">{tf(worker, "name")}</div>
        <div className="tabular text-xs text-muted-foreground">{worker.id}</div>
      </div>

      <div className="mt-4 rounded-xl bg-success/10 px-4 py-2.5 text-sm font-semibold text-success">
        {`✓ ${t("apps.staff.eligible")}`}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{t("apps.staff.firstMeal")}</p>

      <button
        onClick={onPrimary}
        className="mt-5 w-full rounded-xl bg-success py-3 text-sm font-semibold text-white transition-all hover:brightness-95 active:scale-[0.98]"
      >
        {t("apps.staff.markServed")}
      </button>
    </div>
  );
}

function ManualLookup({ t, onClose }: { t: (k: string) => string; onClose: () => void }) {
  return (
    <div className="animate-pop-in w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-soft-lg">
      <div className="flex flex-col items-center">
        <div className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
          <UserSearch className="size-6" />
        </div>
        <div className="mt-3 text-sm font-semibold">{t("apps.staff.manualLookup")}</div>
      </div>
      <div className="mt-4 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            defaultValue="M-22"
            placeholder={t("apps.staff.enterIqama")}
            className="h-11 w-full rounded-xl border border-input bg-card ps-10 pe-3 text-sm tabular outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
          />
        </div>
        <button className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-white transition-all hover:bg-primary-dark active:scale-[0.98]">
          {t("apps.staff.lookup")}
        </button>
        <button
          onClick={onClose}
          className="h-10 w-full rounded-xl text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary"
        >
          {t("common.close")}
        </button>
      </div>
    </div>
  );
}

function StatBox({
  icon: Icon,
  tone,
  label,
  value,
}: {
  icon: React.ElementType;
  tone: "success" | "danger";
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-3 shadow-soft">
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "grid size-8 place-items-center rounded-lg",
            tone === "success" ? "bg-success/12 text-success" : "bg-danger/12 text-danger",
          )}
        >
          <Icon className="size-4" />
        </span>
        <span className="text-[10px] leading-tight text-muted-foreground">{label}</span>
      </div>
      <div className="tabular mt-1.5 text-2xl font-bold text-foreground">{value}</div>
    </div>
  );
}
