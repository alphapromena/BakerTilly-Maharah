"use client";

import { ChevronLeft, SquarePen, Search, Building2, Plus, Megaphone, Users, Pin } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { WORKER_CONVERSATIONS, type WorkerConvo, type WorkerAvatar } from "@/lib/mock-data";
import { PhoneStatusBar } from "@/components/phone-frame";

const AVATARS: Record<WorkerAvatar, { icon: React.ElementType; bg: string }> = {
  facility: { icon: Building2, bg: "var(--color-primary)" },
  medical: { icon: Plus, bg: "var(--color-danger)" },
  broadcast: { icon: Megaphone, bg: "var(--color-brand-gold)" },
  roommates: { icon: Users, bg: "#64748b" },
};

function RowAvatar({ convo }: { convo: WorkerConvo }) {
  const { icon: Icon, bg } = AVATARS[convo.avatar];
  return (
    <span className="relative shrink-0">
      <span className="grid size-10 place-items-center rounded-full text-white" style={{ background: bg }}>
        <Icon className="size-5" />
      </span>
      {convo.online && (
        <span className="absolute -end-0 -bottom-0 size-3 rounded-full border-2 border-card bg-success" />
      )}
    </span>
  );
}

export function ConversationListMobile({
  onOpen,
  onExit,
}: {
  onOpen: (convo: WorkerConvo) => void;
  onExit: () => void;
}) {
  const { t, locale } = useI18n();

  return (
    <div className="animate-push-in flex h-full flex-col bg-card">
      {/* App bar */}
      <div className="shrink-0 bg-card">
        <PhoneStatusBar />
        <div className="flex items-center gap-2 px-3 pb-3">
          <button onClick={onExit} aria-label="Back" className="grid size-9 place-items-center rounded-full text-foreground transition-colors hover:bg-secondary">
            <ChevronLeft className="size-5 rtl:-scale-x-100" />
          </button>
          <h1 className="text-[16px] font-semibold">{t("worker_app.messages.title")}</h1>
          <button aria-label="Compose" className="ms-auto grid size-9 place-items-center rounded-full text-primary transition-colors hover:bg-secondary">
            <SquarePen className="size-5" />
          </button>
        </div>
        {/* Search */}
        <div className="px-3 pb-3">
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              placeholder={t("worker_app.messages.search_placeholder")}
              className="h-9 w-full rounded-xl bg-secondary/70 ps-9 pe-3 text-sm outline-none placeholder:text-muted-foreground/70 focus:bg-secondary"
            />
          </div>
        </div>
      </div>

      {/* Pull-to-refresh hint (visual only) */}
      <div className="flex items-center justify-center py-1 text-[10px] text-muted-foreground/60">
        <span className="size-1 rounded-full bg-current" />
        <span className="mx-1.5">{locale === "ar" ? "اسحب للتحديث" : "Pull to refresh"}</span>
        <span className="size-1 rounded-full bg-current" />
      </div>

      {/* Conversation rows */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {WORKER_CONVERSATIONS.map((c) => (
          <button
            key={c.id}
            onClick={() => onOpen(c)}
            className="flex w-full items-center gap-3 px-3 py-3 text-start transition-colors hover:bg-secondary/50 active:bg-secondary"
          >
            <RowAvatar convo={c} />
            <div className="min-w-0 flex-1 border-b border-border/60 pb-3">
              <div className="flex items-center gap-1.5">
                {c.pinned && <Pin className="size-3 shrink-0 text-muted-foreground" />}
                <span className="truncate text-[14px] font-semibold text-foreground">
                  {locale === "ar" ? c.name_ar : c.name_en}
                </span>
                <span className="ms-auto shrink-0 text-[10px] tabular text-muted-foreground">
                  {locale === "ar" ? c.timeLabel_ar : c.timeLabel_en}
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate text-[12px] text-muted-foreground">
                  {locale === "ar" ? c.preview_ar : c.preview_en}
                </span>
                {c.unread > 0 && (
                  <span className="grid h-4 min-w-4 shrink-0 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-white tabular">
                    {c.unread}
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
