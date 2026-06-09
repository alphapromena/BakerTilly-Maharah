"use client";

/**
 * Occupancy ring with a teal→gold conic gradient (gold = approaching capacity)
 * and a small dot indicator at the current position.
 */
export function ConicRing({
  value,
  size = 56,
  stroke = 5,
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  children?: React.ReactNode;
}) {
  const v = Math.min(100, Math.max(0, value));
  const angle = -90 + (v / 100) * 360;
  const dot = stroke + 2;

  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(from -90deg, #0e7c66 0%, #14ccab ${v * 0.55}%, #a98445 ${v}%, rgba(15,23,42,0.06) ${v}% 100%)`,
          mask: `radial-gradient(farthest-side, transparent calc(100% - ${stroke}px), #000 calc(100% - ${stroke}px))`,
          WebkitMask: `radial-gradient(farthest-side, transparent calc(100% - ${stroke}px), #000 calc(100% - ${stroke}px))`,
        }}
      />
      {/* position dot */}
      <div
        className="absolute inset-0"
        style={{ transform: `rotate(${angle}deg)` }}
      >
        <span
          className="absolute start-1/2 rounded-full bg-brand-gold ring-2 ring-card"
          style={{ top: stroke / 2 - dot / 2, width: dot, height: dot, transform: "translateX(-50%)" }}
        />
      </div>
      {children && <span className="relative grid place-items-center">{children}</span>}
    </div>
  );
}
