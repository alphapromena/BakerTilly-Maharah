// Business-intelligence mock data for the Analytics page.
// Kept in standalone exported objects for easy editing.

export interface SectorRequest {
  key: string;
  ar: string;
  en: string;
  value: number;
  /** % change vs last month */
  change: number;
}

/** Worker requests received from clients this month, grouped by sector. */
export const REQUESTS_BY_SECTOR: SectorRequest[] = [
  { key: "healthcare", ar: "الرعاية الصحية", en: "Healthcare", value: 487, change: 14.2 },
  { key: "industrial", ar: "الصناعي", en: "Industrial", value: 412, change: 9.8 },
  { key: "hospitality", ar: "الضيافة", en: "Hospitality", value: 356, change: 18.6 },
  { key: "retail", ar: "التجزئة", en: "Retail", value: 298, change: 6.1 },
  { key: "construction", ar: "الإنشاءات", en: "Construction", value: 245, change: -3.4 },
  { key: "domestic", ar: "الخدمة المنزلية", en: "Domestic Services", value: 189, change: 11.0 },
  { key: "logistics", ar: "النقل والخدمات اللوجستية", en: "Transportation & Logistics", value: 134, change: 7.7 },
  { key: "education", ar: "التعليم", en: "Education", value: 87, change: 22.5 },
];

export const REQUESTS_TOTAL = REQUESTS_BY_SECTOR.reduce((a, s) => a + s.value, 0); // 2,208
export const REQUESTS_MOM_CHANGE = 12.4; // overall % vs last month

export interface GeoRow {
  key: string;
  ar: string;
  en: string;
  requests: number;
  clients: number;
}

/** Where requests originate — by administrative region, last 30 days. */
export const GEO_DISTRIBUTION: GeoRow[] = [
  { key: "riyadh", ar: "الرياض", en: "Riyadh", requests: 752, clients: 142 },
  { key: "makkah", ar: "مكة المكرمة", en: "Makkah", requests: 568, clients: 98 },
  { key: "eastern", ar: "الشرقية", en: "Eastern Province", requests: 412, clients: 87 },
  { key: "madinah", ar: "المدينة المنورة", en: "Madinah", requests: 187, clients: 41 },
  { key: "qassim", ar: "القصيم", en: "Qassim", requests: 134, clients: 28 },
  { key: "asir", ar: "عسير", en: "Asir", requests: 89, clients: 19 },
  { key: "tabuk", ar: "تبوك", en: "Tabuk", requests: 67, clients: 14 },
  { key: "hail", ar: "حائل", en: "Hail", requests: 45, clients: 11 },
];
