import { seeded } from "@/lib/utils";
import { FACILITIES, CITY_COUNT } from "./facilities";
import { WORKERS } from "./workers";
import { ALERTS } from "./alerts";
import { MEALS } from "./meals";
import { ACTIVITY } from "./activity";
import { NATIONALITIES, SECTORS } from "./names";
import { DEMO_NOW } from "./base";

export * from "./facilities";
export * from "./workers";
export * from "./alerts";
export * from "./meals";
export * from "./activity";
export * from "./names";
export * from "./base";
export * from "./conversations";
export * from "./worker-positions";
export * from "./analytics";

// ── Portfolio-scale headline figures (the platform manages ~15k workers; the
//    directory shows a representative sample). ────────────────────────────────
export const TOTAL_WORKERS = 15247;
export const WORKERS_TREND = 2.3; // % this month
export const MEALS_SERVED_TODAY = 41892;
export const MEALS_EXPECTED = 45741;

const sumCap = FACILITIES.reduce((a, f) => a + f.capacity, 0);
const sumOcc = FACILITIES.reduce((a, f) => a + f.current_occupancy, 0);

export const KPIS = {
  totalWorkers: TOTAL_WORKERS,
  workersTrend: WORKERS_TREND,
  activeFacilities: FACILITIES.length,
  cityCount: CITY_COUNT,
  avgOccupancy: Math.round((sumOcc / sumCap) * 100),
  mealsServed: MEALS_SERVED_TODAY,
  mealsExpected: MEALS_EXPECTED,
  activeAlerts: ALERTS.filter((a) => a.status !== "resolved").length,
  criticalAlerts: ALERTS.filter(
    (a) => a.severity === "critical" && a.status !== "resolved",
  ).length,
};

// ── Chart series (deterministic) ──────────────────────────────────────────
const DAY_MS = 86400000;

