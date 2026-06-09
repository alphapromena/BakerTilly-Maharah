"use client";

import { memo } from "react";
import { Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";

export const WorkerPin = memo(function WorkerPin({
  initials,
  color,
  sos,
  hasTask,
  selected,
}: {
  initials: string;
  color: string;
  sos?: boolean;
  hasTask?: boolean;
  selected?: boolean;
}) {
  return (
    <div className="relative flex cursor-pointer flex-col items-center">
      {/* GPS accuracy radius — static ring + animated pulse, anchored on the tip */}
      <span
        aria-hidden
        className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 rounded-full"
        style={{ width: 44, height: 44, background: "rgba(45,127,249,0.10)", border: "1px solid rgba(45,127,249,0.30)" }}
      />
      <span
        aria-hidden
        className="accuracy-pulse absolute bottom-0 left-1/2 rounded-full"
        style={{ background: "rgba(45,127,249,0.22)" }}
      />

      {/* teardrop */}
      <div
        className={cn(
          "relative grid place-items-center transition-transform",
          selected && "scale-125",
          sos && "animate-sos",
        )}
        style={{
          width: 26,
          height: 26,
          background: color,
          borderRadius: "50% 50% 50% 0",
          transform: "rotate(45deg)",
          border: "2px solid #fff",
          boxShadow: "0 1px 3px rgba(10,38,32,0.4)",
          zIndex: selected ? 5 : 1,
        }}
      >
        <span className="text-[9px] font-bold leading-none text-white" style={{ transform: "rotate(-45deg)" }}>
          {initials}
        </span>
      </div>

      {/* active-task badge */}
      {hasTask && (
        <span
          className="absolute -top-1 left-1/2 grid size-3.5 -translate-x-[2px] place-items-center rounded-full bg-brand-gold text-white ring-2 ring-white"
          style={{ zIndex: 6 }}
        >
          <Briefcase className="size-2" />
        </span>
      )}
    </div>
  );
});
