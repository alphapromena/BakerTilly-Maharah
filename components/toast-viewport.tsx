"use client";

import { CheckCircle2, AlertTriangle, Info, ShieldAlert, X } from "lucide-react";
import { useApp, type ToastTone } from "@/lib/state/app-store";
import { cn } from "@/lib/utils";

const toneStyles: Record<ToastTone, { icon: React.ElementType; bar: string; fg: string }> = {
  success: { icon: CheckCircle2, bar: "bg-success", fg: "text-success" },
  warning: { icon: AlertTriangle, bar: "bg-warning", fg: "text-warning" },
  danger: { icon: ShieldAlert, bar: "bg-danger", fg: "text-danger" },
  info: { icon: Info, bar: "bg-info", fg: "text-info" },
};

export function ToastViewport() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="pointer-events-none fixed bottom-4 end-4 z-[60] flex w-[min(92vw,360px)] flex-col gap-2">
      {toasts.map((t) => {
        const s = toneStyles[t.tone];
        const Icon = s.icon;
        return (
          <div
            key={t.id}
            className="animate-toast pointer-events-auto flex items-start gap-3 overflow-hidden rounded-xl border border-border bg-card p-3 ps-0 shadow-lg"
          >
            <div className={cn("h-full w-1 self-stretch rounded-full", s.bar)} />
            <Icon className={cn("mt-0.5 size-5 shrink-0", s.fg)} />
            <p className="flex-1 text-sm leading-snug text-foreground">{t.message}</p>
            <button
              onClick={() => dismissToast(t.id)}
              className="shrink-0 rounded-md p-0.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
