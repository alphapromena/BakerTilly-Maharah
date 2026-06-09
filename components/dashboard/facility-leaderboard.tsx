"use client";

import { useRouter } from "next/navigation";
import { Sparkline } from "@/components/sparkline";
import { FACILITY_LEADERBOARD } from "@/lib/mock-data";
import { facilityStatusColor } from "@/lib/ui-meta";
import { useI18n } from "@/lib/i18n/provider";

export function FacilityLeaderboard() {
  const router = useRouter();
  const { tf } = useI18n();

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      {FACILITY_LEADERBOARD.map(({ facility, occ, spark }, i) => (
        <button
          key={facility.id}
          onClick={() => router.push(`/facilities/${facility.id}`)}
          className="lift flex flex-col rounded-xl border border-border bg-card p-3 text-start"
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="truncate text-[12px] font-medium text-foreground">{tf(facility, "name")}</span>
            <span className="size-2 shrink-0 rounded-full" style={{ background: facilityStatusColor[facility.status] }} />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="tabular text-xl font-semibold text-foreground">{occ}%</span>
            <span className="text-[10px] text-muted-foreground">#{i + 1}</span>
          </div>
          <div className="mt-2">
            <Sparkline data={spark} height={26} color={facilityStatusColor[facility.status]} fill />
          </div>
        </button>
      ))}
    </div>
  );
}
