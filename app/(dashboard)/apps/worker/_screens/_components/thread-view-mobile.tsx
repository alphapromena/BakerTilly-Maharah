"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, Phone, MoreVertical, Globe, CheckCheck, Play, Building2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";
import { WORKER_THREAD_MANAGER } from "@/lib/mock-data";
import { PhoneStatusBar } from "@/components/phone-frame";
import { ComposeBarMobile, type DetectedLang } from "./compose-bar-mobile";

// In the worker app the perspective is flipped: Ahmad (canonical "them") is "me".
function ImagePlaceholder() {
  return (
    <div
      className="mb-1.5 grid h-32 w-48 max-w-full place-items-center overflow-hidden rounded-lg"
      style={{
        background:
          "linear-gradient(135deg, color-mix(in srgb, var(--primary) 22%, white), color-mix(in srgb, var(--brand-turquoise) 30%, white))",
      }}
    >
      <span className="rounded-md bg-white/70 px-2 py-0.5 text-[10px] font-medium text-primary-dark">
        IMG_2847.jpg
      </span>
    </div>
  );
}

function Waveform({ bars, duration, mine }: { bars: number[]; duration: string; mine: boolean }) {
  return (
    <div className="flex items-center gap-2 py-0.5">
      <span className={cn("grid size-7 shrink-0 place-items-center rounded-full", mine ? "bg-white/20 text-white" : "bg-primary text-white")}>
        <Play className="size-3.5" />
      </span>
      <svg width={110} height={22} viewBox="0 0 110 22" className="shrink-0">
        {bars.map((b, i) => (
          <rect
            key={i}
            x={i * 3.7}
            y={11 - (b * 16) / 2}
            width={1.9}
            height={Math.max(2, b * 16)}
            rx={1}
            fill={mine ? "rgba(255,255,255,0.75)" : "var(--primary)"}
          />
        ))}
      </svg>
      <span className={cn("text-[11px] tabular", mine ? "text-white/80" : "text-muted-foreground")}>{duration}</span>
    </div>
  );
}

