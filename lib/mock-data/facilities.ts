import type { Facility, FacilityStatus, FacilityType } from "@/lib/types";
import { seeded } from "@/lib/utils";

interface CityCfg {
  code: string;
  ar: string;
  en: string;
  region_en: string;
  x: number;
  y: number;
  lat: number;
  lng: number;
  count: number;
}

// Stylized-map coordinates are in a 0..100 space (x = east →, y = south ↓)
// matching the KSA SVG in components/facility-map.tsx. Total facilities = 42.
const CITIES: CityCfg[] = [
  { code: "RYD", ar: "الرياض", en: "Riyadh", region_en: "Riyadh", x: 60, y: 50, lat: 24.71, lng: 46.68, count: 8 },
  { code: "JED", ar: "جدة", en: "Jeddah", region_en: "Makkah", x: 24, y: 58, lat: 21.49, lng: 39.19, count: 5 },
  { code: "DMM", ar: "الدمام", en: "Dammam", region_en: "Eastern Province", x: 75, y: 42, lat: 26.43, lng: 50.1, count: 4 },
  { code: "MAK", ar: "مكة المكرمة", en: "Makkah", region_en: "Makkah", x: 27, y: 60, lat: 21.39, lng: 39.86, count: 3 },
  { code: "MED", ar: "المدينة المنورة", en: "Madinah", region_en: "Madinah", x: 30, y: 45, lat: 24.52, lng: 39.57, count: 3 },
  { code: "QAS", ar: "بريدة", en: "Buraydah", region_en: "Al Qassim", x: 52, y: 38, lat: 26.33, lng: 43.97, count: 3 },
  { code: "HAL", ar: "حائل", en: "Hail", region_en: "Hail", x: 45, y: 30, lat: 27.52, lng: 41.69, count: 2 },
  { code: "ABH", ar: "أبها", en: "Abha", region_en: "Asir", x: 35, y: 78, lat: 18.22, lng: 42.5, count: 2 },
  { code: "TBK", ar: "تبوك", en: "Tabuk", region_en: "Tabuk", x: 25, y: 28, lat: 28.38, lng: 36.57, count: 2 },
  { code: "JBL", ar: "الجبيل", en: "Jubail", region_en: "Eastern Province", x: 73, y: 38, lat: 27.0, lng: 49.66, count: 2 },
  { code: "YNB", ar: "ينبع", en: "Yanbu", region_en: "Madinah", x: 26, y: 48, lat: 24.09, lng: 38.06, count: 2 },
  { code: "KHO", ar: "الخبر", en: "Khobar", region_en: "Eastern Province", x: 77, y: 44, lat: 26.28, lng: 50.21, count: 2 },
  { code: "KHR", ar: "الخرج", en: "Al Kharj", region_en: "Riyadh", x: 63, y: 55, lat: 24.15, lng: 47.33, count: 1 },
  { code: "RAS", ar: "الرس", en: "Ar Rass", region_en: "Al Qassim", x: 49, y: 40, lat: 25.87, lng: 43.5, count: 1 },
  { code: "HUF", ar: "الهفوف", en: "Hofuf", region_en: "Eastern Province", x: 72, y: 50, lat: 25.36, lng: 49.59, count: 2 },
];

const TYPES: FacilityType[] = ["industrial", "hospitality", "mixed"];

function deriveStatus(occPct: number, alerts: number, s: number): FacilityStatus {
  if (alerts >= 3 || occPct > 97) return "critical";
  if (alerts >= 1 || occPct > 92 || seeded(s) > 0.78) return "attention";
  return "healthy";
}

function buildFacilities(): Facility[] {
  const out: Facility[] = [];
  let n = 0;
  for (const c of CITIES) {
    for (let i = 1; i <= c.count; i++) {
      n += 1;
      const s = n * 7.31;
      const capacity = 200 + Math.floor(seeded(s) * 13) * 50; // 200..800
      const fill = 0.7 + seeded(s + 1) * 0.27; // 70%..97%
      const current = Math.round(capacity * fill);
      const occPct = Math.round((current / capacity) * 100);
      const alerts = seeded(s + 2) > 0.74 ? 1 + Math.floor(seeded(s + 3) * 3) : 0;
      const status = deriveStatus(occPct, alerts, s + 4);
      const type = TYPES[Math.floor(seeded(s + 5) * TYPES.length)];
      const buildings = 3 + Math.floor(seeded(s + 6) * 4); // 3..6
      // jitter pins so co-located facilities don't overlap
      const jx = (seeded(s + 7) - 0.5) * 5.5;
      const jy = (seeded(s + 8) - 0.5) * 5.5;
      const mealsToday = Math.round(current * (2.55 + seeded(s + 9) * 0.35));

      out.push({
        id: `${c.code}-${i}`,
        name_ar: `مرفق ${c.ar} ${i}`,
        name_en: `${c.en} Facility ${i}`,
        city_ar: c.ar,
        city_en: c.en,
        region_en: c.region_en,
        capacity,
        current_occupancy: current,
        x: +(c.x + jx).toFixed(2),
        y: +(c.y + jy).toFixed(2),
        lat: c.lat,
        lng: c.lng,
        status,
        alerts_count: alerts,
        type,
        meals_today: mealsToday,
        buildings,
      });
    }
  }
  return out;
}

export const FACILITIES: Facility[] = buildFacilities();

export const DEMO_FACILITY_ID = "RYD-1";

export function getFacility(id: string): Facility | undefined {
  return FACILITIES.find((f) => f.id === id);
}

export const CITY_COUNT = new Set(FACILITIES.map((f) => f.city_en)).size;
