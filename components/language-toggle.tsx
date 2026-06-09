"use client";

import { Languages } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, toggle } = useI18n();
  return (
    <button
      onClick={toggle}
      title={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary",
        className,
      )}
    >
      <Languages className="size-4 text-muted-foreground" />
      <span>{locale === "ar" ? "English" : "العربية"}</span>
    </button>
  );
}
