"use client";

import { useRef, useState } from "react";
import { Paperclip, Mic, Smile, Send } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { SuggestedReplies } from "./suggested-replies";

export function ComposeBar({ onSend }: { onSend: (text: string) => void }) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  // auto-grow up to ~5 lines (120px), then scroll
  function grow() {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }

  function reset() {
    if (ref.current) ref.current.style.height = "auto";
  }

  function submit() {
    const v = text.trim();
    if (!v) return;
    onSend(v);
    setText("");
    requestAnimationFrame(reset);
  }

  const iconBtn =
    "grid size-8 place-items-center rounded-lg transition-colors hover:bg-secondary hover:text-foreground";

  return (
    <div className="shrink-0 border-t border-border bg-card px-3 pt-2.5">
      <SuggestedReplies
        onPick={(s) => {
          setText((p) => (p ? `${p} ${s}` : s));
          requestAnimationFrame(grow);
          ref.current?.focus();
        }}
      />
      <div className="flex items-end gap-2 pb-3">
        <div className="flex items-center gap-0.5 pb-1 text-muted-foreground">
          <button type="button" className={iconBtn} aria-label="Attach">
            <Paperclip className="size-[18px]" />
          </button>
          <button type="button" className={iconBtn} aria-label="Voice">
            <Mic className="size-[18px]" />
          </button>
          <button type="button" className={iconBtn} aria-label="Emoji">
            <Smile className="size-[18px]" />
          </button>
        </div>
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
          placeholder={t("messages.compose_placeholder")}
          className="max-h-[120px] min-h-[40px] flex-1 resize-none rounded-xl border border-input bg-secondary/40 px-3 py-2.5 text-sm leading-snug outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:bg-card"
        />
        <button
          type="button"
          onClick={submit}
          disabled={!text.trim()}
          aria-label="Send"
          className="mb-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm transition-all hover:bg-primary-dark active:scale-95 disabled:opacity-40"
        >
          <Send className="size-[18px] rtl:-scale-x-100" />
        </button>
      </div>
    </div>
  );
}
