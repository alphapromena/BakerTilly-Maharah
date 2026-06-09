"use client";

import { Sparkles } from "lucide-react";
import { useApp } from "@/lib/state/app-store";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

export function DemoModeSwitch() {
  const { demoMode, setDemoMode } = useApp();
  const { t } = useI18n();
  return (
    <button
      onClick={() => setDemoMode(!demoMode)}
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-all",
        demoMode
          ? "border-brand-gold bg-brand-gold/10 text-brand-gold"
          : "border-border bg-card text-muted-foreground hover:bg-secondary",
      )}
    >
      <Sparkles className={cn("size-4", demoMode && "text-brand-gold")} />
      <span className="hidden sm:inline">{t("demo.mode")}</span>
      <span
        className={cn(
          "relative h-4 w-7 rounded-full transition-colors",
          demoMode ? "bg-brand-gold" : "bg-border",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-3 rounded-full bg-white shadow transition-all",
            demoMode ? "start-3.5" : "start-0.5",
          )}
        />
      </span>
    </button>
  );
}
