"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/lib/state/app-store";
import { getConversation } from "@/lib/mock-data";
import type { ChatMessage } from "@/lib/types";
import { ConversationListMobile } from "./_components/conversation-list-mobile";
import { ThreadViewMobile } from "./_components/thread-view-mobile";
import { VoiceRecorderOverlay } from "./_components/voice-recorder-overlay";
import type { DetectedLang } from "./_components/compose-bar-mobile";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function MessagesScreen({
  view,
  onOpenThread,
  onBack,
  onExit,
}: {
  view: "list" | "thread";
  onOpenThread: () => void;
  onBack: () => void;
  onExit: () => void;
}) {
  const { now, workerOutbox, postFromWorker, managerTypingNonce } = useApp();
  const [recording, setRecording] = useState(false);
  const [managerTyping, setManagerTyping] = useState(false);

  // Ahmad's thread = the shared admin thread + anything sent from this preview.
  const baseThread = useMemo(() => getConversation("c-ahmad")?.messages ?? [], []);
  const messages = useMemo<ChatMessage[]>(
    () => [...baseThread, ...workerOutbox],
    [baseThread, workerOutbox],
  );

  // Presenter-triggered "manager typing…" pulse from the floating Demo panel.
  const seenTyping = useRef(0);
  useEffect(() => {
    if (managerTypingNonce === seenTyping.current) return;
    seenTyping.current = managerTypingNonce;
    setManagerTyping(true);
    const id = window.setTimeout(() => setManagerTyping(false), 3200);
    return () => window.clearTimeout(id);
  }, [managerTypingNonce]);

  function handleSend(text: string, lang: DetectedLang) {
    const msg: ChatMessage = {
      id: `worker-${now.getTime()}-${workerOutbox.length}`,
      sender: "them", // canonical: Ahmad is "them"; rendered as "me" in the worker app
      kind: "text",
      text_ar: text,
      text_en: text,
      time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
      read: "delivered",
      ...(lang === "ur" ? { original: { lang: "ur" as const, text } } : {}),
    };
    postFromWorker(msg);
  }

  return (
    <div className="relative h-full">
      {view === "thread" ? (
        <ThreadViewMobile
          messages={messages}
          managerTyping={managerTyping}
          onBack={onBack}
          onSend={handleSend}
          onHoldStart={() => setRecording(true)}
          onHoldEnd={() => setRecording(false)}
        />
      ) : (
        <ConversationListMobile
          onOpen={(c) => {
            if (c.mirrorsAdmin) onOpenThread();
          }}
          onExit={onExit}
        />
      )}

      {recording && <VoiceRecorderOverlay />}
    </div>
  );
}
