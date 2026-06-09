import type { Alert, AlertType, Severity, AlertStatus } from "@/lib/types";
import { seeded } from "@/lib/utils";
import { FACILITIES } from "./facilities";
import { ago } from "./base";

const TYPE_SEVERITY: Record<AlertType, Severity> = {
  fall_detected: "critical",
  fight_detected: "critical",
  overcrowding: "high",
  ppe_violation: "high",
  smoking: "medium",
  loitering: "low",
  meal_fraud_attempt: "medium",
  maintenance: "low",
  heat_stress: "high",
};

const VISION_TYPES: AlertType[] = [
  "overcrowding",
  "ppe_violation",
  "fall_detected",
  "fight_detected",
  "smoking",
  "loitering",
];

function buildings(s: number) {
  return String.fromCharCode(65 + Math.floor(seeded(s) * 4));
}

function detail(type: AlertType, s: number): { ar: string; en: string; loc_ar: string; loc_en: string } {
  const b = buildings(s);
  const floor = 1 + Math.floor(seeded(s + 1) * 3);
  const stair = String.fromCharCode(65 + Math.floor(seeded(s + 2) * 3));
  switch (type) {
    case "overcrowding":
      return {
        en: `Overcrowding detected — occupancy above safe threshold`,
        ar: `تم رصد اكتظاظ — الإشغال يتجاوز الحد الآمن`,
        loc_en: `Building ${b}, Floor ${floor}`,
        loc_ar: `المبنى ${b}، الطابق ${floor}`,
      };
    case "ppe_violation":
      return {
        en: `PPE non-compliance — missing safety helmet/vest`,
        ar: `مخالفة معدات الوقاية — عدم ارتداء الخوذة/السترة`,
        loc_en: `Industrial zone gate`,
        loc_ar: `بوابة المنطقة الصناعية`,
      };
    case "fall_detected":
      return {
        en: `Fall detected — worker down, response dispatched`,
        ar: `تم رصد سقوط — تم إرسال فريق الاستجابة`,
        loc_en: `Stairwell ${stair}`,
        loc_ar: `سلم الطوارئ ${stair}`,
      };
    case "fight_detected":
      return {
        en: `Altercation detected between two individuals`,
        ar: `تم رصد مشادة بين شخصين`,
        loc_en: `Recreation hall`,
        loc_ar: `صالة الترفيه`,
      };
    case "smoking":
      return {
        en: `Smoking detected in a non-smoking area`,
        ar: `تم رصد تدخين في منطقة محظورة`,
        loc_en: `Building ${b} corridor`,
        loc_ar: `ممر المبنى ${b}`,
      };
    case "loitering":
      return {
        en: `Loitering detected after curfew`,
        ar: `تم رصد تسكّع بعد موعد الحظر`,
        loc_en: `Courtyard`,
        loc_ar: `الفناء`,
      };
    case "meal_fraud_attempt": {
      const wid = `M-2${200000 + Math.floor(seeded(s + 3) * 99999)}`;
      return {
        en: `Meal fraud attempt — Worker ${wid} tried 2nd lunch`,
        ar: `محاولة احتيال وجبة — العامل ${wid} حاول أخذ غداء ثانٍ`,
        loc_en: `Main cafeteria`,
        loc_ar: `المطعم الرئيسي`,
      };
    }
    case "maintenance":
      return {
        en: `AC unit failure reported — temperature rising`,
        ar: `عطل في وحدة التكييف — ارتفاع درجة الحرارة`,
        loc_en: `Building ${b}, Floor ${floor}`,
        loc_ar: `المبنى ${b}، الطابق ${floor}`,
      };
    case "heat_stress":
      return {
        en: `Heat stress threshold reached — outdoor zones`,
        ar: `بلوغ حد الإجهاد الحراري — المناطق الخارجية`,
        loc_en: `Outdoor work zones`,
        loc_ar: `مناطق العمل الخارجية`,
      };
  }
}

// Featured alerts shown verbatim on the dashboard (newest first)
const FEATURED: { type: AlertType; fid: string; m: number; status: AlertStatus }[] = [
  { type: "overcrowding", fid: "RYD-3", m: 3, status: "new" },
  { type: "ppe_violation", fid: "JED-1", m: 12, status: "new" },
  { type: "fall_detected", fid: "DMM-2", m: 28, status: "acknowledged" },
  { type: "meal_fraud_attempt", fid: "RYD-1", m: 64, status: "acknowledged" },
  { type: "heat_stress", fid: "RYD-2", m: 122, status: "new" },
];

function buildAlerts(): Alert[] {
  const out: Alert[] = [];

  FEATURED.forEach((f, i) => {
    const s = i * 5.5 + 0.3;
    const d = detail(f.type, s);
    out.push({
      id: `ALT-${1000 + i}`,
      type: f.type,
      severity: TYPE_SEVERITY[f.type],
      status: f.status,
      facilityId: f.fid,
      location_ar: d.loc_ar,
      location_en: d.loc_en,
      detail_ar: d.ar,
      detail_en: d.en,
      timestamp: ago({ m: f.m }),
      bbox: VISION_TYPES.includes(f.type)
        ? [0.28 + seeded(s) * 0.2, 0.22 + seeded(s + 1) * 0.2, 0.22, 0.34]
        : undefined,
    });
  });

  const ALL_TYPES = Object.keys(TYPE_SEVERITY) as AlertType[];
  for (let i = FEATURED.length; i < 52; i++) {
    const s = i * 4.13 + 2.1;
    const type = ALL_TYPES[Math.floor(seeded(s) * ALL_TYPES.length)];
    const facility = FACILITIES[Math.floor(seeded(s + 1) * FACILITIES.length)];
    const d = detail(type, s + 2);
    const r = seeded(s + 3);
    const status: AlertStatus = r < 0.3 ? "new" : r < 0.6 ? "acknowledged" : "resolved";
    // weight timestamps toward today
    const within = seeded(s + 4);
    const ts =
      within < 0.55
        ? ago({ m: 5 + Math.floor(seeded(s + 5) * 700) })
        : ago({ d: Math.floor(seeded(s + 6) * 7), h: Math.floor(seeded(s + 7) * 24) });

    out.push({
      id: `ALT-${1000 + i}`,
      type,
      severity: TYPE_SEVERITY[type],
      status,
      facilityId: facility.id,
      location_ar: d.loc_ar,
      location_en: d.loc_en,
      detail_ar: d.ar,
      detail_en: d.en,
      timestamp: ts,
      bbox: VISION_TYPES.includes(type)
        ? [0.2 + seeded(s + 8) * 0.3, 0.18 + seeded(s + 9) * 0.3, 0.18 + seeded(s + 10) * 0.12, 0.28 + seeded(s + 11) * 0.14]
        : undefined,
    });
  }
  return out;
}

export const ALERTS: Alert[] = buildAlerts();
