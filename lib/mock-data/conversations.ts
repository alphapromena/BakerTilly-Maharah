import type { Conversation, ChatMessage, WorkerContext } from "@/lib/types";
import { ago } from "./base";

// A soft pseudo-waveform for voice notes (deterministic, looks organic).
const WAVE = [
  0.3, 0.55, 0.42, 0.8, 0.65, 0.95, 0.7, 0.5, 0.85, 0.6, 0.4, 0.72, 0.9, 0.58,
  0.46, 0.78, 0.62, 0.34, 0.68, 0.88, 0.52, 0.4, 0.6, 0.5, 0.74, 0.44, 0.66,
  0.82, 0.38, 0.56,
];

// ── Ahmad Hassan (#2) — the headline conversation ───────────────────────────
const AHMAD_CONTEXT: WorkerContext = {
  name_ar: "أحمد حسن",
  name_en: "Ahmad Hassan",
  iqama: "M-2204589",
  hue: 28,
  status: "active",
  nationality_ar: "باكستاني",
  nationality_en: "Pakistani",
  facility_ar: "مرفق الرياض 1",
  facility_en: "Riyadh Facility 1",
  building: "B — 312",
  bed: "2",
  mealsToday: 1,
  lastSeen_ar: "المطعم الرئيسي",
  lastSeen_en: "Main cafeteria",
  entitlements_ar: "2 من 3",
  entitlements_en: "2 of 3",
  events: [
    { time: "12:30", label_ar: "تم استلام وجبة الغداء", label_en: "Lunch taken" },
    { time: "07:15", label_ar: "تسجيل دخول في المرفق", label_en: "Check-in at facility" },
    { time: "أمس", label_ar: "تم رفع تذكرة صيانة", label_en: "Maintenance ticket filed" },
  ],
};

const AHMAD_THREAD: ChatMessage[] = [
  {
    id: "ah-1",
    sender: "them",
    kind: "text",
    divider_ar: "أمس",
    divider_en: "Yesterday",
    text_ar: "السلام عليكم. أعمل في المرفق منذ 3 أشهر، وأود الاستفسار عن الوجبات",
    text_en:
      "Peace be upon you. I've worked at the facility for 3 months and would like to ask about the meals.",
    original: {
      lang: "ur",
      text: "السلام علیکم۔ میں 3 ماہ سے سہولت میں کام کر رہا ہوں، کھانوں کے بارے میں پوچھنا چاہتا ہوں۔",
    },
    time: "14:32",
  },
  {
    id: "ah-2",
    sender: "me",
    kind: "text",
    text_ar: "وعليكم السلام أحمد. تفضل، كيف يمكنني المساعدة؟",
    text_en: "Peace be upon you, Ahmad. Please go ahead — how can I help?",
    time: "14:35",
    read: "read",
  },
  {
    id: "ah-3",
    sender: "them",
    kind: "image",
    text_ar: "اليوم وجبة الغداء كانت ناقصة",
    text_en: "Today the lunch meal was incomplete.",
    original: { lang: "ur", text: "آج دوپہر کا کھانا نامکمل تھا۔" },
    time: "14:38",
  },
  {
    id: "ah-4",
    sender: "system",
    kind: "system",
    text_ar: "تم تسجيل شكوى — رقم المرجع ‎#5247",
    text_en: "Complaint logged — reference #5247",
    time: "14:40",
  },
  {
    id: "ah-5",
    sender: "me",
    kind: "text",
    text_ar: "تم تسجيل ملاحظتك. سيتم التحقيق مع المطبخ اليوم.",
    text_en: "Your note has been logged. We'll investigate with the kitchen today.",
    time: "14:42",
    read: "read",
  },
  {
    id: "ah-6",
    sender: "me",
    kind: "text",
    text_ar: "تم التواصل مع المطبخ. الوجبة جاهزة الآن في المطعم.",
    text_en: "The kitchen has been contacted. Your meal is now ready in the cafeteria.",
    time: "15:15",
    read: "read",
  },
  {
    id: "ah-7",
    sender: "them",
    kind: "voice",
    voice: { duration: "0:18", bars: WAVE },
    time: "15:20",
  },
  {
    id: "ah-8",
    sender: "system",
    kind: "system",
    divider_ar: "اليوم",
    divider_en: "Today",
    text_ar: "أحمد استلم وجبة الغداء — مسجّلة في النظام",
    text_en: "Ahmad received lunch — recorded in the system",
    time: "12:30",
  },
  {
    id: "ah-9",
    sender: "them",
    kind: "text",
    text_ar: "السلام عليكم. الوجبة اليوم لم تكن متاحة. هل يمكن المساعدة؟",
    text_en: "Peace be upon you. Today's meal was not available. Can you help?",
    original: {
      lang: "ur",
      text: "السلام علیکم۔ آج کھانا دستیاب نہیں تھا۔ کیا مدد ہو سکتی ہے؟",
    },
    time: "14:08",
  },
];