function MobileBubble({ msg }: { msg: ChatMessage }) {
  const { t, tf } = useI18n();
  const [revealed, setRevealed] = useState(false);

  if (msg.kind === "system") {
    return (
      <div className="my-2 flex animate-msg-in justify-center">
        <span className="rounded-full bg-secondary px-3 py-1 text-center text-[11px] italic text-muted-foreground">
          {tf(msg, "text")}
        </span>
      </div>
    );
  }

  const mine = msg.sender === "them"; // Ahmad = "me" in the worker app
  const hasOriginal = mine && !!msg.original;
  const primary = hasOriginal ? msg.original!.text : tf(msg, "text");
  const langName = msg.original ? t(`messages.langs.${msg.original.lang}`) : "";

  // Phone-chat convention (per spec): the sender (Ahmad) is always on the
  // physical right, the manager on the physical left — in both RTL and LTR.
  // Forcing the row to LTR makes justify-end resolve to the right regardless of
  // page direction; bubble text keeps dir="auto" so Arabic/Urdu still flow RTL.
  return (
    <div dir="ltr" className={cn("flex w-full animate-msg-in", mine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[80%] rounded-[14px] px-3 py-2 text-[13px] leading-snug shadow-sm",
          mine ? "rounded-ee-[4px] bg-primary text-primary-foreground" : "rounded-es-[4px] bg-secondary text-foreground",
        )}
      >
        {msg.kind === "image" && <ImagePlaceholder />}

        {msg.kind === "voice" && msg.voice ? (
          <Waveform bars={msg.voice.bars} duration={msg.voice.duration} mine={mine} />
        ) : (
          primary && <p dir="auto" className="whitespace-pre-wrap">{primary}</p>
        )}

        {/* Reveal the Arabic the manager actually receives */}
        {hasOriginal && revealed && (
          <p className="mt-1.5 border-t border-white/20 pt-1.5 text-[11px] italic text-white/80" dir="auto">
            {tf(msg, "text")}
          </p>
        )}

        {/* Meta row */}
        <div className={cn("mt-1 flex items-center gap-1", mine ? "justify-end" : "justify-start")}>
          <span className={cn("text-[10px] tabular", mine ? "text-white/65" : "text-muted-foreground/80")}>{msg.time}</span>
          {mine && msg.read && (
            <CheckCheck className={cn("size-3.5", msg.read === "read" ? "text-brand-turquoise" : "text-white/55")} />
          )}
        </div>

        {/* Translation indicator on Ahmad's own messages */}
        {hasOriginal && (
          <button
            dir="auto"
            onClick={() => setRevealed((v) => !v)}
            className="mt-1 flex w-full items-center gap-1 border-t border-white/15 pt-1 text-[10px] text-white/70 transition-colors hover:text-white"
          >
            <Globe className="size-3 shrink-0" />
            <span className="truncate">
              {t("worker_app.messages.sent_in", { lang: langName })} · {t("worker_app.messages.manager_sees")}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

function ManagerTyping() {
  return (
    <div className="flex animate-msg-in items-end gap-2">
      <span className="grid size-7 shrink-0 place-items-center rounded-full text-white" style={{ background: `hsl(${WORKER_THREAD_MANAGER.hue} 45% 45%)` }}>
        <Building2 className="size-3.5" />
      </span>
      <div className="flex items-center gap-1 rounded-[12px] rounded-es-[4px] bg-secondary px-3 py-3 shadow-sm">
        <span className="typing-dot" style={{ animationDelay: "0ms" }} />
        <span className="typing-dot" style={{ animationDelay: "150ms" }} />
        <span className="typing-dot" style={{ animationDelay: "300ms" }} />
      </div>
    </div>
  );
}

export function ThreadViewMobile({
  messages,
  managerTyping,
  onBack,
  onSend,
  onHoldStart,
  onHoldEnd,
}: {
  messages: ChatMessage[];
  managerTyping: boolean;
  onBack: () => void;
  onSend: (text: string, lang: DetectedLang) => void;
  onHoldStart: () => void;
  onHoldEnd: () => void;
}) {
  const { t, locale } = useI18n();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, managerTyping]);

  const managerName = locale === "ar" ? WORKER_THREAD_MANAGER.name_ar : WORKER_THREAD_MANAGER.name_en;

  return (
    <div className="animate-push-in flex h-full flex-col bg-muted/30">
      {/* App bar */}
      <div className="shrink-0 bg-card">
        <PhoneStatusBar />
        <div className="flex items-center gap-2 px-2 pb-2.5">
          <button onClick={onBack} aria-label="Back" className="grid size-9 shrink-0 place-items-center rounded-full text-foreground transition-colors hover:bg-secondary">
            <ChevronLeft className="size-5 rtl:-scale-x-100" />
          </button>
          <span className="grid size-9 shrink-0 place-items-center rounded-full text-white" style={{ background: `hsl(${WORKER_THREAD_MANAGER.hue} 45% 45%)` }}>
            <Building2 className="size-[18px]" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[14px] font-semibold text-foreground">{managerName}</div>
            <div className="text-[11px] text-success">{t("worker_app.messages.online")}</div>
          </div>
          <div className="ms-auto flex items-center gap-0.5 text-muted-foreground">
            <button aria-label="Call" className="grid size-9 place-items-center rounded-full hover:bg-secondary hover:text-foreground">
              <Phone className="size-[18px]" />
            </button>
            <button aria-label="More" className="grid size-9 place-items-center rounded-full hover:bg-secondary hover:text-foreground">
              <MoreVertical className="size-[18px]" />
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 py-3">
        {messages.map((m) => {
          const divider = locale === "ar" ? m.divider_ar : m.divider_en;
          return (
            <div key={m.id}>
              {divider && (
                <div className="my-3 flex items-center justify-center">
                  <span className="rounded-full bg-secondary px-3 py-0.5 text-[10px] font-medium text-muted-foreground">{divider}</span>
                </div>
              )}
              <MobileBubble msg={m} />
            </div>
          );
        })}
        {managerTyping && <ManagerTyping />}
        <div ref={endRef} />
      </div>

      <ComposeBarMobile onSend={onSend} onHoldStart={onHoldStart} onHoldEnd={onHoldEnd} />
    </div>
  );
}
