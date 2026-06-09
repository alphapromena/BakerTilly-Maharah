import {
  Users,
  LogIn,
  LogOut,
  Wrench,
  HardHat,
  ScanFace,
  Flame,
  Cigarette,
  PersonStanding,
  AlertOctagon,
  UtensilsCrossed,
  ShieldAlert,
  TriangleAlert,
  Activity,
  type LucideIcon,
} from "lucide-react";
import type {
  AlertType,
  ActivityType,
  Severity,
  AlertStatus,
  FacilityStatus,
  WorkerStatus,
} from "@/lib/types";
import type { ToastTone } from "@/lib/state/app-store";

type Tone = "neutral" | "teal" | "gold" | "success" | "warning" | "danger" | "info";

export const severityTone: Record<Severity, Tone> = {
  critical: "danger",
  high: "warning",
  medium: "info",
  low: "neutral",
};

export const severityToast: Record<Severity, ToastTone> = {
  critical: "danger",
  high: "warning",
  medium: "info",
  low: "info",
};

export const alertStatusTone: Record<AlertStatus, Tone> = {
  new: "danger",
  acknowledged: "warning",
  resolved: "success",
};

export const facilityStatusTone: Record<FacilityStatus, Tone> = {
  healthy: "success",
  attention: "warning",
  critical: "danger",
};

/** hex for map pins / dots */
export const facilityStatusColor: Record<FacilityStatus, string> = {
  healthy: "#10b981",
  attention: "#f59e0b",
  critical: "#ef4444",
};

export const workerStatusTone: Record<WorkerStatus, Tone> = {
  active: "success",
  on_leave: "warning",
  off_site: "info",
  checked_out: "neutral",
};

export const alertTypeIcon: Record<AlertType, LucideIcon> = {
  overcrowding: Users,
  ppe_violation: HardHat,
  fall_detected: PersonStanding,
  fight_detected: AlertOctagon,
  smoking: Cigarette,
  loitering: ScanFace,
  meal_fraud_attempt: UtensilsCrossed,
  maintenance: Wrench,
  heat_stress: Flame,
};

export const activityIcon: Record<ActivityType, LucideIcon> = {
  meal_served: UtensilsCrossed,
  check_in: LogIn,
  check_out: LogOut,
  alert: TriangleAlert,
  maintenance_report: Wrench,
  ppe_compliance: HardHat,
  ai_detection: ScanFace,
};

export const activityTone: Record<ActivityType, Tone> = {
  meal_served: "teal",
  check_in: "success",
  check_out: "neutral",
  alert: "danger",
  maintenance_report: "warning",
  ppe_compliance: "info",
  ai_detection: "gold",
};

export const toneText: Record<Tone, string> = {
  neutral: "text-muted-foreground",
  teal: "text-primary",
  gold: "text-brand-gold",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  info: "text-info",
};

export const toneBg: Record<Tone, string> = {
  neutral: "bg-secondary",
  teal: "bg-primary/10",
  gold: "bg-brand-gold/12",
  success: "bg-success/12",
  warning: "bg-warning/15",
  danger: "bg-danger/12",
  info: "bg-info/12",
};

export const toneDot: Record<Tone, string> = {
  neutral: "bg-muted-foreground",
  teal: "bg-primary",
  gold: "bg-brand-gold",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
};

export { Activity, ShieldAlert };
