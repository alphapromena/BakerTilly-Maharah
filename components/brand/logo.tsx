"use client";

import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/provider";

/**
 * Maharah-inspired emblem: a teal→turquoise rounded tile holding a gold mark
 * that reads as a stylized dwelling + sheltering arc (accommodation + care).
 * Gold (#A98445) is the verbatim accent from Maharah's official logo.
 */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={cn("shrink-0", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id="mh-tile" x1="0" y1="0" x2="48" y2="48">
          <stop offset="0" stopColor="#14CCAB" />
          <stop offset="1" stopColor="#0A5246" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill="url(#mh-tile)" />
      {/* sheltering arc */}
      <path
        d="M11 27c0-7.18 5.82-13 13-13s13 5.82 13 13"
        stroke="#A98445"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      {/* dwelling */}
      <path
        d="M16 34V25.2L24 19l8 6.2V34a1 1 0 0 1-1 1h-5v-6h-4v6h-5a1 1 0 0 1-1-1Z"
        fill="#fff"
      />
    </svg>
  );
}

export function Logo({
  variant = "dark",
  className,
}: {
  /** "dark" = light text for dark sidebar; "light" = dark text for white bg */
  variant?: "dark" | "light";
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark size={36} />
      <div
        className={cn(
          "text-[15px] font-bold tracking-tight",
          variant === "dark" ? "text-white" : "text-foreground",
        )}
      >
        {t("brand.company")}
      </div>
    </div>
  );
}
