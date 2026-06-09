"use client";

import { CheckCheck, Globe, Play, CalendarDays } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";
import type { ChatMessage, Conversation } from "@/lib/types";

export function MessageBubble({
  message,
  conversation,
  autoTranslate,
  showName,
  showAvatar,
  highlight,
}: {
  message: ChatMessage;
  conversation: Conversation;
  autoTranslate: boolean;
  showName: boolean;
  showAvatar: boolean;
  highlight?: boolean;
}) {
  const { t, tf, locale } = useI18n();

  // System message — centered, gray, italic
  if (message.kind === "system") {
    return (
      <div className="my-2 flex animate-msg-in justify-center">
        <span className="rounded-full bg-secondary px-3 py-1 text-center text-[11px] italic text-muted-foreground">
          {tf(message, "text")}
        </span>
      </div>
    );
  }

  const sent = message.sender === "me";
  const senderName = tf(message, "senderName");
  const translated = autoTranslate && !!message.original;
  const langName = message.original ? t(`messages.langs.${message.original.lang}`) : "";

  return (
    <div
      className={cn(
        "flex w-full animate-msg-in gap-2",
        sent ? "justify-end" : "justify-start",
      )}
    >
      {/* avatar gutter for received messages (groups) */}
      {!sent && (
        <div className="w-7 shrink-0 self-end">
          {showAvatar && (
            <Avatar
              name={senderName || (locale === "ar" ? conversation.name_ar : conversation.name_en)}
              hue={conversation.hue}
              size={28}
            />
          )}
        </div>
      )}

      <div className={cn("flex max-w-[480px] flex-col", sent ? "items-end" : "items-start")}>
        {showName && senderName && (
          <span className="mb-0.5 px-1 text-[11px] font-medium text-muted-foreground">
            {senderName}
          </span>
        )}

        {message.kind === "action" && message.action ? (
          <ActionCardView message={message} />
        ) : (
          <div
            className={cn(
              "rounded-[12px] px-3 py-2 text-[13.5px] leading-snug shadow-sm",
              sent
                ? "rounded-ee-[4px] bg-primary text-primary-foreground"
                : "rounded-es-[4px] bg-secondary text-foreground",
              highlight && "animate-translate-glow",
            )}
          >
            {message.kind === "image" && <ImageAttachment />}

            {message.kind === "voice" && message.voice ? (
              <VoiceNoteView bars={message.voice.bars} duration={message.voice.duration} sent={sent} />
            ) : (
              tf(message, "text") && <p className="whitespace-pre-wrap">{tf(message, "text")}</p>
            )}

            {/* translated original beneath */}
            {translated && message.original && (
              <p
                className={cn(
                  "mt-1.5 border-t pt-1.5 text-[11px] italic",
                  sent ? "border-white/20 text-white/70" : "border-border text-muted-foreground",
                )}
                dir="auto"
              >
                {message.original.text}
              </p>
            )}

            {/* meta row: globe + time + read receipt */}
            <div
              className={cn(
                "mt-1 flex items-center gap-1",
                sent ? "justify-end" : "justify-start",
              )}
            >
              {translated && (
                <span
                  title={`${t("messages.translated_from")} ${langName}`}
                  className={cn(
                    "inline-flex items-center",
                    sent ? "text-white/60" : "text-primary",
                  )}
                >
                  <Globe className="size-3" />
                </span>
              )}
              <span className={cn("text-[10px] tabular", sent ? "text-white/65" : "text-muted-foreground/80")}>
                {message.time}
              </span>
              {sent && message.read && (
                <CheckCheck
                  className={cn(
                    "size-3.5",
                    message.read === "read" ? "text-brand-turquoise" : "text-white/55",
                  )}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ImageAttachment() {
  return (
    <div
      className="mb-1.5 grid h-40 w-60 max-w-full place-items-center overflow-hidden rounded-lg"
      style={{
        background:
          "linear-gradient(135deg, color-mix(in srgb, var(--primary) 22%, white), color-mix(in srgb, var(--brand-turquoise) 30%, white))",
      }}
    >
      <span className="rounded-md bg-white/70 px-2 py-0.5 text-[10px] font-medium text-primary-dark backdrop-blur-sm">
        IMG_2847.jpg
      </span>
    </div>
  );
}

function VoiceNoteView({
  bars,
  duration,
  sent,
}: {
  bars: number[];
  duration: string;
  sent: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 py-0.5">
      <span
        className={cn(
          "grid size-7 shrink-0 place-items-center rounded-full",
          sent ? "bg-white/20 text-white" : "bg-primary text-white",
        )}
      >
        <Play className="size-3.5" />
      </span>
      <svg width={132} height={24} viewBox="0 0 132 24" className="shrink-0">
        {bars.map((b, i) => (
          <rect
            key={i}
            x={i * 4.4}
            y={12 - (b * 18) / 2}
            width={2.2}
            height={Math.max(2, b * 18)}
            rx={1.1}
            fill={sent ? "rgba(255,255,255,0.7)" : "var(--primary)"}
          />
        ))}
      </svg>
      <span className={cn("text-[11px] tabular", sent ? "text-white/80" : "text-muted-foreground")}>
        {duration}
      </span>
    </div>
  );
}

function ActionCardView({ message }: { message: ChatMessage }) {
  const { t, tf } = useI18n();
  const action = message.action!;
  return (
    <div className="w-[260px] max-w-full rounded-xl border border-border bg-card p-3 text-foreground shadow-sm">
      <div className="flex items-center gap-2">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <CalendarDays className="size-4" />
        </span>
        <div className="min-w-0">
          <div className="text-[13px] font-semibold">{tf(action, "title")}</div>
          <div className="truncate text-[11px] text-muted-foreground">{tf(action, "detail")}</div>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <button className="flex-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-dark">
          {t("messages.approve")}
        </button>
        <button className="flex-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary">
          {t("messages.decline")}
        </button>
      </div>
      <div className="mt-2 text-end text-[10px] tabular text-muted-foreground/70">{message.time}</div>
    </div>
  );
}
