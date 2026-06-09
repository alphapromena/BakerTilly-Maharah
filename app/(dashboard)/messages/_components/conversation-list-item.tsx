"use client";

import { Users, Megaphone, Pin } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useI18n } from "@/lib/i18n/provider";
import { useApp } from "@/lib/state/app-store";
import { cn, timeAgo } from "@/lib/utils";
import type { Conversation } from "@/lib/types";

function ConvoAvatar({ conversation }: { conversation: Conversation }) {
  const { tf } = useI18n();
  if (conversation.kind === "group") {
    return (
      <span
        className="grid size-8 shrink-0 place-items-center rounded-full text-white"
        style={{ background: `hsl(${conversation.hue} 45% 45%)` }}
      >
        <Users className="size-4" />
      </span>
    );
  }
  if (conversation.kind === "broadcast") {
    return (
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-danger text-white">
        <Megaphone className="size-4" />
      </span>
    );
  }
  return (
    <span className="relative shrink-0">
      <Avatar name={tf(conversation, "name")} hue={conversation.hue} size={32} />
      {conversation.online && (
        <span className="absolute -end-0 -bottom-0 size-2.5 rounded-full border-2 border-card bg-success" />
      )}
    </span>
  );
}

export function ConversationListItem({
  conversation,
  active,
  onSelect,
}: {
  conversation: Conversation;
  active: boolean;
  onSelect: () => void;
}) {
  const { tf, locale } = useI18n();
  const { now } = useApp();

  return (
    <button
      onClick={onSelect}
      className={cn(
        "relative flex w-full items-start gap-2.5 px-3 py-2.5 text-start transition-colors",
        active ? "bg-primary/[0.07]" : "hover:bg-secondary/60",
      )}
    >
      {active && (
        <span className="absolute inset-y-2 start-0 w-[3px] rounded-full bg-primary" />
      )}
      <ConvoAvatar conversation={conversation} />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {conversation.pinned && <Pin className="size-3 shrink-0 text-muted-foreground" />}
          <span className="truncate text-[14px] font-medium text-foreground">
            {tf(conversation, "name")}
          </span>
          <span className="ms-auto shrink-0 text-[10px] tabular text-muted-foreground">
            {timeAgo(conversation.timestamp, now, locale)}
          </span>
        </div>
        <div className="mt-0.5 flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-[12px] text-muted-foreground">
            {tf(conversation, "preview")}
          </span>
          {conversation.unread > 0 && (
            <span className="grid h-4 min-w-4 shrink-0 place-items-center rounded-full bg-brand-turquoise px-1 text-[10px] font-bold leading-none text-white tabular">
              {conversation.unread}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
