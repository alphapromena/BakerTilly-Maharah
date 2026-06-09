"use client";

import { cn } from "@/lib/utils";
import type { Alert } from "@/lib/types";

const severityStroke: Record<string, string> = {
  critical: "#ef4444",
  high: "#f59e0b",
  medium: "#2d7ff9",
  low: "#94a3b8",
};

/** Blurred CCTV-style placeholder with an AI bounding-box overlay. */
export function CctvTile({
  alert,
  label,
  className,
}: {
  alert: Alert;
  label?: string;
  className?: string;
}) {
  const [bx, by, bw, bh] = alert.bbox ?? [0.3, 0.25, 0.25, 0.4];
  const color = severityStroke[alert.severity];
  return (
    <div className={cn("relative aspect-video w-full overflow-hidden rounded-lg bg-zinc-800", className)}>
      {/* faux camera scene */}
      <div className="absolute inset-0 bg-gradient-to-br from-zinc-600 via-zinc-700 to-zinc-900" />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 3px)",
        }}
      />
      <div className="absolute inset-0 backdrop-blur-[2px]" />

      {/* bounding box */}
      <div
        className="absolute rounded-[3px] border-2"
        style={{
          left: `${bx * 100}%`,
          top: `${by * 100}%`,
          width: `${bw * 100}%`,
          height: `${bh * 100}%`,
          borderColor: color,
          boxShadow: `0 0 0 1px rgba(0,0,0,0.4), 0 0 14px ${color}66`,
        }}
      >
        <span
          className="absolute -top-5 start-0 whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-semibold text-white"
          style={{ background: color }}
        >
          {label}
        </span>
      </div>

      {/* HUD */}
      <div className="absolute start-2 top-2 flex items-center gap-1.5 rounded bg-black/40 px-1.5 py-0.5 text-[10px] font-medium text-white/90">
        <span className="size-1.5 rounded-full bg-red-500 live-dot relative" />
        REC
      </div>
      <div className="absolute end-2 bottom-2 rounded bg-black/40 px-1.5 py-0.5 text-[10px] tabular text-white/80">
        CAM-{alert.id.slice(-2)}
      </div>
    </div>
  );
}
