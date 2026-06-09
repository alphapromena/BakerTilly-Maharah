import type { MealRecord, MealType, MealStatus } from "@/lib/types";
import { seeded } from "@/lib/utils";
import { WORKERS } from "./workers";
import { getFacility } from "./facilities";
import { DEMO_NOW, ago } from "./base";

const STAFF = [
  { ar: "خالد العتيبي", en: "Khalid Al-Otaibi" },
  { ar: "سعد القحطاني", en: "Saad Al-Qahtani" },
  { ar: "ناصر الدوسري", en: "Nasser Al-Dosari" },
  { ar: "فهد الشمري", en: "Fahad Al-Shammari" },
  { ar: "ماجد الغامدي", en: "Majed Al-Ghamdi" },
];

const CAFETERIAS = [
  { ar: "المطعم الرئيسي", en: "Main Cafeteria" },
  { ar: "مطعم المبنى ب", en: "Building B Cafeteria" },
  { ar: "المطعم الشمالي", en: "North Cafeteria" },
];

function mealTypeForHour(h: number): MealType {
  if (h < 10) return "breakfast";
  if (h < 16) return "lunch";
  return "dinner";
}

function buildMeals(): MealRecord[] {
  const out: MealRecord[] = [];
  // ~560 records across today, weighted to breakfast+lunch already passed
  for (let i = 0; i < 560; i++) {
    const s = i * 2.91 + 0.7;
    const worker = WORKERS[Math.floor(seeded(s) * WORKERS.length)];
    const facility = getFacility(worker.facilityId)!;
    // hour between 06:00 and now (14:30) mostly
    const hour = 6 + Math.floor(seeded(s + 1) * 8.5);
    const minute = Math.floor(seeded(s + 2) * 60);
    const minutesAgo = Math.max(
      1,
      Math.round((DEMO_NOW.getHours() * 60 + DEMO_NOW.getMinutes()) - (hour * 60 + minute)),
    );
    const r = seeded(s + 3);
    const status: MealStatus =
      r < 0.04 ? "fraud_attempt" : r < 0.08 ? "no_show" : "served";
    const staff = STAFF[Math.floor(seeded(s + 4) * STAFF.length)];
    const caf = CAFETERIAS[Math.floor(seeded(s + 5) * CAFETERIAS.length)];

    out.push({
      id: `MEAL-${10000 + i}`,
      workerId: worker.id,
      mealType: mealTypeForHour(hour),
      timestamp: ago({ m: minutesAgo }),
      status,
      facilityId: facility.id,
      cafeteria_ar: caf.ar,
      cafeteria_en: caf.en,
      staff_ar: staff.ar,
      staff_en: staff.en,
    });
  }
  return out.sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp));
}

export const MEALS: MealRecord[] = buildMeals();

export function mealsByFacility(id: string): MealRecord[] {
  return MEALS.filter((m) => m.facilityId === id);
}
