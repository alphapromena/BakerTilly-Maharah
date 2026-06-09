"use client";

import { useEffect, useState } from "react";

const N = 25; // modules per side

function isFinder(x: number, y: number): boolean | null {
  // returns true=dark, false=light if within a finder pattern region, else null
  const finders = [
    [0, 0],
    [N - 7, 0],
    [0, N - 7],
  ];
  for (const [fx, fy] of finders) {
    if (x >= fx && x < fx + 7 && y >= fy && y < fy + 7) {
      const lx = x - fx;
      const ly = y - fy;
      const ring = lx === 0 || lx === 6 || ly === 0 || ly === 6;
      const core = lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4;
      return ring || core;
    }
    // separator quiet zone around finder
    if (x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7) return false;
  }
  return null;
}

function moduleOn(seed: number, x: number, y: number): boolean {
  const v = Math.sin(seed * 374.77 + x * 92.31 + y * 17.13) * 43758.5453;
  return v - Math.floor(v) > 0.52;
}

export function DynamicQR({
  size = 196,
  interval = 30,
  onRefresh,
}: {
  size?: number;
  interval?: number;
  onRefresh?: () => void;
}) {
  const [seed, setSeed] = useState(1);
  const [left, setLeft] = useState(interval);

  useEffect(() => {
    const id = window.setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          setSeed((s) => s + 1);
          onRefresh?.();
          return interval;
        }
        return l - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [interval, onRefresh]);

  const cell = size / N;
  const mods: { x: number; y: number }[] = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const f = isFinder(x, y);
      const on = f === null ? moduleOn(seed, x, y) : f;
      if (on) mods.push({ x, y });
    }
  }

  // progress ring geometry — drawn around the white QR plate
  const pad = 12; // px padding between ring and QR plate
  const stroke = 3;
  const ringSize = size + pad * 2 + stroke * 2;
  const r = (ringSize - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - left / interval);

  return (
    <div className="flex flex-col items-center">
      <div className="relative grid place-items-center" style={{ width: ringSize, height: ringSize }}>
        {/* circular progress ring */}
        <svg
          width={ringSize}
          height={ringSize}
          viewBox={`0 0 ${ringSize} ${ringSize}`}
          className="absolute inset-0 -rotate-90"
        >
          <circle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={r}
            fill="none"
            stroke="var(--brand-teal)"
            strokeOpacity={0.1}
            strokeWidth={stroke}
          />
          <circle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={r}
            fill="none"
            stroke="var(--brand-teal)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 1s linear" }}
          />
        </svg>

        {/* QR plate with cross-fading matrix keyed by seed */}
        <div className="rounded-2xl bg-white p-3 shadow-soft ring-1 ring-black/5">
          <svg
            key={seed}
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="block animate-fade-in"
          >
            <rect width={size} height={size} fill="#fff" />
            {mods.map((m, i) => (
              <rect
                key={i}
                x={m.x * cell}
                y={m.y * cell}
                width={cell + 0.5}
                height={cell + 0.5}
                rx={cell * 0.18}
                fill="#0a2620"
              />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
