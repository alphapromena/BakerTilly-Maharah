/**
 * Fixed reference "now" for the demo. All mock timestamps are derived from this
 * constant (never Date.now()) so server and client render identically — no
 * hydration mismatch — while the live clock in the app store advances forward
 * from here during the demo.
 *
 * 2026-06-02, 14:30 Riyadh time (AST, UTC+3).
 */
export const DEMO_NOW = new Date("2026-06-02T14:30:00+03:00");

/** minutes/hours/days before DEMO_NOW as an ISO string */
export function ago(opts: { d?: number; h?: number; m?: number }): string {
  const ms =
    (opts.d ?? 0) * 86400000 + (opts.h ?? 0) * 3600000 + (opts.m ?? 0) * 60000;
  return new Date(DEMO_NOW.getTime() - ms).toISOString();
}
