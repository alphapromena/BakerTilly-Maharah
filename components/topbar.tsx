"use client";

import { Menu, Search, Bell } from "lucide-react";
import { LanguageToggle } from "@/components/language-toggle";
import { DemoModeSwitch } from "@/components/demo/demo-mode-switch";
import { Avatar } from "@/components/ui/avatar";
import { useI18n } from "@/lib/i18n/provider";
import { useApp } from "@/lib/state/app-store";
import { KPIS } from "@/lib/mock-data";

function formatDate(now: Date, locale: "ar" | "en"): string {
  const greg = new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-nu-latn" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    calendar: "gregory",
  }).format(now);
  if (locale === "ar") {
    const hijri = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", {
      day: "numeric",
      month: "long",
    }).format(now);
    return `${greg} · ${hijri}هـ`;
  }
  return greg;
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { t, locale } = useI18n();
  const { now } = useApp();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-card/80 px-4 backdrop-blur-md lg:px-6">
      <button
        onClick={onMenu}
        className="grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary lg:hidden"
      >
        <Menu className="size-5" />
      </button>

      <div className="hidden items-center gap-2 text-sm text-muted-foreground md:flex">
        <span className="relative flex size-2">
          <span className="live-dot absolute inline-flex size-2 rounded-full bg-success/70" />
          <span className="relative inline-flex size-2 rounded-full bg-success" />
        </span>
        <span className="tabular">{formatDate(now, locale)}</span>
      </div>

      <div className="relative ms-auto hidden max-w-xs flex-1 md:block">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          placeholder={t("common.searchPlaceholder")}
          className="h-9 w-full rounded-lg border border-border bg-secondary/60 ps-9 pe-3 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:bg-card"
        />
      </div>

      <div className="ms-auto flex items-center gap-2 md:ms-0">
        <DemoModeSwitch />
        <LanguageToggle />
        <button className="relative grid size-9 place-items-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-secondary">
          <Bell className="size-4" />
          <span className="absolute -end-1 -top-1 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold text-white tabular">
            {KPIS.criticalAlerts}
          </span>
        </button>
        <div className="flex items-center gap-2 ps-1">
          <Avatar name="Omar Al-Harbi" hue={172} size={34} />
          <div className="hidden leading-tight lg:block">
            <div className="text-sm font-medium">
              {locale === "ar" ? "عمر الحربي" : "Omar Al-Harbi"}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {locale === "ar" ? "مدير العمليات" : "Operations Manager"}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