// ── Mohammed Ali (#7) — supervisor, includes a leave-request action card ─────
const MOHAMMED_CONTEXT: WorkerContext = {
  name_ar: "محمد علي عبدالله",
  name_en: "Mohammed Ali Abdullah",
  iqama: "M-2261043",
  hue: 205,
  status: "active",
  nationality_ar: "مصري",
  nationality_en: "Egyptian",
  facility_ar: "مرفق الرياض 3",
  facility_en: "Riyadh Facility 3",
  building: "A — 104",
  bed: "1",
  mealsToday: 2,
  lastSeen_ar: "مكتب المشرف",
  lastSeen_en: "Supervisor office",
  entitlements_ar: "3 من 3",
  entitlements_en: "3 of 3",
  events: [
    { time: "13:05", label_ar: "تم استلام وجبة الغداء", label_en: "Lunch taken" },
    { time: "06:50", label_ar: "تسجيل دخول في المرفق", label_en: "Check-in at facility" },
    { time: "أمس", label_ar: "تم تقديم طلب إجازة", label_en: "Leave request submitted" },
  ],
};

const MOHAMMED_THREAD: ChatMessage[] = [
  {
    id: "mo-1",
    sender: "them",
    kind: "text",
    divider_ar: "أمس",
    divider_en: "Yesterday",
    text_ar: "مساء الخير. لدي طلب إجازة قصير للأسبوع القادم.",
    text_en: "Good evening. I have a short leave request for next week.",
    time: "16:20",
  },
  {
    id: "mo-2",
    sender: "them",
    kind: "action",
    action: {
      kind: "leave_request",
      title_ar: "طلب إجازة",
      title_en: "Leave request",
      detail_ar: "إجازة سنوية · 3 أيام · 15–17 يونيو",
      detail_en: "Annual leave · 3 days · Jun 15–17",
    },
    time: "16:21",
  },
  {
    id: "mo-3",
    sender: "me",
    kind: "text",
    text_ar: "حاضر، سأراجع الطلب وأعود إليك.",
    text_en: "Sure, I'll review the request and get back to you.",
    time: "16:45",
    read: "read",
  },
  {
    id: "mo-4",
    sender: "them",
    kind: "text",
    text_ar: "حاضر، سأرسل التقرير قبل نهاية الدوام",
    text_en: "Will do, I'll send the report before the end of the shift.",
    time: "17:02",
  },
];

// ── Lighter threads for the remaining conversations ─────────────────────────
const RIYADH_TEAM_THREAD: ChatMessage[] = [
  {
    id: "rt-1",
    sender: "them",
    senderName_ar: "سارة القحطاني",
    senderName_en: "Sara Al-Qahtani",
    kind: "text",
    divider_ar: "اليوم",
    divider_en: "Today",
    text_ar: "بدأنا جولة التفتيش الصباحية في المبنى A.",
    text_en: "We've started the morning inspection round in Building A.",
    time: "09:40",
  },
  {
    id: "rt-2",
    sender: "them",
    senderName_ar: "خالد الدوسري",
    senderName_en: "Khalid Al-Dosari",
    kind: "text",
    text_ar: "تم الانتهاء من جولة التفتيش. 3 ملاحظات بسيطة، التقرير مرفق.",
    text_en: "Inspection round complete. 3 minor notes, report attached.",
    time: "14:18",
  },
  {
    id: "rt-3",
    sender: "me",
    kind: "text",
    text_ar: "ممتاز، شكراً للفريق. سأراجع الملاحظات الآن.",
    text_en: "Excellent, thanks team. I'll review the notes now.",
    time: "14:22",
    read: "delivered",
  },
];

