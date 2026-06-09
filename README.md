# Maharah — Smart Accommodation Platform (UI Prototype)

> **منصة الإسكان الذكي — نموذج واجهة المستخدم**

A bilingual (Arabic-RTL / English) click-through UI prototype of an **AI-powered Smart
Accommodation Management Platform** for **Maharah Human Resources Company** (Saudi Exchange,
ticker **1831**). It demonstrates centralized monitoring of 40+ worker-housing facilities and
~15,000 workers across Saudi Arabia: live operations dashboard, AI computer-vision safety
detection, meal & uniform anti-fraud, worker welfare, and government compliance reporting.

**English** — This is a sales-pitch prototype: a polished, realistic-looking front end built to
tell a story to executives during a live demo. It runs entirely in the browser.

**العربية** — هذا نموذج أولي لعرض المبيعات: واجهة أمامية أنيقة وواقعية المظهر صُمّمت لسرد قصة
المنتج أمام الإدارة التنفيذية أثناء عرض حي. يعمل بالكامل داخل المتصفح.

> ⚠️ **Frontend prototype only.** No backend, no database, no real authentication. Every figure,
> worker, facility, alert, and meal is **static mock data** in `lib/mock-data/`, crafted to look
> real. Nothing is persisted; "live" counters and demo actions are simulated in the browser.

---

## ✨ What's inside

| Screen | Route | Highlights |
|--------|-------|-----------|
| Login / Landing | `/login` | Branded sign-in (any credentials work) |
| Operations Dashboard | `/` | 5 KPIs, stylized KSA map with status pins, live activity feed, active-alerts panel, 30-day occupancy chart |
| Facilities | `/facilities` | Filterable/searchable table of all 42 facilities |
| Facility Detail | `/facilities/RYD-1` | Tabs: Overview · Workers · Buildings (room heatmap) · Meals · Maintenance · Compliance |
| **Live Tracking** | `/tracking` | **Real-time worker GPS map** (Mapbox) with clustering, heatmap, movement trails, GPS-accuracy pulse, filters, and SOS |
| Worker Directory | `/workers` | 300+ workers, filters, profile drawer |
| AI Vision Alerts | `/alerts` | CCTV-style tiles with AI bounding boxes, detail drawer |
| Meals & Anti-Fraud | `/meals` | Live meal log with fraud highlights |
| Worker App preview | `/apps/worker` | Phone frame · **dynamic meal QR that rotates every 30s** |
| Cafeteria App preview | `/apps/staff` | Tablet scanner · success / fraud / phone-less scenarios |
| Compliance & Reports | `/compliance` | MOMRAH gauge, Iqama expiry, welfare scores, gov integrations |
| Analytics | `/analytics` | Meals, nationality, sector, incidents, energy, turnover-risk |
| Settings | `/settings` | Skeleton (Users / Roles / Notifications / Integrations / Branding) |

**Bilingual & RTL:** Arabic is the **default** locale (full RTL). Toggle to English in the header —
every label, menu, and status is translated. Numbers stay in Latin digits in both languages
(modern Saudi corporate convention). Dates show Gregorian (+ Hijri in Arabic).

**Demo Mode** (header toggle, the gold switch): reveals a floating presenter panel with buttons to
**trigger a critical alert**, **simulate meal fraud**, **add a check-in**, and **resolve the top
alert** — each fires a live UI update and toast. KPI counters also drift upward on their own so the
dashboard feels alive during a long pitch.

---

## 🎨 Brand

Extracted from Maharah's public site and logo (see `DESIGN_NOTES.md`):
deep petrol **teal `#0E7C66`**, confirmed logo **gold `#A98445`**, bright brand **turquoise `#14CCAB`**.
Fonts: **IBM Plex Sans Arabic** (Arabic) + **Inter** (Latin).

---

## 🚀 Run locally

```bash
pnpm install
pnpm dev
# open http://localhost:3000   (Arabic/RTL by default)
```

Production build:

```bash
pnpm build && pnpm start
```

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 ·
lucide-react · recharts · **react-map-gl / MapLibre** (Live Tracking). Light theme; tokens are CSS
variables so dark mode can be added later.

---

## 🗺️ Live Tracking map provider (Mapbox)

The **`/tracking`** page renders real worker positions on a map using the **Mapbox stack**
(`react-map-gl`). It is designed to **never break during a demo**:

