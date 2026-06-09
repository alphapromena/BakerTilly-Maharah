"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { INITIAL_POSITIONS, facilityCenter, DEMO_NOW } from "@/lib/mock-data";
import type { WorkerPosition } from "@/lib/types";

const M_LAT = 1 / 110540;
const mLng = (lat: number) => 1 / (111320 * Math.cos((lat * Math.PI) / 180));

const clone = (list: WorkerPosition[]): WorkerPosition[] =>
  list.map((p) => ({ ...p, trail: [...p.trail] }));

interface Gathering {
  target: { lng: number; lat: number };
  ids: Set<string>;
  until: number;
}

/**
 * Owns the live worker positions for the tracking map. Drifts a slice of
 * workers every few seconds so the map feels alive, and exposes the demo
 * actions (SOS, gathering, reset).
 */
export function useWorkerPositions() {
  const [positions, setPositions] = useState<WorkerPosition[]>(() => clone(INITIAL_POSITIONS));
  const [sosWorkerId, setSosWorkerId] = useState<string | null>(null);

  const posRef = useRef(positions);
  useEffect(() => {
    posRef.current = positions;
  }, [positions]);
  const gatheringRef = useRef<Gathering | null>(null);

  // Keep tracking timestamps on the demo timeline (DEMO_NOW + real elapsed) so
  // they stay consistent with the store's advancing demo clock. bootRef is set
  // in the mount effect (never during render) and read only in callbacks.
  const bootRef = useRef(0);
  const demoNow = () => new Date(DEMO_NOW.getTime() + (Date.now() - bootRef.current)).toISOString();

  useEffect(() => {
    let alive = true;
    let timer = 0;
    bootRef.current = Date.now();

    const tick = () => {
      if (!alive) return;
      setPositions((prev) => {
        const g = gatheringRef.current;
        const next = prev.map((p) => {
          if (p.status === "offline") return p;
          let lng = p.lng;
          let lat = p.lat;
          let moved = false;

          if (g && g.ids.has(p.workerId)) {
            lng += (g.target.lng - lng) * 0.22;
            lat += (g.target.lat - lat) * 0.22;
            moved = true;
          } else if (p.status !== "sos" && Math.random() < 0.16) {
            const ang = Math.random() * Math.PI * 2;
            const d = 3 + Math.random() * 9; // a few metres
            lng += Math.cos(ang) * d * mLng(lat);
            lat += Math.sin(ang) * d * M_LAT;
            moved = true;
          }

          if (!moved) return p;
          return {
            ...p,
            lng,
            lat,
            trail: [...p.trail, [lng, lat] as [number, number]].slice(-10),
            lastUpdated: demoNow(),
          };
        });
        if (g && Date.now() > g.until) gatheringRef.current = null;
        return next;
      });
      timer = window.setTimeout(tick, 3000 + Math.random() * 2000);
    };

    timer = window.setTimeout(tick, 3500);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, []);

  const triggerSOS = useCallback((): WorkerPosition | null => {
    const candidates = posRef.current.filter((p) => p.status === "active");
    if (!candidates.length) return null;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    setSosWorkerId(pick.workerId);
    setPositions((prev) =>
      prev.map((p) =>
        p.workerId === pick.workerId
          ? { ...p, status: "sos", lastUpdated: demoNow() }
          : p,
      ),
    );
    return { ...pick, status: "sos" };
  }, []);

  const simulateGathering = useCallback((): { lng: number; lat: number } => {
    const target = facilityCenter("RYD-1");
    const movable = posRef.current.filter((p) => p.status !== "offline");
    // shuffle and take ~50
    const shuffled = [...movable].sort(() => Math.random() - 0.5).slice(0, 50);
    gatheringRef.current = {
      target,
      ids: new Set(shuffled.map((p) => p.workerId)),
      until: Date.now() + 11000,
    };
    return target;
  }, []);

  const reset = useCallback(() => {
    gatheringRef.current = null;
    setSosWorkerId(null);
    setPositions(clone(INITIAL_POSITIONS));
  }, []);

  return { positions, sosWorkerId, triggerSOS, simulateGathering, reset };
}
