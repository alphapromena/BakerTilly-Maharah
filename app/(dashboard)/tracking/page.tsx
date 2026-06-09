"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Flame, Loader2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { useApp } from "@/lib/state/app-store";
import { getWorker, getFacility, facilityCenter, FACILITIES } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { WorkerPosition } from "@/lib/types";
import { useWorkerPositions } from "./_lib/use-worker-positions";
import { DEFAULT_FILTERS, type TrackingFilters } from "./_lib/filters";
import { initialsOf } from "./_lib/tracking-meta";
import { FilterSidebar } from "./_components/filter-sidebar";
import { WorkerInfoCard } from "./_components/worker-info-card";
import type { MapPoint, MapFocus } from "./_components/tracking-map";

const TrackingMap = dynamic(() => import("./_components/tracking-map"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center bg-muted">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
    </div>
  ),
});

const KSA_FOCUS = { lng: 45, lat: 24.2, zoom: 5.1 };

export default function TrackingPage() {
  const { t, tf } = useI18n();
  const { pushToast, trackingSignal } = useApp();
  const router = useRouter();

  const { positions, triggerSOS, simulateGathering, reset: resetPositions } = useWorkerPositions();
  const [filters, setFilters] = useState<TrackingFilters>(DEFAULT_FILTERS);
  const [heatmap, setHeatmap] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focus, setFocus] = useState<MapFocus | null>(null);
  const focusNonce = useRef(0);

  const flyTo = (lng: number, lat: number, zoom: number) => {
    focusNonce.current += 1;
    setFocus({ lng, lat, zoom, nonce: focusNonce.current });
  };
  const fitBounds = (bounds: [[number, number], [number, number]]) => {
    focusNonce.current += 1;
    setFocus({ bounds, nonce: focusNonce.current });
  };

  const update = (patch: Partial<TrackingFilters>) => setFilters((f) => ({ ...f, ...patch }));
  const reset = () => {
    setFilters(DEFAULT_FILTERS);
    resetPositions();
    setSelectedId(null);
    flyTo(KSA_FOCUS.lng, KSA_FOCUS.lat, KSA_FOCUS.zoom);
  };

  // Task 3 fills this; empty for now.
  const taskByWorker = useMemo(() => new Map<string, string>(), []);

  // Zoom to fit the facilities matching a region / city predicate.
  const zoomToFacilities = (pred: (f: (typeof FACILITIES)[number]) => boolean) => {
    const centers = FACILITIES.filter(pred).map((f) => facilityCenter(f.id));
    if (!centers.length) {
      flyTo(KSA_FOCUS.lng, KSA_FOCUS.lat, KSA_FOCUS.zoom);
      return;
    }
    let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;
    for (const c of centers) {
      minLng = Math.min(minLng, c.lng); maxLng = Math.max(maxLng, c.lng);
      minLat = Math.min(minLat, c.lat); maxLat = Math.max(maxLat, c.lat);
    }
    const pad = 0.04;
    fitBounds([[minLng - pad, minLat - pad], [maxLng + pad, maxLat + pad]]);
  };

  // Region change → fit region bounds (or KSA when "All"). City resets with it.
  useEffect(() => {
    if (filters.region) zoomToFacilities((f) => f.region_en === filters.region);
    else flyTo(KSA_FOCUS.lng, KSA_FOCUS.lat, KSA_FOCUS.zoom);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.region]);

  // City change → fit that city's facilities.
  useEffect(() => {
    if (filters.city) zoomToFacilities((f) => f.city_en === filters.city);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.city]);

  // Filtered map points.
  const points = useMemo<MapPoint[]>(() => {
    const out: MapPoint[] = [];
    for (const pos of positions) {
      const w = getWorker(pos.workerId);
      if (!w) continue;
      const f = getFacility(w.facilityId);
      if (filters.region && f?.region_en !== filters.region) continue;
      if (filters.city && f?.city_en !== filters.city) continue;
      if (filters.statuses.length && !filters.statuses.includes(pos.status)) continue;
      out.push({
        id: w.id,
        lng: pos.lng,
        lat: pos.lat,
        status: pos.status,
        initials: initialsOf(w.name_en),
        hasTask: taskByWorker.has(w.id),
        trail: pos.trail,
      });
    }
    return out;
  }, [positions, filters, taskByWorker]);

  // Demo-panel signals.
  const lastSignal = useRef(0);
  useEffect(() => {
    if (!trackingSignal || trackingSignal.nonce === lastSignal.current) return;
    lastSignal.current = trackingSignal.nonce;
    const { action } = trackingSignal;
    queueMicrotask(() => {
      if (action === "heatmap") {
        setHeatmap((h) => !h);
      } else if (action === "sos") {
        const picked = triggerSOS();
        if (picked) {
          setHeatmap(false);
          setSelectedId(picked.workerId);
          flyTo(picked.lng, picked.lat, 16);
          const w = getWorker(picked.workerId);
          if (w) pushToast(t("tracking.sosAlert", { name: tf(w, "name") }), "danger");
        }
      } else if (action === "gathering") {
        const target = simulateGathering();
        setHeatmap(false);
        flyTo(target.lng, target.lat, 14);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackingSignal]);

  const selectedWorker = selectedId ? getWorker(selectedId) : null;
  const selectedPos: WorkerPosition | undefined = selectedId
    ? positions.find((p) => p.workerId === selectedId)
    : undefined;

  return (
    <div>
      <div className="mb-3 flex items-center gap-2.5">
        <h1 className="text-xl font-bold tracking-tight">{t("tracking.title")}</h1>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
          <span className="relative flex size-2">
            <span className="live-dot absolute inline-flex size-2 rounded-full bg-success/70" />
            <span className="relative inline-flex size-2 rounded-full bg-success" />
          </span>
          {t("tracking.liveData")}
        </span>
        <p className="hidden text-sm text-muted-foreground sm:block">— {t("tracking.subtitle")}</p>
      </div>

      <div className="flex h-[calc(100dvh-10.5rem)] min-h-[520px] overflow-hidden rounded-xl border border-border">
        <FilterSidebar filters={filters} update={update} reset={reset} shown={points.length} />

        <div className="relative min-w-0 flex-1">
          <TrackingMap
            points={points}
            heatmap={heatmap}
            selectedId={selectedId}
            focus={focus}
            onSelect={setSelectedId}
          />

          {/* Heatmap toggle (top-right of the map) */}
          <button
            onClick={() => setHeatmap((h) => !h)}
            className={cn(
              "absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold shadow-soft backdrop-blur-sm transition-colors",
              heatmap ? "border-warning/40 bg-warning text-white" : "border-border bg-card/90 text-foreground hover:bg-card",
            )}
          >
            <Flame className="size-3.5" />
            {t("tracking.heatmap")}
          </button>

          {selectedWorker && selectedPos && (
            <WorkerInfoCard
              key={selectedWorker.id}
              worker={selectedWorker}
              position={selectedPos}
              taskTitle={taskByWorker.get(selectedWorker.id) ?? null}
              onClose={() => setSelectedId(null)}
              onSendMessage={() => router.push("/messages")}
              onAssignTask={() => pushToast(`${t("tracking.assignTask")} — ${tf(selectedWorker, "name")}`, "info")}
            />
          )}
        </div>
      </div>
    </div>
  );
}
