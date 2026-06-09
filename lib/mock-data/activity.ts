import type { ActivityEvent, ActivityType, Severity } from "@/lib/types";
import { seeded } from "@/lib/utils";
import { FACILITIES } from "./facilities";
import { WORKERS } from "./workers";
import { ago } from "./base";

const TYPES: { t: ActivityType; w: number }[] = [
  { t: "meal_served", w: 0.34 },
  { t: "check_in", w: 0.2 },
  { t: "check_out", w: 0.12 },
  { t: "ai_detection", w: 0.12 },
  { t: "ppe_compliance", w: 0.1 },
  { t: "maintenance_report", w: 0.07 },
  { t: "alert", w: 0.05 },
];

function pickType(r: number): ActivityType {
  let acc = 0;
  for (const x of TYPES) {
    acc += x.w;
    if (r <= acc) return x.t;
  }
  return "meal_served";
}

function describe(
  type: ActivityType,
  s: number,
): { ar: string; en: string; severity?: Severity } {
  const worker = WORKERS[Math.floor(seeded(s) * WORKERS.length)];
  switch (type) {
    case "meal_served":
      return {
        en: `${worker.name_en} served lunch`,
        ar: `قُدّم الغداء لـ ${worker.name_ar}`,
      };
    case "check_in":
      return {
        en: `${worker.name_en} checked in`,
        ar: `سجّل ${worker.name_ar} الدخول`,
      };
    case "check_out":
      return {
        en: `${worker.name_en} checked out`,
        ar: `سجّل ${worker.name_ar} الخروج`,
      };
    case "ai_detection":
      return {
        en: `AI camera flagged PPE check`,
        ar: `نبّهت كاميرا الذكاء الاصطناعي لفحص معدات الوقاية`,
        severity: "medium",
      };
    case "ppe_compliance":
      return {
        en: `PPE compliance verified at gate`,
        ar: `تم التحقق من معدات الوقاية عند البوابة`,
      };
    case "maintenance_report":
      return {
        en: `Maintenance ticket opened — plumbing`,
        ar: `فُتحت تذكرة صيانة — سباكة`,
        severity: "low",
      };
    case "alert":
      return {
        en: `Critical alert raised`,
        ar: `تم رفع تنبيه حرج`,
        severity: "critical",
      };
  }
}

function buildActivity(): ActivityEvent[] {
  const out: ActivityEvent[] = [];
  for (let i = 0; i < 120; i++) {
    const s = i * 1.97 + 0.4;
    const type = pickType(seeded(s));
    const facility = FACILITIES[Math.floor(seeded(s + 1) * FACILITIES.length)];
    const d = describe(type, s + 2);
    // heavily weighted to the last few hours
    const minutesAgo =
      seeded(s + 3) < 0.7
        ? 1 + Math.floor(seeded(s + 4) * 180)
        : 180 + Math.floor(seeded(s + 5) * 1200);
    out.push({
      id: `ACT-${20000 + i}`,
      type,
      facilityId: facility.id,
      desc_ar: d.ar,
      desc_en: d.en,
      timestamp: ago({ m: minutesAgo }),
      severity: d.severity,
    });
  }
  return out.sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp));
}

export const ACTIVITY: ActivityEvent[] = buildActivity();
