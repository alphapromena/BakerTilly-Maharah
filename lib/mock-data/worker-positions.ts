import type { TrackingStatus, WorkerPosition } from "@/lib/types";
import { seeded } from "@/lib/utils";
import { WORKERS } from "./workers";
import { getFacility } from "./facilities";
import { DEMO_NOW } from "./base";

// metres → degrees (≈ at KSA latitudes)
const M_LAT = 1 / 110540;
const mLng = (lat: number) => 1 / (111320 * Math.cos((lat * Math.PI) / 180));

/**
 * Facilities in a city share city-level coordinates; spread each facility onto
 * its own deterministic centre (~1.5–4 km from the city point) so distinct
 * facilities form distinct clusters on the map.
 */
export function facilityCenter(facilityId: string): { lng: number; lat: number } {
  const f = getFacility(facilityId);
  if (!f) return { lng: 46.6753, lat: 24.7136 };
  let h = 7;
  for (let i = 0; i < facilityId.length; i++) h = (h * 31 + facilityId.charCodeAt(i)) % 100000;
  const a = (h % 360) * (Math.PI / 180);
  const r = 0.015 + ((h % 29) / 29) * 0.025; // ~1.6–4.4 km
  return { lng: f.lng + Math.cos(a) * r, lat: f.lat + Math.sin(a) * r };
}

// Initial status mix — ~86% active, ~10% idle, ~4% offline, 0% SOS.
// SOS starts at zero (matches the "0 today" stat) and is triggered live in the demo.
const BANDS: { v: TrackingStatus; w: number }[] = [
  { v: "active", w: 0.86 },
  { v: "idle", w: 0.1 },
  { v: "offline", w: 0.04 },
];

function bandStatus(r: number): TrackingStatus {
  let acc = 0;
  for (const b of BANDS) {
    acc += b.w;
    if (r <= acc) return b.v;
  }
  return "active";
}

function ago(min: number): string {
  return new Date(DEMO_NOW.getTime() - min * 60000).toISOString();
}

function buildPositions(): WorkerPosition[] {
  return WORKERS.map((w, i) => {
    const c = facilityCenter(w.facilityId);
    const s = i * 2.13 + 0.7;
    // spread workers within ~120 m of the facility centre
    const ang = seeded(s) * Math.PI * 2;
    const rad = (30 + seeded(s + 1) * 90) * (seeded(s + 2) > 0.5 ? 1 : 1); // 30–120 m
    const dLat = Math.sin(ang) * rad * M_LAT;
    const dLng = Math.cos(ang) * rad * mLng(c.lat);
    const lat = c.lat + dLat;
    const lng = c.lng + dLng;

    const status = bandStatus(seeded(s + 3));
    const lastUpdated =
      status === "offline"
        ? ago(16 + Math.floor(seeded(s + 4) * 90))
        : status === "idle"
          ? ago(2 + Math.floor(seeded(s + 5) * 4))
          : ago(Math.floor(seeded(s + 6) * 1.2));

    // ~30% of active workers carry a short movement trail
    const trail: [number, number][] = [];
    if (status === "active" && seeded(s + 7) < 0.3) {
      const steps = 5 + Math.floor(seeded(s + 8) * 5);
      let tl = lng;
      let ta = lat;
      for (let k = steps; k > 0; k--) {
        tl -= Math.cos(ang) * 8 * mLng(c.lat);
        ta -= Math.sin(ang) * 8 * M_LAT;
        trail.unshift([tl, ta]);
      }
    }

    return { workerId: w.id, lng, lat, status, lastUpdated, trail };
  });
}

export const INITIAL_POSITIONS: WorkerPosition[] = buildPositions();

/** Fixed portfolio-scale headline figures for the live-stats card. */
export const TRACKING_STATS = {
  total: 14892,
  active: 11237,
  sosToday: 0,
  offline: 156,
};