const LEADERSHIP_THREAD: ChatMessage[] = [
  {
    id: "ld-1",
    sender: "them",
    senderName_ar: "نورة العتيبي",
    senderName_en: "Noura Al-Otaibi",
    kind: "text",
    divider_ar: "اليوم",
    divider_en: "Today",
    text_ar: "اجتماع المراجعة الأسبوعية يوم الإثنين الساعة 10:00 ص",
    text_en: "Weekly review meeting on Monday at 10:00 AM",
    time: "13:30",
  },
  {
    id: "ld-2",
    sender: "me",
    kind: "text",
    text_ar: "تمام، سأجهّز ملخص مؤشرات العمليات.",
    text_en: "Got it, I'll prepare the operations KPI summary.",
    time: "13:34",
    read: "read",
  },
];

const BROADCAST_THREAD: ChatMessage[] = [
  {
    id: "bc-1",
    sender: "me",
    kind: "text",
    divider_ar: "اليوم",
    divider_en: "Today",
    text_ar:
      "تنبيه: درجات حرارة عالية متوقعة غداً. يرجى أخذ الاحتياطات اللازمة وشرب الماء بانتظام.",
    text_en:
      "Alert: high temperatures expected tomorrow. Please take the necessary precautions and drink water regularly.",
    time: "12:30",
    read: "read",
  },
  {
    id: "bc-2",
    sender: "system",
    kind: "system",
    text_ar: "تم التسليم إلى 15,247 مستلِم",
    text_en: "Delivered to 15,247 recipients",
    time: "12:30",
  },
];

const MOMRAH_THREAD: ChatMessage[] = [
  {
    id: "mm-1",
    sender: "me",
    kind: "text",
    divider_ar: "اليوم",
    divider_en: "Today",
    text_ar: "تم رفع تقرير الربع السنوي عبر بوابة الامتثال.",
    text_en: "The quarterly report has been submitted via the compliance portal.",
    time: "10:15",
    read: "read",
  },
  {
    id: "mm-2",
    sender: "them",
    kind: "text",
    text_ar: "تم استلام التقرير الربع سنوي. سأوافيكم بالملاحظات نهاية الأسبوع.",
    text_en: "Quarterly report received. Will revert by end of week with feedback.",
    original: { lang: "en", text: "Quarterly report received. Will revert by end of week with feedback." },
    time: "11:05",
  },
];

const MAINTENANCE_THREAD: ChatMessage[] = [
  {
    id: "mt-1",
    sender: "them",
    senderName_ar: "فهد الزهراني",
    senderName_en: "Fahad Al-Zahrani",
    kind: "text",
    divider_ar: "أمس",
    divider_en: "Yesterday",
    text_ar: "تم استلام تذكرة الصيانة ‎#2847 — مكيف الغرفة 312، المبنى B",
    text_en: "Maintenance ticket #2847 received — AC unit, Room 312, Building B",
    time: "15:48",
  },
  {
    id: "mt-2",
    sender: "me",
    kind: "text",
    text_ar: "شكراً. الأولوية عالية، الغرفة مأهولة.",
    text_en: "Thanks. High priority, the room is occupied.",
    time: "15:52",
    read: "read",
  },
];

const HOSPITAL_THREAD: ChatMessage[] = [
  {
    id: "hp-1",
    sender: "me",
    kind: "text",
    divider_ar: "قبل يومين",
    divider_en: "2 days ago",
    text_ar: "شكراً دكتور خالد على المتابعة. ما آخر تحديث عن حالة العامل؟",
    text_en: "Thank you Dr. Khalid for following up. What's the latest on the worker's status?",
    time: "18:20",
    read: "read",
  },
  {
    id: "hp-2",
    sender: "them",
    kind: "text",
    text_ar: "الحالة مستقرة، ومن المتوقع الخروج صباح الغد.",
    text_en: "Patient stable, discharge expected tomorrow morning.",
    original: { lang: "en", text: "Patient stable, discharge expected tomorrow morning." },
    time: "18:35",
  },
];

