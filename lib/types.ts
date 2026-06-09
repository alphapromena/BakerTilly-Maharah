export type Locale = "ar" | "en";

export type FacilityStatus = "healthy" | "attention" | "critical";
export type FacilityType = "industrial" | "hospitality" | "mixed";

export interface Facility {
  id: string;
  name_ar: string;
  name_en: string;
  city_ar: string;
  city_en: string;
  region_en: string;
  capacity: number;
  current_occupancy: number;
  /** position on the stylized SVG map, 0..100 in both axes */
  x: number;
  y: number;
  lat: number;
  lng: number;
  status: FacilityStatus;
  alerts_count: number;
  type: FacilityType;
  meals_today: number;
  buildings: number;
}

export type WorkerStatus = "active" | "on_leave" | "off_site" | "checked_out";

export interface Worker {
  id: string; // Iqama, e.g. M-2204589
  name_ar: string;
  name_en: string;
  nationality_ar: string;
  nationality_en: string;
  nationalityKey: string;
  sector_ar: string;
  sector_en: string;
  sectorKey: string;
  facilityId: string;
  building: string;
  room: string;
  bed: string;
  status: WorkerStatus;
  iqamaExpiry: string; // ISO date
  mealToday: "served" | "pending" | "fraud_attempt";
  lastSeen_ar: string;
  lastSeen_en: string;
  avatarHue: number;
}

export type AlertType =
  | "overcrowding"
  | "ppe_violation"
  | "fall_detected"
  | "fight_detected"
  | "smoking"
  | "loitering"
  | "meal_fraud_attempt"
  | "maintenance"
  | "heat_stress";

export type Severity = "critical" | "high" | "medium" | "low";
export type AlertStatus = "new" | "acknowledged" | "resolved";

export interface Alert {
  id: string;
  type: AlertType;
  severity: Severity;
  status: AlertStatus;
  facilityId: string;
  location_ar: string;
  location_en: string;
  detail_ar: string;
  detail_en: string;
  timestamp: string; // ISO
  /** for AI-vision cards: normalized bounding box [x,y,w,h] in 0..1 */
  bbox?: [number, number, number, number];
}

export type MealType = "breakfast" | "lunch" | "dinner";
export type MealStatus = "served" | "fraud_attempt" | "no_show";

export interface MealRecord {
  id: string;
  workerId: string;
  mealType: MealType;
  timestamp: string;
  status: MealStatus;
  facilityId: string;
  cafeteria_ar: string;
  cafeteria_en: string;
  staff_ar: string;
  staff_en: string;
}

export type ActivityType =
  | "meal_served"
  | "check_in"
  | "check_out"
  | "alert"
  | "maintenance_report"
  | "ppe_compliance"
  | "ai_detection";

export interface ActivityEvent {
  id: string;
  type: ActivityType;
  facilityId: string;
  desc_ar: string;
  desc_en: string;
  timestamp: string;
  severity?: Severity;
}

// ── Internal messaging (chat) ───────────────────────────────────────────────
export type ConversationKind = "direct" | "group" | "broadcast";
export type ChatCategory = "workers" | "teams" | "broadcasts";
export type ChatFilter = "all" | ChatCategory | "pinned";
export type MessageSender = "me" | "them" | "system";
export type ForeignLang = "ur" | "bn" | "en" | "ar";
export type MessageKind = "text" | "image" | "voice" | "system" | "action";
export type ReadState = "delivered" | "read";

export interface VoiceNote {
  /** e.g. "0:18" */
  duration: string;
  /** normalized waveform heights, 0..1 */
  bars: number[];
}

export interface ActionCard {
  kind: "leave_request" | "maintenance";
  title_ar: string;
  title_en: string;
  detail_ar: string;
  detail_en: string;
}

export interface ChatMessage {
  id: string;
  sender: MessageSender;
  /** shown for group / broadcast messages from others */
  senderName_ar?: string;
  senderName_en?: string;
  kind: MessageKind;
  text_ar?: string;
  text_en?: string;
  /** foreign-language original, shown beneath the translation when auto-translate is on */
  original?: { lang: ForeignLang; text: string };
  image?: boolean;
  voice?: VoiceNote;
  action?: ActionCard;
  /** display clock, locale-independent Latin time e.g. "14:32" */
  time: string;
  read?: ReadState;
  /** day divider rendered above this message, if any */
  divider_ar?: string;
  divider_en?: string;
}

export interface WorkerContext {
  name_ar: string;
  name_en: string;
  iqama: string;
  hue: number;
  status: WorkerStatus;
  nationality_ar: string;
  nationality_en: string;
  facility_ar: string;
  facility_en: string;
  building: string;
  bed: string;
  mealsToday: number;
  lastSeen_ar: string;
  lastSeen_en: string;
  entitlements_ar: string;
  entitlements_en: string;
  events: { time: string; label_ar: string; label_en: string }[];
}

// ── Live worker tracking ────────────────────────────────────────────────────
export type TrackingStatus = "active" | "idle" | "offline" | "sos";

export interface WorkerPosition {
  workerId: string;
  lng: number;
  lat: number;
  status: TrackingStatus;
  /** ISO timestamp of the last GPS ping */
  lastUpdated: string;
  /** recent positions, oldest → newest, [lng, lat] */
  trail: [number, number][];
}

export interface Conversation {
  id: string;
  kind: ConversationKind;
  category: ChatCategory;
  name_ar: string;
  name_en: string;
  subtitle_ar?: string;
  subtitle_en?: string;
  hue: number;
  online?: boolean;
  pinned?: boolean;
  unread: number;
  /** ISO timestamp of last activity (relative to DEMO_NOW) */
  timestamp: string;
  preview_ar: string;
  preview_en: string;
  members?: number;
  recipients?: number;
  /** present only for worker direct chats — drives the right context panel */
  worker?: WorkerContext;
  messages: ChatMessage[];
}
