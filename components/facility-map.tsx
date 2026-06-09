"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Minimize2 } from "lucide-react";
import { FACILITIES } from "@/lib/mock-data";
import { facilityStatusColor } from "@/lib/ui-meta";
import { useI18n } from "@/lib/i18n/provider";
import { seeded, cn } from "@/lib/utils";
import { KSA_VIEW, KSA_PROVINCES, projectLngLat } from "@/components/ksa-geo";
import type { Facility, FacilityStatus } from "@/lib/types";

interface Box { x: number; y: number; w: number; h: number }
const FULL: Box = { x: 0, y: 0, w: KSA_VIEW.w, h: KSA_VIEW.h };
const ASPECT = KSA_VIEW.w / KSA_VIEW.h;
const MIN_W = KSA_VIEW.w * 0.12;

const statusRank: Record<FacilityStatus, number> = { healthy: 0, attention: 1, critical: 2 };
const pinStroke: Record<FacilityStatus, string> = { healthy: "#0a5246", attention: "#b45309", critical: "#b91c1c" };

const CITIES: { en: string; ar: string; lng: number; lat: number }[] = [
  { en: "Riyadh", ar: "الرياض", lng: 46.68, lat: 24.71 },
  { en: "Jeddah", ar: "جدة", lng: 39.19, lat: 21.49 },
  { en: "Mecca", ar: "مكة", lng: 39.86, lat: 21.39 },
  { en: "Medina", ar: "المدينة", lng: 39.57, lat: 24.52 },
  { en: "Dammam", ar: "الدمام", lng: 50.1, lat: 26.43 },
  { en: "Khobar", ar: "الخبر", lng: 50.21, lat: 26.28 },
  { en: "Tabuk", ar: "تبوك", lng: 36.57, lat: 28.38 },
  { en: "Hail", ar: "حائل", lng: 41.69, lat: 27.52 },
  { en: "Abha", ar: "أبها", lng: 42.5, lat: 18.22 },
];

interface Pt { f: Facility; x: number; y: number }
interface Cluster { x: number; y: number; members: Pt[]; status: FacilityStatus }

