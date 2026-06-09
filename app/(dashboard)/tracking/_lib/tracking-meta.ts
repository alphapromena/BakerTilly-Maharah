import type { TrackingStatus } from "@/lib/types";

export const STATUS_COLOR: Record<TrackingStatus, string> = {
  active: "#10b981",
  idle: "#f59e0b",
  offline: "#94a3b8",
  sos: "#ef4444",
};

export const STATUS_KEY: Record<TrackingStatus, string> = {
  active: "tracking.statusActive",
  idle: "tracking.statusIdle",
  offline: "tracking.statusOffline",
  sos: "tracking.statusSos",
};

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
