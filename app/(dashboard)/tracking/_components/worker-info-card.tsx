"use client";

import { X, MessageSquare, ClipboardPlus, UtensilsCrossed, Clock, Activity } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useI18n } from "@/lib/i18n/provider";
import { useApp } from "@/lib/state/app-store";
import { getFacility } from "@/lib/mock-data";
import { cn, timeAgo, seeded } from "@/lib/utils";
import type { Worker, WorkerPosition } from "@/lib/types";
import { STATUS_COLOR, STATUS_KEY } from "../_lib/tracking-meta";

export function WorkerInfoCard({
  worker,
  position,
  taskTitle,
  onClose,
  onSendMessage,
  onAssignTask,
}: {
  worker: Worker;
  position: WorkerPosition;
  taskTitle?: string | null;
  onClose: () => void;
  onSendMessage: () => void;
  onAssignTask: () => void;
}) {
  const { t, tf, locale } = useI18n();
  const { now } = useApp();
  const facility = getFacility(worker.facilityId);
  const color = STATUS_COLOR[position.status];

  const seed = worker.id.length * 3.1;
  const meals = worker.mealToday === "served" ? 2 : 1;
  const hours = 1 + Math.floor(seeded(seed) * 8);

  return (
    <div className="animate-slide-up absolute bottom-4 start-4 z-20 w-[300px] overflow-hidden rounded-2xl border border-border bg-card shadow-soft-lg">
      <div className="flex items-start gap-3 p-4 pb-3">
        <div className="relative">
          <Avatar name={worker.name_en} hue={worker.avatarHue} size={44} />
          <span
            className="absolute -end-0.5 -bottom-0.5 size-3.5 rounded-full border-2 border-card"
            style={{ background: color }}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-foreground">{tf(worker, "name")}</div>
          <div className="truncate text-[11px] text-muted-foreground">
            {locale === "ar" ? worker.name_en : worker.name_ar}
          </div>
          <div className="mt-1 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: `${color}1a`, color }}>
            <span className="size-1.5 rounded-full" style={{ background: color }} />
            {t(STATUS_KEY[position.status])}
            <span className="text-muted-foreground">· {timeAgo(position.lastUpdated, now, locale)}</span>
          </div>
        </div>
        <button onClick={onClose} aria-label="Close" className="grid size-7 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-secondary">
          <X className="size-4" />
        </button>
      </div>

      <div className="space-y-1.5 px-4 pb-3 text-[11px]">
        <Row label={t("tracking.iqama")} value={worker.id} mono />
        <Row label={t("tracking.facility")} value={facility ? tf(facility, "name") : ""} />
        <Row label={t("tracking.building")} value={worker.building} />
        <Row label={t("tracking.room")} value={worker.room} mono />
      </div>

      {/* current task (Task 3 integration) */}
      <div className="mx-4 mb-3 rounded-lg border border-border bg-secondary/30 p-2.5">
        <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t("tracking.currentTask")}</div>
        <div className={cn("mt-0.5 text-[12px]", taskTitle ? "font-medium text-foreground" : "text-muted-foreground/70")}>
          {taskTitle ?? t("tracking.noTask")}
        </div>
      </div>

      {/* mini metrics */}
      <div className="mx-4 mb-3 grid grid-cols-3 gap-2 border-t border-border pt-3">
        <Metric icon={UtensilsCrossed} value={`${meals}`} label={t("tracking.todaysMeals")} />
        <Metric icon={Clock} value={`${hours}`} label={t("tracking.hoursSinceCheckin")} />
        <Metric icon={Activity} value={timeAgo(position.lastUpdated, now, locale)} label={t("tracking.lastActivity")} small />
      </div>

      <div className="flex gap-2 border-t border-border p-3">
        <button
          onClick={onSendMessage}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border px-2 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
        >
          <MessageSquare className="size-3.5" />
          {t("tracking.sendMessage")}
        </button>
        <button
          onClick={onAssignTask}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-2 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-dark"
        >
          <ClipboardPlus className="size-3.5" />
          {t("tracking.assignTask")}
        </button>
      </div>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("truncate font-medium text-foreground", mono && "tabular")}>{value}</span>
    </div>
  );
}

function Metric({ icon: Icon, value, label, small }: { icon: React.ElementType; value: string; label: string; small?: boolean }) {
  return (
    <div className="rounded-lg border border-border p-2 text-center">
      <Icon className="mx-auto size-3.5 text-primary" />
      <div className={cn("mt-1 font-semibold text-foreground", small ? "truncate text-[10px]" : "text-sm tabular")}>{value}</div>
      <div className="mt-0.5 text-[9px] leading-tight text-muted-foreground">{label}</div>
    </div>
  );
}
