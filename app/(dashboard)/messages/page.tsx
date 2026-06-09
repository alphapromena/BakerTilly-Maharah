"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { useApp } from "@/lib/state/app-store";
import {
  CONVERSATIONS,
  DEFAULT_CONVERSATION_ID,
  INCOMING_DEMO_MESSAGE,
} from "@/lib/mock-data";
import type { ChatMessage, Conversation } from "@/lib/types";
import { ConversationList } from "./_components/conversation-list";
import { MessageThread } from "./_components/message-thread";
import { WorkerContextPanel } from "./_components/worker-context-panel";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export default function MessagesPage() {
  const { t } = useI18n();
  const { now, messageSignal, workerOutbox } = useApp();

  const [convos, setConvos] = useState<Conversation[]>(CONVERSATIONS);
  const [threads, setThreads] = useState<Record<string, ChatMessage[]>>(() =>
    Object.fromEntries(CONVERSATIONS.map((c) => [c.id, c.messages])),
  );
  const [selectedId, setSelectedId] = useState(DEFAULT_CONVERSATION_ID);
  const [autoTranslate, setAutoTranslate] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CONVERSATIONS.map((c) => [c.id, true])),
  );
  const [typingConvo, setTypingConvo] = useState<string | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);

  const selected = useMemo(
    () => convos.find((c) => c.id === selectedId),
    [convos, selectedId],
  );

  function selectConversation(id: string) {
    setSelectedId(id);
    setPanelOpen(true);
    // mark that conversation's unread pill as read
    setConvos((p) => p.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  }

  function handleSend(text: string) {
    const msg: ChatMessage = {
      id: `sent-${selectedId}-${threads[selectedId]?.length ?? 0}-${text.length}`,
      sender: "me",
      kind: "text",
      text_ar: text,
      text_en: text,
      time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
      read: "delivered",
    };
    setThreads((p) => ({ ...p, [selectedId]: [...(p[selectedId] ?? []), msg] }));
  }

  // ── Demo panel signals ────────────────────────────────────────────────────
  // Reacts to one-shot signals from the floating Demo panel. The work is
  // deferred to a microtask so it runs as a subscription callback rather than
  // a synchronous effect body.
  const lastNonce = useRef(0);
  useEffect(() => {
    if (!messageSignal || messageSignal.nonce === lastNonce.current) return;
    lastNonce.current = messageSignal.nonce;
    const { action, convoId, nonce } = messageSignal;

    queueMicrotask(() => {
      setSelectedId(convoId);

      if (action === "translate") {
        setPanelOpen(true);
        setAutoTranslate((p) => ({ ...p, [convoId]: true }));
        const thread = threads[convoId] ?? [];
        const target = [...thread].reverse().find((m) => m.original);
        if (target) {
          setHighlightId(target.id);
          window.setTimeout(() => setHighlightId(null), 2300);
        }
      } else if (action === "incoming") {
        setTypingConvo(convoId);
        window.setTimeout(() => {
        const incoming: ChatMessage = {
          ...INCOMING_DEMO_MESSAGE,
          id: `${INCOMING_DEMO_MESSAGE.id}-${nonce}`,
          time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
        };
        setThreads((p) => ({ ...p, [convoId]: [...(p[convoId] ?? []), incoming] }));
        setConvos((p) =>
          p.map((c) =>
            c.id === convoId
              ? {
                  ...c,
                  unread: c.id === convoId && c.id === selectedId ? 0 : c.unread + 1,
                  preview_ar: INCOMING_DEMO_MESSAGE.text_ar ?? c.preview_ar,
                  preview_en: INCOMING_DEMO_MESSAGE.text_en ?? c.preview_en,
                  timestamp: now.toISOString(),
                }
              : c,
          ),
        );
        setTypingConvo(null);
      }, 1600);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messageSignal]);

  // ── Messages arriving from the worker-app preview ─────────────────────────
  // Ahmad sends from /apps/worker → store.workerOutbox → they land here as
  // received messages on the manager's side (the cross-side demo moment).
  const seenWorker = useRef(0);
  useEffect(() => {
    if (workerOutbox.length <= seenWorker.current) return;
    const fresh = workerOutbox.slice(seenWorker.current);
    seenWorker.current = workerOutbox.length;
    queueMicrotask(() => {
      setTypingConvo("c-ahmad");
      window.setTimeout(() => {
        setThreads((p) => ({ ...p, "c-ahmad": [...(p["c-ahmad"] ?? []), ...fresh] }));
        const last = fresh[fresh.length - 1];
        setConvos((p) =>
          p.map((c) =>
            c.id === "c-ahmad"
              ? {
                  ...c,
                  unread: selectedId === "c-ahmad" ? 0 : c.unread + fresh.length,
                  preview_ar: last.text_ar ?? c.preview_ar,
                  preview_en: last.text_en ?? c.preview_en,
                  timestamp: now.toISOString(),
                }
              : c,
          ),
        );
        setTypingConvo(null);
      }, 1200);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workerOutbox]);

  return (
    <div className="flex h-[calc(100dvh-7rem)] min-h-[520px] overflow-hidden rounded-xl border border-border bg-card shadow-soft">
      <ConversationList
        conversations={convos}
        selectedId={selectedId}
        onSelect={selectConversation}
      />

      {selected ? (
        <>
          <MessageThread
            conversation={selected}
            messages={threads[selected.id] ?? []}
            autoTranslate={autoTranslate[selected.id] ?? true}
            onToggleTranslate={() =>
              setAutoTranslate((p) => ({ ...p, [selected.id]: !(p[selected.id] ?? true) }))
            }
            typing={typingConvo === selected.id}
            highlightId={highlightId}
            onSend={handleSend}
            showPanelToggle={!!selected.worker && !panelOpen}
            onOpenPanel={() => setPanelOpen(true)}
          />
          {selected.worker && panelOpen && (
            <div className="hidden xl:flex">
              <WorkerContextPanel worker={selected.worker} onClose={() => setPanelOpen(false)} />
            </div>
          )}
        </>
      ) : (
        <div className="grid flex-1 place-items-center">
          <div className="text-center">
            <MessageCircle className="mx-auto size-16 text-muted-foreground/30" strokeWidth={1.25} />
            <p className="mt-3 text-sm text-muted-foreground">{t("messages.empty_state")}</p>
          </div>
        </div>
      )}
    </div>
  );
}
