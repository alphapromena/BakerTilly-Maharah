import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format an integer with thousands separators, always Latin digits. */
export function fmt(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

/** Clamp helper. */
export function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}

/**
 * Relative time ("2 min ago" / "منذ دقيقتين") from an ISO/Date against a
 * reference "now". Locale-aware, Latin digits, demo-friendly buckets.
 */
export function timeAgo(
  date: string | Date,
  now: Date,
  locale: "ar" | "en",
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const diffMs = now.getTime() - d.getTime();
  const sec = Math.max(1, Math.round(diffMs / 1000));
  const min = Math.round(sec / 60);
  const hr = Math.round(min / 60);
  const day = Math.round(hr / 24);

  if (locale === "ar") {
    if (sec < 60) return "الآن";
    if (min < 60) return min === 1 ? "منذ دقيقة" : min === 2 ? "منذ دقيقتين" : `منذ ${min} دقيقة`;
    if (hr < 24) return hr === 1 ? "منذ ساعة" : hr === 2 ? "منذ ساعتين" : `منذ ${hr} ساعات`;
    return day === 1 ? "منذ يوم" : day === 2 ? "منذ يومين" : `منذ ${day} أيام`;
  }
  if (sec < 60) return "just now";
  if (min < 60) return `${min} min ago`;
  if (hr < 24) return `${hr} hr ago`;
  return `${day} day${day > 1 ? "s" : ""} ago`;
}

/** Deterministic pseudo-random in [0,1) from a numeric seed (stable mock data). */
export function seeded(seed: number): number {
  const x = Math.sin(seed * 99991 + 0.137) * 43758.5453;
  return x - Math.floor(x);
}

/** Pick from an array using a seed. */
export function pick<T>(arr: readonly T[], seed: number): T {
  return arr[Math.floor(seeded(seed) * arr.length)];
}
