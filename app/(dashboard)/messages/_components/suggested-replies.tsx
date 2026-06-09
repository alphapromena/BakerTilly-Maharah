"use client";

import { Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";

// Contextual AI replies for a worker asking about meals (see task brief).
const SUGGESTIONS = [
  { ar: "سيتم التواصل مع المطبخ", en: "We'll contact the kitchen" },
  { ar: "تم تسجيل ملاحظتك، شكراً", en: "Your note is logged, thank you" },
  { ar: "يرجى مراجعة المشرف المباشر", en: "Please check with your direct supervisor" },
];

export function SuggestedReplies({ onPick }: { onPick: (text: string) => void }) {
  const { t, locale } = useI18n();
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2">
      <span className="flex shrink-0 items-center gap-1 text-[11px] font-medium text-muted-foreground">
        <Sparkles className="size-3 text-brand-gold" />
        {t("messages.suggested_replies")}
      </span>
      {SUGGESTIONS.map((s, i) => {
        const text = locale === "ar" ? s.ar : s.en;
        return (
          <button
            key={i}
            onClick={() => onPick(text)}
            className="shrink-0 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/5"
          >
            {text}
          </button>
        );
      })}
    </div>
  );
}
