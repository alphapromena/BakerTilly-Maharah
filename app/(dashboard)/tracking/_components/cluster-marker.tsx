"use client";

import { memo } from "react";

export const ClusterMarker = memo(function ClusterMarker({ count }: { count: number }) {
  // size scales with the number of workers in the cluster
  const size = Math.min(58, 30 + Math.log2(count + 1) * 5);
  return (
    <div
      className="grid cursor-pointer place-items-center rounded-full border-2 border-white font-bold text-white"
      style={{
        width: size,
        height: size,
        fontSize: size > 46 ? 14 : 12,
        background: "radial-gradient(circle at 35% 30%, #14ccab, #0e7c66)",
        boxShadow: "0 2px 8px rgba(10,38,32,0.35)",
      }}
    >
      <span className="tabular">{count}</span>
    </div>
  );
});