export const CONVERSATIONS: Conversation[] = [
  {
    id: "c-riyadh-team",
    kind: "group",
    category: "teams",
    name_ar: "مرفق الرياض 1 — الفريق",
    name_en: "Riyadh Facility 1 — Team",
    subtitle_ar: "8 أعضاء",
    subtitle_en: "8 members",
    hue: 168,
    pinned: true,
    unread: 2,
    timestamp: ago({ m: 12 }),
    members: 8,
    preview_ar: "تم الانتهاء من جولة التفتيش. 3 ملاحظات بسيطة، التقرير مرفق.",
    preview_en: "Inspection round complete. 3 minor notes, report attached.",
    messages: RIYADH_TEAM_THREAD,
  },
  {
    id: "c-ahmad",
    kind: "direct",
    category: "workers",
    name_ar: "أحمد حسن",
    name_en: "Ahmad Hassan",
    subtitle_ar: "عامل · M-2204589 · الرياض 1",
    subtitle_en: "Worker · M-2204589 · Riyadh F1",
    hue: 28,
    online: true,
    unread: 1,
    timestamp: ago({ m: 8 }),
    preview_ar: "السلام عليكم. الوجبة اليوم لم تكن متاحة. هل يمكن المساعدة؟",
    preview_en: "Peace be upon you. Today's meal was not available. Can you help?",
    worker: AHMAD_CONTEXT,
    messages: AHMAD_THREAD,
  },
  {
    id: "c-leadership",
    kind: "group",
    category: "teams",
    name_ar: "عمليات مهارة — الإدارة العليا",
    name_en: "Maharah Operations — Leadership",
    subtitle_ar: "6 أعضاء",
    subtitle_en: "6 members",
    hue: 262,
    unread: 0,
    timestamp: ago({ h: 1 }),
    members: 6,
    preview_ar: "اجتماع المراجعة الأسبوعية يوم الإثنين الساعة 10:00 ص",
    preview_en: "Weekly review meeting on Monday at 10:00 AM",
    messages: LEADERSHIP_THREAD,
  },
  {
    id: "c-broadcast",
    kind: "broadcast",
    category: "broadcasts",
    name_ar: "إعلان عام — جميع العمال",
    name_en: "General Broadcast — All Workers",
    subtitle_ar: "15,247 مستلِم",
    subtitle_en: "15,247 recipients",
    hue: 0,
    unread: 0,
    timestamp: ago({ h: 2 }),
    recipients: 15247,
    preview_ar:
      "تنبيه: درجات حرارة عالية متوقعة غداً. يرجى أخذ الاحتياطات اللازمة وشرب الماء بانتظام.",
    preview_en:
      "Alert: high temperatures expected tomorrow. Please take the necessary precautions.",
    messages: BROADCAST_THREAD,
  },
  {
    id: "c-momrah",
    kind: "direct",
    category: "workers",
    name_ar: "وزارة البلديات — منسّق الامتثال",
    name_en: "MOMRAH — Compliance Coordinator",
    subtitle_ar: "منسّق حكومي",
    subtitle_en: "Government coordinator",
    hue: 142,
    unread: 0,
    timestamp: ago({ h: 3 }),
    preview_ar: "تم استلام التقرير الربع سنوي. سأوافيكم بالملاحظات نهاية الأسبوع.",
    preview_en: "Quarterly report received. Will revert by end of week with feedback.",
    messages: MOMRAH_THREAD,
  },
  {
    id: "c-maintenance",
    kind: "group",
    category: "teams",
    name_ar: "مرفق جدة 1 — الصيانة",
    name_en: "Jeddah Facility 1 — Maintenance",
    subtitle_ar: "4 أعضاء",
    subtitle_en: "4 members",
    hue: 32,
    unread: 0,
    timestamp: ago({ d: 1 }),
    members: 4,
    preview_ar: "تم استلام تذكرة الصيانة ‎#2847 — مكيف الغرفة 312، المبنى B",
    preview_en: "Maintenance ticket #2847 received — AC unit, Room 312, Building B",
    messages: MAINTENANCE_THREAD,
  },
  {
    id: "c-mohammed",
    kind: "direct",
    category: "workers",
    name_ar: "محمد علي عبدالله",
    name_en: "Mohammed Ali Abdullah",
    subtitle_ar: "مشرف · مرفق الرياض 3",
    subtitle_en: "Supervisor · Riyadh F3",
    hue: 205,
    unread: 0,
    timestamp: ago({ d: 1, h: 2 }),
    preview_ar: "حاضر، سأرسل التقرير قبل نهاية الدوام",
    preview_en: "Will do, I'll send the report before the end of the shift.",
    worker: MOHAMMED_CONTEXT,
    messages: MOHAMMED_THREAD,
  },
  {
    id: "c-hospital",
    kind: "direct",
    category: "workers",
    name_ar: "طوارئ المستشفى — د. خالد",
    name_en: "Hospital Emergency — Dr. Khalid",
    subtitle_ar: "جهة اتصال طبية",
    subtitle_en: "Hospital contact",
    hue: 348,
    unread: 0,
    timestamp: ago({ d: 2 }),
    preview_ar: "الحالة مستقرة، ومن المتوقع الخروج صباح الغد.",
    preview_en: "Patient stable, discharge expected tomorrow morning.",
    messages: HOSPITAL_THREAD,
  },
];

