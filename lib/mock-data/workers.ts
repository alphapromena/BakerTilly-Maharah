import type { Worker, WorkerStatus } from "@/lib/types";
import { seeded } from "@/lib/utils";
import { FACILITIES } from "./facilities";
import { NATIONALITIES, SECTORS } from "./names";
import { DEMO_NOW } from "./base";

const STATUSES: { v: WorkerStatus; w: number }[] = [
  { v: "active", w: 0.74 },
  { v: "off_site", w: 0.12 },
  { v: "on_leave", w: 0.09 },
  { v: "checked_out", w: 0.05 },
];

function weightedStatus(r: number): WorkerStatus {
  let acc = 0;
  for (const s of STATUSES) {
    acc += s.w;
    if (r <= acc) return s.v;
  }
  return "active";
}

const LAST_SEEN = [
  { ar: "البوابة الرئيسية", en: "Main gate" },
  { ar: "المطعم", en: "Cafeteria" },
  { ar: "المبنى ب — الطابق ٢", en: "Building B — Floor 2" },
  { ar: "العيادة", en: "Clinic" },
  { ar: "صالة الترفيه", en: "Recreation hall" },
  { ar: "نقطة الحافلات", en: "Bus point" },
  { ar: "غرفة الغسيل", en: "Laundry room" },
  { ar: "المصلى", en: "Prayer room" },
];

const COUNT = 324;

function buildWorkers(): Worker[] {
  const out: Worker[] = [];
  for (let i = 0; i < COUNT; i++) {
    const s = i * 3.77 + 1.5;
    const nat = NATIONALITIES[Math.floor(seeded(s) * NATIONALITIES.length)];
    const fn = nat.first[Math.floor(seeded(s + 1) * nat.first.length)];
    const ln = nat.last[Math.floor(seeded(s + 2) * nat.last.length)];
    const sector = SECTORS[Math.floor(seeded(s + 3) * SECTORS.length)];
    const facility = FACILITIES[Math.floor(seeded(s + 4) * FACILITIES.length)];
    const building = String.fromCharCode(65 + Math.floor(seeded(s + 5) * facility.buildings));
    const floor = 1 + Math.floor(seeded(s + 6) * 4);
    const roomNo = 1 + Math.floor(seeded(s + 7) * 30);
    const bed = 1 + Math.floor(seeded(s + 8) * 4);
    const status = weightedStatus(seeded(s + 9));
    const iqamaNum = 2000000 + Math.floor(seeded(s + 10) * 999999);

    // Iqama expiry: ~22% expiring within 90 days (for the compliance screen)
    const soon = seeded(s + 11) < 0.22;
    const daysToExpiry = soon
      ? 5 + Math.floor(seeded(s + 12) * 85)
      : 140 + Math.floor(seeded(s + 13) * 520);
    const iqamaExpiry = new Date(
      DEMO_NOW.getTime() + daysToExpiry * 86400000,
    ).toISOString();

    const mealRand = seeded(s + 14);
    const mealToday =
      status !== "active"
        ? "pending"
        : mealRand < 0.62
          ? "served"
          : mealRand < 0.66
            ? "fraud_attempt"
            : "pending";

    const seen = LAST_SEEN[Math.floor(seeded(s + 15) * LAST_SEEN.length)];

    out.push({
      id: `M-${iqamaNum}`,
      name_ar: `${fn.ar} ${ln.ar}`,
      name_en: `${fn.en} ${ln.en}`,
      nationality_ar: nat.ar,
      nationality_en: nat.en,
      nationalityKey: nat.key,
      sector_ar: sector.ar,
      sector_en: sector.en,
      sectorKey: sector.key,
      facilityId: facility.id,
      building,
      room: `${building}-${floor}${String(roomNo).padStart(2, "0")}`,
      bed: `${bed}`,
      status,
      iqamaExpiry,
      mealToday,
      lastSeen_ar: seen.ar,
      lastSeen_en: seen.en,
      avatarHue: Math.floor(seeded(s + 16) * 360),
    });
  }
  return out;
}

export const WORKERS: Worker[] = buildWorkers();

export function workersByFacility(facilityId: string): Worker[] {
  return WORKERS.filter((w) => w.facilityId === facilityId);
}

export function getWorker(id: string): Worker | undefined {
  return WORKERS.find((w) => w.id === id);
}