- **No token →** the map falls back to free **CARTO / OpenStreetMap** raster tiles (a desaturated,
  professional basemap). Everything — pins, clustering, heatmap, trails, SOS — works with no key.
- **With a Mapbox token →** it upgrades to Mapbox's `light-v11` vector style automatically.

**To enable real Mapbox tiles (optional):**

1. Create a free account at **[mapbox.com](https://account.mapbox.com/)** (no credit card for the
   free tier — 50k map loads/month).
2. Go to **Account → Tokens** and copy your **Default public token** (starts with `pk.`).
3. Paste it into **`.env.local`** at the project root:
   ```
   NEXT_PUBLIC_MAPBOX_TOKEN=pk.your_token_here
   ```
4. Restart `pnpm dev`. The provider switch lives at the top of
   `app/(dashboard)/tracking/_components/tracking-map.tsx`.

> The same `.env.local` also exposes `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` for teams that prefer Google
> Maps; the current build renders via Mapbox/MapLibre.

## ☁️ Deploy (one-click Vercel)

1. Push this folder to a Git repo.
2. Import it at [vercel.com/new](https://vercel.com/new) — framework auto-detects as **Next.js**.
3. No environment variables required. Deploy. Done.

---

## 🖼️ Screenshots

> _Add captures here before sending the deck._

| Dashboard (AR) | Dashboard (EN) | Worker App QR | Cafeteria scan |
|---|---|---|---|
| _screenshot_ | _screenshot_ | _screenshot_ | _screenshot_ |

---

## 🎤 Suggested demo script (≈6 minutes)

1. **Open `/login`** — Maharah branding, in Arabic. Click **Sign in** (any credentials).
2. **Operations Dashboard** — point out the 5 KPIs (15,247 workers, 42 facilities, 87% occupancy,
   ~42k meals today, active alerts). Hover the **map** — facility tooltips; the red pins pulse.
3. **Toggle to English** in the header to show full bilingual support, then back to Arabic.
4. **Flip on Demo Mode** (gold switch). In the presenter panel, click **"Trigger critical alert"** —
   a new alert slides into the panel and a toast appears. Click **"Add worker check-in"** — the
   activity feed updates and the counter ticks.
5. **Click a facility** (e.g. Riyadh Facility 1) — walk the tabs: **Buildings** room heatmap,
   **Meals** log (fraud rows highlighted), **Compliance** checklist + Iqama expiry.
6. **AI Vision Alerts** — open a card: CCTV frame with the AI bounding box, confidence score, and a
   timeline of similar events. This is the safety story.
7. **Worker App** (`/apps/worker`) — open **Meal QR**: the headline feature. Watch the QR **rotate
   every 30 seconds** with the countdown bar — anti-fraud by design.
8. **Cafeteria App** (`/apps/staff`) — click **"Simulate successful scan"** → green eligibility card,
   then **"Mark as served"** (the served counter increments). Click **"Simulate fraud attempt"** →
   red "already took lunch" + "show supervisor". Click **phone-less worker** → manual Iqama lookup.
9. **Compliance** — MOMRAH 94% gauge and the all-green government integrations (Qiwa, Mudad, Muqeem,
   Absher Business) — the compliance story for a listed company.
10. **Analytics** — close on the portfolio charts (turnover-risk prediction lands the "AI" message).

---

## 📁 Project structure

```
app/
  (auth)/login/              login screen
  (dashboard)/               sidebar + topbar shell
    page.tsx                 operations dashboard
    facilities/ [id]/        list + detail
    workers/ alerts/ meals/
    apps/worker/ apps/staff/
    compliance/ analytics/ settings/
components/                  kpi-card, facility-map, activity-feed, alert-panel,
                             phone-frame, tablet-frame, dynamic-qr, cctv-tile,
                             demo/, charts/, ui/ (button, card, badge, …)
lib/
  mock-data/                 facilities, workers, alerts, meals, activity, derived KPIs
  i18n/                      ar.json, en.json, provider (RTL + t())
  state/                     app-store (demo mode, toasts, live clock)
  types.ts  utils.ts  ui-meta.tsx
DESIGN_NOTES.md              brand extraction
```

---

_Powered by **AlphaPromenade × Ataccama ONE**._
