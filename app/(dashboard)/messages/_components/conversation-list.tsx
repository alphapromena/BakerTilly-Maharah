"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ChipBar } from "@/components/ui/tabs";
import { useI18n } from "@/lib/i18n/provider";
import type { ChatFilter, Conversation } from "@/lib/types";
import { ConversationListItem } from "./conversation-list-item";

export function ConversationList({
  conversations,
  selectedId,
  onSelect,
}: {
  conversations: Conversation[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const { t, tf } = useI18n();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ChatFilter>("all");

  const chips = [
    { key: "all", label: t("messages.filters.all") },
    { key: "workers", label: t("messages.filters.workers") },
    { key: "teams", label: t("messages.filters.teams") },
    { key: "broadcasts", label: t("messages.filters.broadcasts") },
    { key: "pinned", label: t("messages.filters.pinned") },
  ];

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return conversations
      .filter((c) => {
        if (filter === "pinned") return c.pinned;
        if (filter !== "all") return c.category === filter;
        return true;
      })
      .filter((c) => {
        if (!q) return true;
        return (
          c.name_ar.toLowerCase().includes(q) ||
          c.name_en.toLowerCase().includes(q) ||
          c.preview_ar.toLowerCase().includes(q) ||
          c.preview_en.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
        return b.timestamp.localeCompare(a.timestamp);
      });
  }, [conversations, query, filter]);

  return (
    <div className="flex w-[340px] shrink-0 flex-col border-e border-border bg-card">
      <div className="shrink-0 space-y-3 border-b border-border px-3 py-3">
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("messages.search")}
            className="h-9 w-full rounded-lg border border-input bg-secondary/50 ps-9 pe-3 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:bg-card"
          />
        </div>
        <ChipBar
          chips={chips}
          value={filter}
          onChange={(k) => setFilter(k as ChatFilter)}
        />
      </div>

      <div className="min-h-0 flex-1 divide-y divide-border/60 overflow-y-auto">
        {visible.map((c) => (
          <ConversationListItem
            key={c.id}
            conversation={c}
            active={c.id === selectedId}
            onSelect={() => onSelect(c.id)}
          />
        ))}
        {visible.length === 0 && (
          <p className="px-4 py-8 text-center text-xs text-muted-foreground">
            {tf({ x_ar: "لا توجد محادثات", x_en: "No conversations" }, "x")}
          </p>
        )}
      </div>
    </div>
  );
}