function dayLabel(offset: number): string {
  const d = new Date(DEMO_NOW.getTime() - offset * DAY_MS);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

/** Occupancy % over last 30 days, gently trending up around 84–89. */
export const OCCUPANCY_TREND = Array.from({ length: 30 }, (_, i) => {
  const day = 29 - i;
  const s = day * 1.3;
  const base = 84 + (i / 29) * 4; // upward drift
  const wobble = Math.sin(i * 0.7) * 1.6 + (seeded(s) - 0.5) * 2.2;
  return { label: dayLabel(day), value: Math.round((base + wobble) * 10) / 10 };
});

/** Daily meals served over last 30 days, ~40k–46k. */
export const DAILY_MEALS = Array.from({ length: 30 }, (_, i) => {
  const day = 29 - i;
  const s = day * 2.7 + 5;
  const weekend = (i % 7 === 5 || i % 7 === 6) ? -2600 : 0;
  const base = 41000 + (i / 29) * 2500 + weekend;
  const wobble = (seeded(s) - 0.5) * 2600;
  return { label: dayLabel(day), value: Math.round(base + wobble) };
});

/** Workers by nationality (scaled to portfolio total). */
export const BY_NATIONALITY = (() => {
  const counts = new Map<string, number>();
  for (const w of WORKERS) counts.set(w.nationalityKey, (counts.get(w.nationalityKey) ?? 0) + 1);
  const scale = TOTAL_WORKERS / WORKERS.length;
  return NATIONALITIES.map((n) => ({
    key: n.key,
    en: n.en,
    ar: n.ar,
    value: Math.round((counts.get(n.key) ?? 0) * scale),
  })).sort((a, b) => b.value - a.value);
})();

/** Workers by sector (scaled). */
export const BY_SECTOR = (() => {
  const counts = new Map<string, number>();
  for (const w of WORKERS) counts.set(w.sectorKey, (counts.get(w.sectorKey) ?? 0) + 1);
  const scale = TOTAL_WORKERS / WORKERS.length;
  return SECTORS.map((sct) => ({
    key: sct.key,
    en: sct.en,
    ar: sct.ar,
    value: Math.round((counts.get(sct.key) ?? 0) * scale),
  })).sort((a, b) => b.value - a.value);
})();

/** Incidents by type over last 6 months (stacked). */
export const INCIDENTS_6M = (() => {
  const months_en = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const months_ar = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو"];
  return months_en.map((m, i) => {
    const s = i * 9.1 + 3;
    return {
      en: m,
      ar: months_ar[i],
      ppe: 12 + Math.floor(seeded(s) * 18),
      overcrowding: 6 + Math.floor(seeded(s + 1) * 12),
      fall: 2 + Math.floor(seeded(s + 2) * 6),
      smoking: 8 + Math.floor(seeded(s + 3) * 10),
      heat: 3 + Math.floor(seeded(s + 4) * 14),
    };
  });
})();

/** Energy consumption per top-10 facility (kWh/worker) with a target line. */
export const ENERGY_PER_FACILITY = FACILITIES.slice(0, 10).map((f, i) => {
  const s = i * 6.6 + 1;
  return {
    id: f.id,
    name_en: f.name_en,
    name_ar: f.name_ar,
    value: Math.round((28 + seeded(s) * 22) * 10) / 10,
    target: 38,
  };
});

/** Predictive turnover risk — top 10 workers. */
export const TURNOVER_RISK = WORKERS.slice(0, 40)
  .map((w, i) => ({
    worker: w,
    score: Math.round((45 + seeded(i * 3.3 + 2) * 50)),
  }))
  .sort((a, b) => b.score - a.score)
  .slice(0, 10);

/** MOMRAH compliance breakdown. */
export const MOMRAH = {
  overall: 94,
  categories: [
    { key: "housing", score: 96 },
    { key: "safety", score: 91 },
    { key: "welfare", score: 95 },
    { key: "documentation", score: 89 },
    { key: "labor", score: 97 },
  ],
};

/** Worker welfare score by facility (top 12 for the bar chart). */
export const WELFARE_BY_FACILITY = FACILITIES.slice(0, 12).map((f, i) => ({
  id: f.id,
  name_en: f.name_en,
  name_ar: f.name_ar,
  score: Math.round(80 + seeded(i * 4.2 + 9) * 18),
}));

// ── Dashboard KPI extras (sparklines, breakdowns, pulse metrics) ──────────
/** 14-day sparkline series for each KPI card (deterministic). */
function spark(base: number, drift: number, jitter: number, seed: number): number[] {
  return Array.from({ length: 14 }, (_, i) => {
    const s = seed + i * 1.7;
    return Math.round(base + (i / 13) * drift + (seeded(s) - 0.5) * jitter);
  });
}

export const KPI_SPARKS = {
  workers: spark(14980, 267, 90, 3.1),
  facilities: spark(41, 1, 1.2, 7.2),
  occupancy: OCCUPANCY_TREND.slice(-14).map((d) => d.value),
  meals: DAILY_MEALS.slice(-14).map((d) => d.value),
  alerts: spark(8, -1, 5, 11.4).map((n) => Math.max(2, n)),
};

/** Workforce grouped into broad origins for the Total-Workers mini bar. */
export const NATIONALITY_GROUPS = (() => {
  const asian = ["filipino", "bangladeshi", "indian", "pakistani", "srilankan", "nepali"];
  const arab = ["egyptian"];
  const sum = (keys: string[]) =>
    BY_NATIONALITY.filter((n) => keys.includes(n.key)).reduce((a, n) => a + n.value, 0);
  const a = sum(asian);
  const ar = sum(arab);
  const af = TOTAL_WORKERS - a - ar;
  return [
    { key: "asian", en: "Asian", ar: "آسيوي", value: a, color: "#0e7c66" },
    { key: "arab", en: "Arab", ar: "عربي", value: ar, color: "#a98445" },
    { key: "african", en: "African", ar: "أفريقي", value: af, color: "#14ccab" },
  ];
})();

export const FACILITY_STATUS_COUNTS = {
  healthy: FACILITIES.filter((f) => f.status === "healthy").length,
  attention: FACILITIES.filter((f) => f.status === "attention").length,
  critical: FACILITIES.filter((f) => f.status === "critical").length,
};

/** Today's AI-detected events by type, with a 7-day average baseline. */
export const AI_DETECTIONS_TODAY = [
  { key: "ppe_violation", today: 23, avg7: 19 },
  { key: "overcrowding", today: 11, avg7: 9 },
  { key: "fall_detected", today: 3, avg7: 4 },
  { key: "smoking", today: 14, avg7: 12 },
  { key: "fight_detected", today: 2, avg7: 2 },
];

/** Facility leaderboard by composite score (occupancy efficiency − alerts). */
export const FACILITY_LEADERBOARD = FACILITIES.map((f, i) => {
  const occ = Math.round((f.current_occupancy / f.capacity) * 100);
  const score = Math.round(occ - f.alerts_count * 6 + seeded(i * 2.2 + 4) * 6);
  return {
    facility: f,
    occ,
    score,
    spark: spark(occ - 4, 4, 3, i * 3.3 + 2),
  };
})
  .sort((a, b) => b.score - a.score)
  .slice(0, 6);

/** Compliance pulse strip metrics. */
export const COMPLIANCE_PULSE = {
  momrah: { value: 94, suffix: "%", spark: spark(91, 3, 1.4, 21) },
  iqamaWeek: { value: 12, suffix: "", spark: spark(15, -3, 3, 22) },
  ppeRate: { value: 96.2, suffix: "%", spark: spark(95, 1.4, 0.9, 23) },
  welfare: { value: 8.4, suffix: "/10", spark: spark(8, 0.4, 0.3, 24) },
};

export const GOV_INTEGRATIONS = [
  { key: "qiwa", name: "Qiwa", ok: true },
  { key: "mudad", name: "Mudad", ok: true },
  { key: "muqeem", name: "Muqeem", ok: true },
  { key: "absher", name: "Absher Business", ok: true },
];

export const REPORTS = [
  { key: "monthly", date: "2026-06-01", size: "2.4 MB" },
  { key: "welfare", date: "2026-05-28", size: "1.1 MB" },
  { key: "safety", date: "2026-05-25", size: "3.8 MB" },
  { key: "momrah", date: "2026-04-01", size: "5.2 MB" },
  { key: "meals", date: "2026-05-31", size: "0.9 MB" },
];

/** Iqamas expiring within 90 days, soonest first. */
export const EXPIRING_IQAMAS = WORKERS.map((w) => {
  const days = Math.round((new Date(w.iqamaExpiry).getTime() - DEMO_NOW.getTime()) / DAY_MS);
  return { worker: w, days };
})
  .filter((x) => x.days <= 90)
  .sort((a, b) => a.days - b.days);

export { FACILITIES, WORKERS, ALERTS, MEALS, ACTIVITY };
