import type { TrackingStatus } from "@/lib/types";
import { FACILITIES } from "@/lib/mock-data";

export interface TrackingFilters {
  /** facility region_en, "" = all */
  region: string;
  /** facility city_en, "" = all */
  city: string;
  statuses: TrackingStatus[];
}

export const DEFAULT_FILTERS: TrackingFilters = {
  region: "",
  city: "",
  statuses: [],
};

export interface RegionOpt {
  key: string;
  ar: string;
  en: string;
}

// The 13 administrative regions of Saudi Arabia (excluding the "All" option).
// `key` matches a facility's region_en where facilities exist in that region.
export const REGIONS: RegionOpt[] = [
  { key: "Riyadh", ar: "الرياض", en: "Riyadh Region" },
  { key: "Makkah", ar: "مكة المكرمة", en: "Makkah Region" },
  { key: "Madinah", ar: "المدينة المنورة", en: "Madinah Region" },
  { key: "Eastern Province", ar: "الشرقية", en: "Eastern Province" },
  { key: "Al Qassim", ar: "القصيم", en: "Qassim" },
  { key: "Asir", ar: "عسير", en: "Asir" },
  { key: "Tabuk", ar: "تبوك", en: "Tabuk" },
  { key: "Hail", ar: "حائل", en: "Hail" },
  { key: "Al-Jouf", ar: "الجوف", en: "Al-Jouf" },
  { key: "Najran", ar: "نجران", en: "Najran" },
  { key: "Al-Baha", ar: "الباحة", en: "Al-Baha" },
  { key: "Jazan", ar: "جازان", en: "Jazan" },
  { key: "Northern Borders", ar: "الحدود الشمالية", en: "Northern Borders" },
];

export interface CityOpt {
  en: string;
  ar: string;
}

/** Cities that have facilities (and therefore workers) in the given region. */
export function citiesForRegion(regionKey: string): CityOpt[] {
  const seen = new Map<string, CityOpt>();
  for (const f of FACILITIES) {
    if (f.region_en === regionKey && !seen.has(f.city_en)) {
      seen.set(f.city_en, { en: f.city_en, ar: f.city_ar });
    }
  }
  return [...seen.values()];
}