export function FacilityMap() {
  const router = useRouter();
  const { tf, t, locale } = useI18n();

  // project each facility to map space, with small deterministic scatter so
  // co-located (same-city) facilities can de-cluster as you zoom in
  const points = useMemo<Pt[]>(
    () =>
      FACILITIES.map((f, i) => {
        const { x, y } = projectLngLat(f.lng, f.lat);
        const a = seeded(i * 1.7 + 0.3) * Math.PI * 2;
        const r = 3 + seeded(i * 2.3 + 1.1) * 15;
        return { f, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r };
      }),
    [],
  );

  const cities = useMemo(
    () => CITIES.map((c) => ({ ...c, ...projectLngLat(c.lng, c.lat) })),
    [],
  );

  const counts = useMemo(() => {
    const c = { healthy: 0, attention: 0, critical: 0 } as Record<FacilityStatus, number>;
    for (const f of FACILITIES) c[f.status] += 1;
    return c;
  }, []);

  const [view, setView] = useState<Box>(FULL);
  const [target, setTarget] = useState<Box>(FULL);
  const [hover, setHover] = useState<Pt | null>(null);
  const viewRef = useRef<Box>(FULL);
  const rafRef = useRef<number>(0);

  // smooth viewBox tween toward target
  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    const from = { ...viewRef.current };
    const t0 = performance.now();
    const dur = 440;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      const v: Box = {
        x: from.x + (target.x - from.x) * e,
        y: from.y + (target.y - from.y) * e,
        w: from.w + (target.w - from.w) * e,
        h: from.h + (target.h - from.h) * e,
      };
      viewRef.current = v;
      setView(v);
      if (k < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target]);

  const zoomed = target.w < KSA_VIEW.w - 1;

  // cluster using the *target* zoom so groupings stay stable during the tween
  const clusters = useMemo<Cluster[]>(() => {
    const thr = target.w * 0.045;
    const out: Cluster[] = [];
    for (const p of points) {
      let placed = false;
      for (const c of out) {
        if (Math.hypot(c.x - p.x, c.y - p.y) <= thr) {
          c.members.push(p);
          c.x = (c.x * (c.members.length - 1) + p.x) / c.members.length;
          c.y = (c.y * (c.members.length - 1) + p.y) / c.members.length;
          if (statusRank[p.f.status] > statusRank[c.status]) c.status = p.f.status;
          placed = true;
          break;
        }
      }
      if (!placed) out.push({ x: p.x, y: p.y, members: [p], status: p.f.status });
    }
    return out;
  }, [points, target.w]);

  // round to a fixed precision so SSR and client emit byte-identical strings —
  // raw floats (via Math.sin in seeded) can differ in trailing digits across
  // JS engines and cause a hydration mismatch.
  const pct = (px: number, py: number) => ({
    left: `${(((px - view.x) / view.w) * 100).toFixed(4)}%`,
    top: `${(((py - view.y) / view.h) * 100).toFixed(4)}%`,
  });

  function zoomToCluster(c: Cluster) {
    let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
    for (const m of c.members) {
      mnx = Math.min(mnx, m.x); mxx = Math.max(mxx, m.x);
      mny = Math.min(mny, m.y); mxy = Math.max(mxy, m.y);
    }
    const cx = (mnx + mxx) / 2, cy = (mny + mxy) / 2;
    let w = Math.max((mxx - mnx) * 2.6, (mxy - mny) * 2.6 * ASPECT, MIN_W);
    w = Math.min(w, KSA_VIEW.w);
    const h = w / ASPECT;
    const x = Math.max(0, Math.min(cx - w / 2, KSA_VIEW.w - w));
    const y = Math.max(0, Math.min(cy - h / 2, KSA_VIEW.h - h));
    setTarget({ x, y, w, h });
  }

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-border bg-gradient-to-b from-[#f7faf9] to-[#eaf2ef]" dir="ltr">
      <div className="relative w-full" style={{ aspectRatio: `${KSA_VIEW.w} / ${KSA_VIEW.h}` }}>
        <svg
          viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label="Saudi Arabia facilities map"
        >
          <g>
            {KSA_PROVINCES.map((p) => (
              <path
                key={p.en}
                d={p.d}
                fill="rgba(14,124,102,0.06)"
                stroke="rgba(14,124,102,0.30)"
                strokeWidth={0.8}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        </svg>

        {/* overlay: city labels, pins, clusters */}
        <div className="pointer-events-none absolute inset-0">
          {cities.map((c) => {
            const p = pct(c.x, c.y);
            return (
              <span
                key={c.en}
                className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[11px] font-medium text-slate-500"
                style={{ ...p, textShadow: "0 1px 2px rgba(255,255,255,0.9)" }}
              >
                {locale === "ar" ? c.ar : c.en}
              </span>
            );
          })}

          {clusters.map((c, i) => {
            const p = pct(c.x, c.y);
            const color = facilityStatusColor[c.status];
            if (c.members.length === 1) {
              const pt = c.members[0];
              const isHover = hover?.f.id === pt.f.id;
              return (
                <button
                  key={pt.f.id}
                  className="pointer-events-auto absolute"
                  style={{ ...p, transform: "translate(-50%,-100%)", zIndex: isHover ? 30 : 10 }}
                  onMouseEnter={() => setHover(pt)}
                  onMouseLeave={() => setHover((h) => (h?.f.id === pt.f.id ? null : h))}
                  onClick={() => router.push(`/facilities/${pt.f.id}`)}
                >
                  <svg
                    width={isHover ? 17 : 13}
                    height={isHover ? 22 : 17}
                    viewBox="0 0 24 32"
                    className="drop-shadow-[0_1px_2px_rgba(10,38,32,0.4)] transition-all"
                  >
                    {pt.f.status === "critical" && (
                      <circle cx="12" cy="12" r="6" fill={color} opacity="0.4">
                        <animate attributeName="r" values="6;12;6" dur="1.5s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.45;0;0.45" dur="1.5s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <path
                      d="M12 0C5.4 0 0 5.4 0 12c0 9 12 20 12 20s12-11 12-20C24 5.4 18.6 0 12 0Z"
                      fill={color}
                      stroke={pinStroke[pt.f.status]}
                      strokeWidth="1"
                    />
                    <circle cx="12" cy="12" r="4.4" fill="#fff" />
                  </svg>
                </button>
              );
            }
            return (
              <button
                key={`c-${i}`}
                className="pointer-events-auto absolute grid place-items-center rounded-full border-2 border-white text-[12px] font-bold text-white shadow-[0_2px_6px_rgba(10,38,32,0.35)] transition-transform hover:scale-110"
                style={{
                  ...p,
                  width: 28,
                  height: 28,
                  transform: "translate(-50%,-50%)",
                  background: color,
                  zIndex: 20,
                }}
                onClick={() => zoomToCluster(c)}
                title={`${c.members.length}`}
              >
                <span className="tabular">{c.members.length}</span>
              </button>
            );
          })}

          {/* hover card */}
          {hover && (
            <div
              className="absolute z-40 w-[176px] -translate-x-1/2 rounded-lg border border-border bg-card p-2.5"
              style={{
                ...pct(hover.x, hover.y),
                marginTop: -64,
                boxShadow: "0 1px 4px rgba(15,23,42,0.08), 0 8px 24px rgba(15,23,42,0.14)",
              }}
            >
              <div className="text-xs font-semibold text-foreground">{tf(hover.f, "name")}</div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>{tf(hover.f, "city")}</span>
                <span className="tabular font-medium text-foreground">
                  {Math.round((hover.f.current_occupancy / hover.f.capacity) * 100)}%
                </span>
              </div>
              {hover.f.alerts_count > 0 && (
                <div className="mt-1 flex items-center gap-1 text-[11px] font-medium text-danger">
                  <span className="size-1.5 rounded-full bg-danger" />
                  <span className="tabular">{hover.f.alerts_count}</span> {locale === "ar" ? "تنبيه نشط" : "active alerts"}
                </div>
              )}
            </div>
          )}
        </div>

        {/* reset zoom */}
        {zoomed && (
          <button
            onClick={() => setTarget(FULL)}
            className="absolute end-3 top-3 z-30 inline-flex items-center gap-1.5 rounded-lg border border-border bg-card/90 px-2.5 py-1.5 text-[12px] font-medium text-foreground shadow-soft backdrop-blur-sm transition-colors hover:bg-card"
          >
            <Minimize2 className="size-3.5" />
            {locale === "ar" ? "إعادة الضبط" : "Reset"}
          </button>
        )}
      </div>

      {/* legend */}
      <div className="absolute bottom-3 start-3 z-10 rounded-lg border border-border bg-card/85 px-3 py-2 backdrop-blur-sm">
        <LegendRow color="#10b981" label={t("dashboard.mapLegendHealthy")} n={counts.healthy} />
        <LegendRow color="#f59e0b" label={t("dashboard.mapLegendAttention")} n={counts.attention} />
        <LegendRow color="#ef4444" label={t("dashboard.mapLegendCritical")} n={counts.critical} pulse />
      </div>
    </div>
  );
}

function LegendRow({ color, label, n, pulse }: { color: string; label: string; n: number; pulse?: boolean }) {
  return (
    <div className="flex items-center gap-2 py-0.5 text-[11px]">
      <span className="relative flex size-2">
        {pulse && <span className="live-dot absolute inline-flex size-2 rounded-full" style={{ background: color }} />}
        <span className="relative inline-flex size-2 rounded-full" style={{ background: color }} />
      </span>
      <span className={cn("text-muted-foreground")}>{label}</span>
      <span className="tabular ms-auto ps-2 font-semibold text-foreground">{n}</span>
    </div>
  );
}
