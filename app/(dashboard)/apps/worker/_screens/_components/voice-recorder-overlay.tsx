"use client";

import { useEffect, useState } from "react";
import { Mic, ChevronLeft } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";

function fmt(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

/** Visual-only hold-to-record sheet (no real audio). Mounted only while recording. */
export function VoiceRecorderOverlay() {
  const { t } = useI18n();
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setSecs((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <div className="absolute inset-0 bg-foreground/30 backdrop-blur-[1px]" />
      <div className="animate-slide-up relative rounded-t-3xl border-t border-border bg-card px-6 pb-8 pt-6 shadow-soft-lg">
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 text-danger">
            <span className="relative flex size-3">
              <span className="live-dot absolute inline-flex size-3 rounded-full bg-danger/70" />
              <span className="relative inline-flex size-3 rounded-full bg-danger" />
            </span>
            <span className="text-xs font-semibold">{t("worker_app.messages.recording")}</span>
          </div>

          {/* live waveform */}
          <div className="mt-5 flex h-12 items-center gap-[3px] text-primary">
            {Array.from({ length: 28 }).map((_, i) => (
              <span
                key={i}
                className="rec-bar"
                style={{
                  height: `${20 + ((i * 37) % 24)}px`,
                  animationDelay: `${(i % 7) * 90}ms`,
                }}
              />
            ))}
          </div>

          <div className="mt-4 text-2xl font-bold tabular text-foreground">{fmt(secs)}</div>

          <div className="mt-5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <ChevronLeft className="size-4 rtl:-scale-x-100" />
            {t("worker_app.messages.slide_to_cancel")}
          </div>

          <div className="mt-5 grid size-16 place-items-center rounded-full bg-danger text-white shadow-soft-lg">
            <Mic className="size-7" />
          </div>
        </div>
      </div>
    </div>
  );
}