export const DEFAULT_CONVERSATION_ID = "c-ahmad";

/** the demo "incoming worker message" appended to Ahmad's thread */
export const INCOMING_DEMO_MESSAGE: ChatMessage = {
  id: "ah-incoming",
  sender: "them",
  kind: "text",
  text_ar: "شكراً جزيلاً على المساعدة السريعة. تم استلام الوجبة الآن 🙏",
  text_en: "Thank you so much for the quick help. I've received the meal now 🙏",
  original: { lang: "ur", text: "تیز مدد کا بہت شکریہ۔ مجھے ابھی کھانا مل گیا ہے 🙏" },
  time: "14:31",
};

export function getConversation(id: string): Conversation | undefined {
  return CONVERSATIONS.find((c) => c.id === id);
}

// ── Worker-app side ─────────────────────────────────────────────────────────
// The worker (Ahmad) sees the same headline thread as the admin, just from the
// opposite perspective. Conversation #1 reuses AHMAD_THREAD verbatim — single
// source of truth — so the two sides never drift.
export type WorkerAvatar = "facility" | "medical" | "broadcast" | "roommates";

export interface WorkerConvo {
  id: string;
  name_ar: string;
  name_en: string;
  preview_ar: string;
  preview_en: string;
  timeLabel_ar: string;
  timeLabel_en: string;
  unread: number;
  pinned?: boolean;
  avatar: WorkerAvatar;
  online?: boolean;
  /** when true, opening this row shows Ahmad's shared thread (mirrors the admin side) */
  mirrorsAdmin?: boolean;
  members?: number;
}

export const WORKER_CONVERSATIONS: WorkerConvo[] = [
  {
    id: "w-facility",
    name_ar: "إدارة مرفق الرياض 1",
    name_en: "Riyadh Facility 1 Management",
    // mirrors the admin Ahmad thread — last bubble is the manager's reply (ah-6)
    preview_ar: "تم التواصل مع المطبخ. الوجبة جاهزة الآن في المطعم.",
    preview_en: "The kitchen has been contacted. Your meal is now ready in the cafeteria.",
    timeLabel_ar: "أمس 15:15",
    timeLabel_en: "Yesterday 15:15",
    unread: 1,
    avatar: "facility",
    online: true,
    mirrorsAdmin: true,
  },
  {
    id: "w-medical",
    name_ar: "الخدمات الطبية",
    name_en: "Medical Services",
    preview_ar: "موعدك القادم: الأحد 14 يونيو، 10:00 ص",
    preview_en: "Your next appointment: Sunday 14 June, 10:00 AM",
    timeLabel_ar: "قبل يومين",
    timeLabel_en: "2 days ago",
    unread: 0,
    avatar: "medical",
  },
  {
    id: "w-announcements",
    name_ar: "إعلانات مهارة",
    name_en: "Maharah Announcements",
    preview_ar: "تنبيه: درجات حرارة عالية متوقعة غداً. يرجى أخذ الاحتياطات.",
    preview_en: "Alert: high temperatures expected tomorrow. Please take precautions.",
    timeLabel_ar: "قبل ساعتين",
    timeLabel_en: "2 hours ago",
    unread: 1,
    pinned: true,
    avatar: "broadcast",
  },
  {
    id: "w-roommates",
    name_ar: "زملاء الغرفة B-312",
    name_en: "Roommates B-312",
    preview_ar: "خلصت دوامي، شكراً جزيلاً",
    preview_en: "Finished my shift, thanks a lot",
    timeLabel_ar: "هذا الصباح",
    timeLabel_en: "This morning",
    unread: 0,
    avatar: "roommates",
    members: 5,
  },
];

/** The manager identity shown at the top of the worker's thread view. */
export const WORKER_THREAD_MANAGER = {
  name_ar: "إدارة مرفق الرياض 1",
  name_en: "Riyadh Facility 1 Management",
  hue: 168,
};
