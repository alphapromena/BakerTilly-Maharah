"use client";

import { useEffect, useRef } from "react";
import {
  Users,
  Megaphone,
  Search,
  MoreVertical,
  Languages,
  PanelRightOpen,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";
import type { ChatMessage, Conversation } from "@/lib/types";
import { MessageBubble } from "./message-bubble";
import { ComposeBar } from "./compose-bar";

function HeaderAvatar({ conversation }: { conversation: Conversation }) {
  const { tf } = useI18n();
  if (conversation.kind === "group") {
    return (
      <span
        className="grid size-9 shrink-0 place-items-center rounded-full text-white"
        style={{ background: `hsl(${conversation.hue} 45% 45%)` }}
      >
        <Users className="size-[18px]" />
      </span>
    );
  }
  if (conversation.kind === "broadcast") {
    return (
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-danger text-white">
        <Megaphone className="size-[18px]" />
      </span>
    );
  }
  return (
    <span className="relative shrink-0">
      <Avatar name={tf(conversation, "name")} hue={conversation.hue} size={36} />
      {conversation.online && (
        <span className="absolute -end-0 -bottom-0 size-2.5 rounded-full border-2 border-card bg-success" />
      )}
    </span>
  );
}

function TranslateToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  const { t } = useI18n();
  return (
    <button
      onClick={onToggle}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
        on
          ? "border-primary/30 bg-primary/10 text-primary"
          : "border-border bg-card text-muted-foreground hover:bg-secondary",
      )}
      title={t("messages.auto_translate")}
    >
      <Languages className="size-3.5" />
      <span className="hidden sm:inline">{t("messages.auto_translate")}</span>
      <span
        className={cn(
          "relative h-3.5 w-6 rounded-full transition-colors",
          on ? "bg-primary" : "bg-border-strong",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-2.5 rounded-full bg-white transition-all",
            on ? "start-3" : "start-0.5",
          )}
        />
      </span>
    </button>
  );
}

function TypingIndicator({ conversation }: { conversation: Conversation }) {
  const { tf } = useI18n();
  return (
    <div className="flex animate-msg-in items-end gap-2">
      <div className="w-7 shrink-0 self-end">
        <Avatar name={tf(conversation, "name")} hue={conversation.hue} size={28} />
      </div>
      <div className="flex items-center gap-1 rounded-[12px] rounded-es-[4px] bg-secondary px-3 py-3 shadow-sm">
        <span className="typing-dot" style={{ animationDelay: "0ms" }} />
        <span className="typing-dot" style={{ animationDelay: "150ms" }} />
        <span className="typing-dot" style={{ animationDelay: "300ms" }} />
      </div>
    </div>
  );
}

function isGroupStart(messages: ChatMessage[], i: number): boolean {
  if (i === 0) return true;
  const cur = messages[i];
  const prev = messages[i - 1];
  if (cur.divider_ar || cur.divider_en) return true;
  if (cur.kind === "system" || prev.kind === "system") return true;
  return cur.sender !== prev.sender;
}

export function MessageThread({
  conversation,
  messages,
  autoTranslate,
  onToggleTranslate,
  typing,
  highlightId,
  onSend,
  showPanelToggle,
  onOpenPanel,
}: {
  conversation: Conversation;
  messages: ChatMessage[];
  autoTranslate: boolean;
  onToggleTranslate: () => void;
  typing: boolean;
  highlightId: string | null;
  onSend: (text: string) => void;
  showPanelToggle: boolean;
  onOpenPanel: () => void;
}) {
  const { t, tf, locale } = useI18n();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typing, conversation.id]);

  const subtitle =
    conversation.kind === "broadcast"
      ? `${(conversation.recipients ?? 0).toLocaleString("en-US")} ${t("messages.recipients")}`
      : conversation.kind === "group"
        ? `${conversation.members ?? 0} ${t("messages.members")}`
        : tf(conversation, "subtitle");

  const iconBtn =
    "grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground";

  return (
    <div className="flex min-w-0 flex-1 flex-col bg-muted/30">
      {/* Header */}
      <div className="flex h-[60px] shrink-0 items-center gap-3 border-b border-border bg-card px-4">
        <HeaderAvatar conversation={conversation} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold text-foreground">
              {tf(conversation, "name")}
            </span>
          </div>
          <div className="truncate text-[11px] text-muted-foreground">
            {conversation.online && conversation.kind === "direct" ? (
              <span className="text-success">{t("messages.online")}</span>
            ) : (
              subtitle
            )}
          </div>
        </div>

        <div className="ms-auto flex items-center gap-1.5">
          {conversation.worker && (
            <button
              onClick={onOpenPanel}
              className="hidden text-[11px] font-medium text-primary transition-colors hover:underline sm:inline"
            >
              {t("messages.view_profile_short")}
            </button>
          )}
          <TranslateToggle on={autoTranslate} onToggle={onToggleTranslate} />
          <button className={iconBtn} aria-label="Search">
            <Search className="size-[18px]" />
          </button>
          {showPanelToggle && (
            <button onClick={onOpenPanel} className={cn(iconBtn, "hidden xl:grid")} aria-label="Context">
              <PanelRightOpen className="size-[18px] rtl:-scale-x-100" />
            </button>
          )}
          <button className={iconBtn} aria-label="More">
            <MoreVertical className="size-[18px]" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-4 py-4">
        {messages.map((m, i) => {
          const first = isGroupStart(messages, i);
          const divider = locale === "ar" ? m.divider_ar : m.divider_en;
          return (
            <div key={m.id}>
              {divider && (
                <div className="my-3 flex items-center justify-center">
                  <span className="rounded-full bg-secondary px-3 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {divider}
                  </span>
                </div>
              )}
              <MessageBubble
                message={m}
                conversation={conversation}
                autoTranslate={autoTranslate}
                showName={first && m.sender === "them" && conversation.kind !== "direct"}
                showAvatar={first && m.sender === "them"}
                highlight={m.id === highlightId}
              />
            </div>
          );
        })}
        {typing && <TypingIndicator conversation={conversation} />}
        <div ref={endRef} />
      </div>

      <ComposeBar onSend={onSend} />
    </div>
  );
}
