"use client";

import { useMemo } from "react";
import { ACTIVITY } from "@/lib/mock-data";
import { useApp } from "@/lib/state/app-store";
import { useI18n } from "@/lib/i18n/provider";
import { activityIcon, activityTone, toneBg, toneText, toneDot } from "@/lib/ui-meta";
import { getFacility } from "@/lib/mock-data";
import { timeAgo, cn } from "@/lib/utils";
import type { ActivityEvent } from "@/lib/types";

export function ActivityFeed({
  facilityId,
  limit = 18,
}: {
  facilityId?: string;
  limit?: number;
}) {
  const { extraActivity, now } = useApp();
  const { tf, locale } = useI18n();

  const events = useMemo<ActivityEvent[]>(() => {
    const merged = [...extraActivity, ...ACTIVITY];
    const filtered = facilityId
      ? merged.filter((e) => e.facilityId === facilityId)
      : merged;
    return filtered.slice(0, limit);
  }, [extraActivity, facilityId, limit]);

  return (
    <ul className="divide-y divide-border">
      {events.map((e) => {
        const Icon = activityIcon[e.type];
        const tone = activityTone[e.type];
        const facility = getFacility(e.facilityId);
        return (
          <li
            key={e.id}
            className="flex items-center gap-3 py-2.5 first:pt-0 animate-fade-in"
          >
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", toneBg[tone], toneText[tone])}>
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-foreground">{tf(e, "desc")}</p>
              <p className="truncate text-xs text-muted-foreground">
                {facility ? tf(facility, "name") : ""}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="whitespace-nowrap text-xs text-muted-foreground tabular">
                {timeAgo(e.timestamp, now, locale)}
              </span>
              <span className={cn("size-2 rounded-full", toneDot[tone])} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
