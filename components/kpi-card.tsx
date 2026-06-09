"use client";

import { TrendingUp, TrendingDown, Minus, type LucideIcon } from "lucide-react";
import { Sparkline } from "@/components/sparkline";
import { ConicRing } from "@/components/conic-ring";
import { cn, fmt } from "@/lib/utils";

export function KpiCard({
  title,
  value,
  icon: Icon,
  trend,
  footer,
  spark,
  sparkColor = "var(--brand-teal)",
  ringValue,
  ringLabel,
  alert,
  onClick,
}: {
  title: string;
  value: number | string;
  icon: LucideIcon;
  trend?: { pct: number };
  footer?: React.ReactNode;
  spark?: number[];
  sparkColor?: string;
  ringValue?: number;
  ringLabel?: React.ReactNode;
  alert?: boolean;
  onClick?: () => void;
}) {
  const dir = trend ? (trend.pct > 0 ? "up" : trend.pct < 0 ? "down" : "flat") : null;

  return (
    <div
      onClick={onClick}
      className={cn(
        "lift group flex min-h-[148px] flex-col overflow-hidden rounded-xl border bg-card p-4",
        onClick && "cursor-pointer",
        alert
          ? "border-danger/25 hover:border-danger/40"
          : "border-border hover:border-primary/25 hover:bg-primary/[0.015]",
      )}
    >
      <div className="flex items-start justify-between">
        <p className="text-[12px] font-medium text-muted-foreground">{title}</p>
        <Icon className={cn("size-4 shrink-0", alert ? "text-danger/70" : "text-muted-foreground/60")} />
      </div>

      <div className="mt-2 flex items-end justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              "text-[34px] font-medium leading-none tabular tracking-tight",
              alert ? "text-danger" : "text-foreground",
            )}
          >
            {typeof value === "number" ? fmt(value) : value}
          </span>
          {trend && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold",
                dir === "up" && "bg-success/12 text-[#0d9668]",
                dir === "down" && "bg-danger/12 text-[#dc2626]",
                dir === "flat" && "bg-secondary text-muted-foreground",
              )}
            >
              {dir === "up" ? <TrendingUp className="size-3" /> : dir === "down" ? <TrendingDown className="size-3" /> : <Minus className="size-3" />}
              <span className="tabular">{trend.pct > 0 ? "+" : ""}{trend.pct}%</span>
            </span>
          )}
        </div>
        {ringValue !== undefined && (
          <ConicRing value={ringValue} size={52} stroke={4}>
            <span className="tabular text-[12px] font-bold text-foreground">{ringLabel ?? `${ringValue}%`}</span>
          </ConicRing>
        )}
      </div>

      {footer && <div className="mt-3">{footer}</div>}

      {spark && (
        <div className="-mx-4 -mb-4 mt-auto pt-3">
          <Sparkline data={spark} height={34} color={sparkColor} />
        </div>
      )}
    </div>
  );
}
