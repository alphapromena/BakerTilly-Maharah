"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  TriangleAlert,
  UtensilsCrossed,
  LogIn,
  CheckCircle2,
  Check,
  ChevronDown,
  MessageCircle,
  Languages,
  PenLine,
  Siren,
  UsersRound,
  Flame,
  X,
} from "lucide-react";
import { useApp } from "@/lib/state/app-store";
import { useI18n } from "@/lib/i18n/provider";
import { FACILITIES, WORKERS, ALERTS, CONVERSATIONS } from "@/lib/mock-data";
import type { Alert } from "@/lib/types";
import { cn } from "@/lib/utils";

let seq = 0;
const newId = (p: string) => `${p}-LIVE-${Date.now()}-${seq++}`;
const rand = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const coin = () => Math.random() > 0.5;

const WORKER_CONVOS = CONVERSATIONS.filter((c) => c.category === "workers");

export function DemoControls() {
  const { demoMode, setDemoMode, addAlert, addActivity, resolveAlert, resolvedIds, bumpWorkers, bumpMeals, pushToast, bumpMessageUnread, signalMessages, pingManagerTyping, signalTracking } = useApp();
  const { t, tf, locale } = useI18n();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [fired, setFired] = useState<Record<string, boolean>>({});
  const timers = useRef<Record<string, number>>({});

  function confirm(key: string) {
    setFired((m) => ({ ...m, [key]: true }));
    window.clearTimeout(timers.current[key]);
    timers.current[key] = window.setTimeout(() => {
      setFired((m) => ({ ...m, [key]: false }));
    }, 1200);
  }

  if (!demoMode) return null;

  function triggerAlert() {
    const f = rand(FACILITIES);
    const id = newId("ALT");
    const alert: Alert = {
      id,
      type: coin() ? "fall_detected" : "fight_detected",
      severity: "critical",
      status: "new",
      facilityId: f.id,
      location_ar: "سلم الطوارئ C",
      location_en: "Stairwell C",
      detail_ar: "تم رصد حادثة حرجة — تم إرسال فريق الاستجابة",
      detail_en: "Critical incident detected — response dispatched",
      timestamp: new Date().toISOString(),
      bbox: [0.34, 0.26, 0.24, 0.36],
    };
    addAlert(alert);
    addActivity({
      id: newId("ACT"),
      type: "alert",
      facilityId: f.id,
      desc_ar: `تنبيه حرج — ${tf(f, "name")}`,
      desc_en: `Critical alert — ${tf(f, "name")}`,
      timestamp: new Date().toISOString(),
      severity: "critical",
    });
    pushToast(t("demo.toastAlert", { facility: tf(f, "name") }), "danger");
  }

  function simulateFraud() {
    const w = rand(WORKERS);
    const f = FACILITIES.find((x) => x.id === w.facilityId)!;
    addActivity({
      id: newId("ACT"),
      type: "ai_detection",
      facilityId: f.id,
      desc_ar: `محاولة احتيال وجبة مُنعت — ${w.name_ar}`,
      desc_en: `Meal fraud blocked — ${w.name_en}`,
      timestamp: new Date().toISOString(),
      severity: "medium",
    });
    pushToast(t("demo.toastFraud", { id: w.id }), "warning");
  }

  function addCheckIn() {
    const w = rand(WORKERS);
    const f = FACILITIES.find((x) => x.id === w.facilityId)!;
    bumpWorkers(1);
    bumpMeals(1);
    addActivity({
      id: newId("ACT"),
      type: "check_in",
      facilityId: f.id,
      desc_ar: `سجّل ${w.name_ar} الدخول`,
      desc_en: `${w.name_en} checked in`,
      timestamp: new Date().toISOString(),
    });
    pushToast(
      t("demo.toastCheckIn", { name: tf(w, "name"), facility: tf(f, "name") }),
      "success",
    );
  }

  function resolveTop() {
    const top = ALERTS.find(
      (a) => a.status !== "resolved" && !resolvedIds.includes(a.id),
    );
    if (!top) return;
    const f = FACILITIES.find((x) => x.id === top.facilityId);
    resolveAlert(top.id);
    pushToast(
      t("demo.toastResolved", { facility: f ? tf(f, "name") : top.facilityId }),
      "success",
    );
  }

  function simulateIncomingMessage() {
    const c = rand(WORKER_CONVOS);
    bumpMessageUnread(1);
    signalMessages("incoming", c.id);
    pushToast(t("demo.toastMessage", { name: locale === "ar" ? c.name_ar : c.name_en }), "info");
  }

  function demonstrateTranslation() {
    router.push("/messages");
    signalMessages("translate", "c-ahmad");
  }

  function simulateManagerTyping() {
    pingManagerTyping();
  }

  function triggerSOS() {
    router.push("/tracking");
    signalTracking("sos");
  }

  function simulateGathering() {
    router.push("/tracking");
    signalTracking("gathering");
  }

  function toggleHeatmap() {
    router.push("/tracking");
    signalTracking("heatmap");
  }

  const actions = [
    { key: "alert", icon: TriangleAlert, label: t("demo.triggerAlert"), desc: t("demo.triggerAlertDesc"), fn: triggerAlert, cls: "text-danger" },
    { key: "fraud", icon: UtensilsCrossed, label: t("demo.simulateFraud"), desc: t("demo.simulateFraudDesc"), fn: simulateFraud, cls: "text-warning" },
    { key: "checkin", icon: LogIn, label: t("demo.addCheckIn"), desc: t("demo.addCheckInDesc"), fn: addCheckIn, cls: "text-success" },
    { key: "resolve", icon: CheckCircle2, label: t("demo.resolveTop"), desc: t("demo.resolveTopDesc"), fn: resolveTop, cls: "text-brand-turquoise" },
    { key: "message", icon: MessageCircle, label: t("demo.simulateMessage"), desc: t("demo.simulateMessageDesc"), fn: simulateIncomingMessage, cls: "text-info" },
    { key: "translate", icon: Languages, label: t("demo.demoTranslate"), desc: t("demo.demoTranslateDesc"), fn: demonstrateTranslation, cls: "text-primary" },
    { key: "typing", icon: PenLine, label: t("demo.simulateTyping"), desc: t("demo.simulateTypingDesc"), fn: simulateManagerTyping, cls: "text-brand-turquoise" },
    { key: "sos", icon: Siren, label: t("demo.triggerSos"), desc: t("demo.triggerSosDesc"), fn: triggerSOS, cls: "text-danger" },
    { key: "gathering", icon: UsersRound, label: t("demo.simGathering"), desc: t("demo.simGatheringDesc"), fn: simulateGathering, cls: "text-info" },
    { key: "heatmap", icon: Flame, label: t("demo.toggleHeatmap"), desc: t("demo.toggleHeatmapDesc"), fn: toggleHeatmap, cls: "text-warning" },
  ];

  if (collapsed) {
    return (
      <button
        onClick={() => setCollapsed(false)}
        className="fixed bottom-6 end-6 z-[55] inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2.5 text-sm font-semibold text-white shadow-soft-lg backdrop-blur-md transition-all duration-150 hover:bg-white/5"
        style={{ background: "rgba(15,23,42,0.95)" }}
      >
        <Sparkles className="size-4 text-brand-gold" />
        {t("demo.collapsedLabel")}
      </button>
    );
  }

  return (
    <div
      className="fixed bottom-6 end-6 z-[55] w-[320px] animate-slide-up overflow-hidden rounded-2xl border border-white/10 text-white shadow-soft-lg backdrop-blur-md"
      style={{ background: "rgba(15,23,42,0.95)" }}
    >
      <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-3">
        <Sparkles className="size-4 text-brand-gold" />
        <div className="flex-1 leading-tight">
          <div className="text-sm font-semibold text-white">{t("demo.panelTitle")}</div>
          <div className="text-[11px] text-white/50">{t("demo.panelHint")}</div>
        </div>
        <button
          onClick={() => setCollapsed(true)}
          className="grid size-7 place-items-center rounded-lg text-white/60 transition-colors duration-150 hover:bg-white/10 hover:text-white"
        >
          <ChevronDown className="size-4" />
        </button>
        <button
          onClick={() => setDemoMode(false)}
          className="grid size-7 place-items-center rounded-lg text-white/60 transition-colors duration-150 hover:bg-white/10 hover:text-white"
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="space-y-1.5 p-2.5">
        {actions.map((a) => {
          const Icon = a.icon;
          const done = fired[a.key];
          return (
            <button
              key={a.key}
              onClick={() => {
                a.fn();
                confirm(a.key);
              }}
              className="flex w-full items-start gap-3 rounded-xl bg-white/5 px-3 py-2.5 text-start transition-all duration-150 hover:bg-white/10 active:scale-[0.99]"
            >
              <Icon className={cn("mt-0.5 size-4 shrink-0", a.cls)} />
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-sm font-semibold text-white">{a.label}</span>
                <span className="block text-[11px] text-white/50">{a.desc}</span>
              </span>
              {done && (
                <Check className="mt-0.5 size-4 shrink-0 text-success animate-fade-in" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
