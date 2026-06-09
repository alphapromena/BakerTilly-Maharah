"use client";

import { useState } from "react";
import { Users, ShieldCheck, Bell, Cable, Palette, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

const ITEMS: { key: string; labelKey: string; icon: LucideIcon }[] = [
  { key: "users", labelKey: "settings.users", icon: Users },
  { key: "roles", labelKey: "settings.roles", icon: ShieldCheck },
  { key: "notifications", labelKey: "settings.notifications", icon: Bell },
  { key: "integrations", labelKey: "settings.integrations", icon: Cable },
  { key: "branding", labelKey: "settings.branding", icon: Palette },
];

export default function SettingsPage() {
  const { t } = useI18n();
  const [selected, setSelected] = useState("users");
  const active = ITEMS.find((i) => i.key === selected) ?? ITEMS[0];
  const ActiveIcon = active.icon;

  return (
    <div>
      <PageHeader title={t("settings.title")} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
        {/* Vertical nav */}
        <Card className="lg:col-span-1">
          <CardContent className="px-2 py-2">
            <nav className="space-y-0.5">
              {ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = item.key === selected;
                return (
                  <button
                    key={item.key}
                    onClick={() => setSelected(item.key)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                    )}
                  >
                    <Icon className="size-[18px] shrink-0" />
                    <span className="truncate text-start">{t(item.labelKey)}</span>
                  </button>
                );
              })}
            </nav>
          </CardContent>
        </Card>

        {/* Empty state */}
        <Card className="lg:col-span-3">
          <CardContent className="flex min-h-[420px] flex-col items-center justify-center px-6 py-12 text-center">
            <div className="grid size-20 place-items-center rounded-full bg-primary/10 text-primary">
              <ActiveIcon className="size-9" />
            </div>
            <h2 className="mt-6 text-lg font-semibold tracking-tight text-foreground">
              {t(active.labelKey)}
            </h2>
            <p className="mt-2 text-sm font-medium text-muted-foreground">
              {t("common.comingSoon")}
            </p>
            <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {t("common.comingSoonDesc")}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
