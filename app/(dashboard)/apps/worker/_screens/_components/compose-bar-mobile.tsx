"use client";

import { useRef, useState } from "react";
import { Mic, Smile, Camera, Send } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";

export type DetectedLang = "ur" | "ar" | "en";

// Urdu-specific letters that don't appear in Arabic — lets us distinguish the two.
const URDU_RE = /[ےہھٹڈڑںۃۓٰگچپ]/;
const ARABIC_RE = /[؀-ۿ]/;
const LATIN_RE = /[A-Za-z]/;

const LANG_PILL: Record<DetectedLang, string> = { ur: "اردو", ar: "عربي", en: "EN" };

function detect(text: string): DetectedLang | null {
  if (!text.trim()) return null;
  if (URDU_RE.test(text)) return "ur";
  if (ARABIC_RE.test(text)) return "ar";
  if (LATIN_RE.test(text)) return "en";
  return null;
}

const QUICK = [
  { key: "meal", tpl_ar: "أرغب في الإبلاغ عن مشكلة في وجبة اليوم: ", tpl_en: "I'd like to report an issue with today's meal: " },
  { key: "maintenance", tpl_ar: "أحتاج إلى صيانة في الغرفة: ", tpl_en: "I need maintenance in the room: " },
  { key: "medical", tpl_ar: "أحتاج إلى مساعدة طبية: ", tpl_en: "I need medical assistance: " },
  { key: "leave", tpl_ar: "أود تقديم طلب إجازة: ", tpl_en: "I'd like to request leave: " },
] as const;

export function ComposeBarMobile({
  onSend,
  onHoldStart,
  onHoldEnd,
}: {
  onSend: (text: string, lang: DetectedLang) => void;
  onHoldStart: () => void;
  onHoldEnd: () => void;
}) {
  const { t, locale } = useI18n();
  const [text, setText] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  const lang = detect(text);

  function grow() {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
  }

  function submit() {
    const v = text.trim();
    if (!v) return;
    onSend(v, lang ?? "ar");
    setText("");
    requestAnimationFrame(() => {
      if (ref.current) ref.current.style.height = "auto";
    });
  }

  function insert(tpl: string) {
    setText((p) => (p ? `${p} ${tpl}` : tpl));
    requestAnimationFrame(grow);
    ref.current?.focus();
  }

  const iconBtn = "grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground";

  return (
    <div className="shrink-0 border-t border-border bg-card">
      {/* Quick actions */}
      <div className="flex gap-2 overflow-x-auto px-3 pt-2.5 pb-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {QUICK.map((q) => (
          <button
            key={q.key}
            onClick={() => insert(locale === "ar" ? q.tpl_ar : q.tpl_en)}
            className="shrink-0 whitespace-nowrap rounded-full border border-border bg-secondary/50 px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/5"
          >
            {t(`worker_app.messages.quick.${q.key}`)}
          </button>
        ))}
      </div>

      <div className="flex items-end gap-1.5 px-2.5 pb-2 pt-1">
        {/* Mic — hold to record */}
        <button
          type="button"
          aria-label="Voice"
          onMouseDown={onHoldStart}
          onMouseUp={onHoldEnd}
          onMouseLeave={onHoldEnd}
          onTouchStart={onHoldStart}
          onTouchEnd={onHoldEnd}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition-colors hover:bg-primary/15 active:scale-95"
        >
          <Mic className="size-5" />
        </button>

        {/* Input + language pill */}
        <div className="relative flex-1">
          <textarea
            ref={ref}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onInput={grow}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder={t("worker_app.messages.compose_placeholder")}
            dir="auto"
            className="max-h-[96px] min-h-[40px] w-full resize-none rounded-2xl border border-input bg-secondary/40 py-2.5 ps-3 pe-12 text-sm leading-snug outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:bg-card"
          />
          {lang && (
            <span className="pointer-events-none absolute end-2 top-2 rounded-full bg-primary/12 px-1.5 py-0.5 text-[10px] font-bold text-primary">
              {LANG_PILL[lang]}
            </span>
          )}
        </div>

        {!text.trim() ? (
          <>
            <button type="button" aria-label="Emoji" className={iconBtn}>
              <Smile className="size-5" />
            </button>
            <button type="button" aria-label="Camera" className={iconBtn}>
              <Camera className="size-5" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={submit}
            aria-label="Send"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm transition-all hover:bg-primary-dark active:scale-95"
          >
            <Send className="size-[18px] rtl:-scale-x-100" />
          </button>
        )}
      </div>

      {/* Auto-translate hint when a non-Arabic language is detected */}
      {lang && lang !== "ar" && (
        <div className="px-4 pb-2 text-[11px] text-primary">{t("worker_app.messages.auto_translate_hint")}</div>
      )}
    </div>
  );
}
