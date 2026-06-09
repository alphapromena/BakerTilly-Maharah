"use client";

/** Lightweight smooth SVG sparkline. Stretches to its container width. */
export function Sparkline({
  data,
  height = 32,
  color = "var(--brand-teal)",
  strokeWidth = 1.5,
  fill = false,
  className,
}: {
  data: number[];
  height?: number;
  color?: string;
  strokeWidth?: number;
  fill?: boolean;
  className?: string;
}) {
  const n = data.length;
  if (n < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const W = 100;
  const pad = 2;
  const pts = data.map((v, i) => ({
    x: (i / (n - 1)) * W,
    y: pad + (1 - (v - min) / span) * (height - pad * 2),
  }));

  // Catmull-Rom → cubic bezier for a smooth line
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y} ${c2x} ${c2y} ${p2.x} ${p2.y}`;
  }

  const gid = `sk-${Math.round(pts[0].y * 1000)}-${n}-${Math.round(max)}`;

  return (
    <svg
      viewBox={`0 0 ${W} ${height}`}
      width="100%"
      height={height}
      preserveAspectRatio="none"
      className={className}
      aria-hidden
    >
      {fill && (
        <>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.18} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path
            d={`${d} L ${W} ${height} L 0 ${height} Z`}
            fill={`url(#${gid})`}
            stroke="none"
          />
        </>
      )}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        opacity={0.7}
      />
    </svg>
  );
}
