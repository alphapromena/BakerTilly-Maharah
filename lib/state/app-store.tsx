"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { DEMO_NOW } from "@/lib/mock-data/base";
import type { Alert, ActivityEvent, ChatMessage } from "@/lib/types";

export type ToastTone = "success" | "warning" | "danger" | "info";
export interface Toast {
  id: string;
  message: string;
  tone: ToastTone;
}

interface AppStore {
  demoMode: boolean;
  setDemoMode: (v: boolean) => void;

  /** advancing demo clock (starts at DEMO_NOW, ticks forward) */
  now: Date;

  toasts: Toast[];
  pushToast: (message: string, tone?: ToastTone) => void;
  dismissToast: (id: string) => void;

  /** alerts injected live via demo controls (newest first) */
  extraAlerts: Alert[];
  addAlert: (a: Alert) => void;
  /** activity events injected live (newest first) */
  extraActivity: ActivityEvent[];
  addActivity: (e: ActivityEvent) => void;

  /** ids of alerts marked resolved during the session */
  resolvedIds: string[];
  resolveAlert: (id: string) => void;

  /** live-incrementing deltas applied on top of static mock totals */
  mealsDelta: number;
  workersDelta: number;
  bumpMeals: (n: number) => void;
  bumpWorkers: (n: number) => void;

  /** unread messages count shown on the sidebar "Messages" item */
  messageUnread: number;
  bumpMessageUnread: (n: number) => void;
  /** one-shot signal from the demo panel to the /messages page */
  messageSignal: { nonce: number; action: "incoming" | "translate"; convoId: string } | null;
  signalMessages: (action: "incoming" | "translate", convoId: string) => void;

  /** messages Ahmad sends from the worker-app preview — shared with the admin /messages thread */
  workerOutbox: ChatMessage[];
  postFromWorker: (msg: ChatMessage) => void;
  /** one-shot nonce: presenter triggers a manager "typing…" pulse in the worker thread */
  managerTypingNonce: number;
  pingManagerTyping: () => void;

  /** one-shot signal from the demo panel to the /tracking page */
  trackingSignal: { nonce: number; action: "sos" | "gathering" | "heatmap" } | null;
  signalTracking: (action: "sos" | "gathering" | "heatmap") => void;
}

const Ctx = createContext<AppStore | null>(null);

let counter = 0;
const uid = (p: string) => `${p}-${DEMO_NOW.getTime()}-${counter++}`;

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [demoMode, setDemoMode] = useState(false);
  const [now, setNow] = useState<Date>(DEMO_NOW);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [extraAlerts, setExtraAlerts] = useState<Alert[]>([]);
  const [extraActivity, setExtraActivity] = useState<ActivityEvent[]>([]);
  const [resolvedIds, setResolvedIds] = useState<string[]>([]);
  const [mealsDelta, setMealsDelta] = useState(0);
  const [workersDelta, setWorkersDelta] = useState(0);
  const [messageUnread, setMessageUnread] = useState(4);
  const [messageSignal, setMessageSignal] = useState<AppStore["messageSignal"]>(null);
  const [workerOutbox, setWorkerOutbox] = useState<ChatMessage[]>([]);
  const [managerTypingNonce, setManagerTypingNonce] = useState(0);
  const [trackingSignal, setTrackingSignal] = useState<AppStore["trackingSignal"]>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, tone: ToastTone = "info") => {
      const id = uid("toast");
      setToasts((t) => [...t, { id, message, tone }]);
      window.setTimeout(() => dismissToast(id), 4200);
    },
    [dismissToast],
  );

  const addAlert = useCallback((a: Alert) => setExtraAlerts((p) => [a, ...p]), []);
  const addActivity = useCallback(
    (e: ActivityEvent) => setExtraActivity((p) => [e, ...p].slice(0, 60)),
    [],
  );
  const resolveAlert = useCallback(
    (id: string) => setResolvedIds((p) => (p.includes(id) ? p : [...p, id])),
    [],
  );
  const bumpMeals = useCallback((n: number) => setMealsDelta((d) => d + n), []);
  const bumpWorkers = useCallback((n: number) => setWorkersDelta((d) => d + n), []);
  const bumpMessageUnread = useCallback(
    (n: number) => setMessageUnread((d) => Math.max(0, d + n)),
    [],
  );
  const nonce = useRef(0);
  const signalMessages = useCallback(
    (action: "incoming" | "translate", convoId: string) => {
      nonce.current += 1;
      setMessageSignal({ nonce: nonce.current, action, convoId });
    },
    [],
  );
  const postFromWorker = useCallback((msg: ChatMessage) => {
    setWorkerOutbox((p) => [...p, msg]);
    setMessageUnread((d) => d + 1);
  }, []);
  const pingManagerTyping = useCallback(() => setManagerTypingNonce((n) => n + 1), []);
  const trackNonce = useRef(0);
  const signalTracking = useCallback((action: "sos" | "gathering" | "heatmap") => {
    trackNonce.current += 1;
    setTrackingSignal({ nonce: trackNonce.current, action });
  }, []);

  // Advancing clock — keeps "x min ago" labels feeling live during a long demo.
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow((n) => new Date(n.getTime() + 30000));
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  // Ambient "alive" heartbeat: small meal increments so KPIs drift upward.
  const beat = useRef(0);
  useEffect(() => {
    const id = window.setInterval(() => {
      beat.current += 1;
      const inc = 3 + Math.floor(Math.abs(Math.sin(beat.current * 12.9898)) * 9);
      setMealsDelta((d) => d + inc);
    }, 9000);
    return () => window.clearInterval(id);
  }, []);

  const value = useMemo<AppStore>(
    () => ({
      demoMode,
      setDemoMode,
      now,
      toasts,
      pushToast,
      dismissToast,
      extraAlerts,
      addAlert,
      extraActivity,
      addActivity,
      resolvedIds,
      resolveAlert,
      mealsDelta,
      workersDelta,
      bumpMeals,
      bumpWorkers,
      messageUnread,
      bumpMessageUnread,
      messageSignal,
      signalMessages,
      workerOutbox,
      postFromWorker,
      managerTypingNonce,
      pingManagerTyping,
      trackingSignal,
      signalTracking,
    }),
    [
      demoMode,
      now,
      toasts,
      pushToast,
      dismissToast,
      extraAlerts,
      addAlert,
      extraActivity,
      addActivity,
      resolvedIds,
      resolveAlert,
      mealsDelta,
      workersDelta,
      bumpMeals,
      bumpWorkers,
      messageUnread,
      bumpMessageUnread,
      messageSignal,
      signalMessages,
      workerOutbox,
      postFromWorker,
      managerTypingNonce,
      pingManagerTyping,
      trackingSignal,
      signalTracking,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppStore {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used within AppStoreProvider");
  return ctx;
}
