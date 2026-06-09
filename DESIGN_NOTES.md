# Maharah — Design Notes & Brand Extraction

> Source of truth for the visual identity used across the Smart Accommodation Platform prototype.
> Extracted **2026-06-02** from Maharah's public web properties.

## Sources inspected

- `https://maharah.com/en/` and `https://maharah.com/` (rendered markup + asset list)
- Logo file: `https://maharah.com/wp-content/uploads/2021/08/logo.svg`
- Cross-referenced brand-palette listings for ticker 1831 (Saudi Exchange)

## What we confirmed

| Token | Value | Evidence |
|-------|-------|----------|
| **Brand gold / bronze** | `#A98445` | Verbatim `fill` value inside the official `logo.svg` (the leaf/mark element). High confidence. |
| Logo wordmark family | Teal / petrol green | Maharah's wordmark is rendered in a teal-green; the white logo variant (`#fff`) is used on colored backgrounds. |
| Brand teal palette | `#19D4B5`, `#14CCAB`, `#78E4D0`, `#2C5C3C` | Brand-palette references for the company; turquoise→deep-green range. |
| Typography | Clean corporate sans; Latin + Arabic | No explicit `font-family` exposed. We standardize on **Inter** (Latin) + **IBM Plex Sans Arabic** (Arabic), both premium, neutral, and excellent for RTL dashboards. |
| Design language | Calm corporate: icon-led cards, generous spacing, clear hierarchy, restrained color, bilingual EN/AR | From homepage structure (service-sector cards, metric cards, news cards). |

## Final palette (used in `app/globals.css`)

We anchor the UI on a **deep petrol teal** for enterprise trust, keep the confirmed **gold** as the
premium accent, and reserve the **bright brand turquoise** for data-viz highlights and active states.

```
Primary (teal)        #0E7C66   — primary actions, active nav, brand surfaces
Primary dark          #0A5246   — gradients, hovers, sidebar
Brand turquoise       #14CCAB   — chart highlights, "live"/online accents
Accent gold           #A98445   — premium accent, awards/scores, dividers  ← confirmed from logo
Accent gold light     #C9A86A

Background            #FFFFFF
Surface / muted       #F6F8F8   — page background, subtle panels
Card                  #FFFFFF
Muted text            #64748B
Border                #E6EBEA

Success               #10B981
Warning               #F59E0B
Danger                #EF4444
Info                  #2D7FF9
```

## Component conventions

- **Cards:** white, `--radius` (0.75rem), 1px `--border`, soft shadow (`shadow-sm`), never heavy.
- **Buttons:** primary = teal fill / white text; secondary = surface fill; ghost = transparent. 200ms ease transitions on all hover/active.
- **Status badges:** soft tinted backgrounds (10–15% of the status color) with the solid color as text — green/amber/red/teal.
- **Spacing:** generous; 24px section gaps, 16–20px card padding.
- **Charts (recharts):** teal primary series, gold/turquoise secondaries, muted gridlines, no chartjunk.

## Internationalization

- **Arabic (RTL) is the default locale.** English is a header toggle.
- `dir` and `lang` are set on `<html>` at runtime by the i18n provider; all layout uses CSS
  **logical properties** (`ps-/pe-/ms-/me-/start-/end-`) so mirroring is automatic.
- **Digits stay Latin** in both languages (modern Saudi corporate convention).
- Dates: Gregorian (EN) / Gregorian + optional Hijri (AR).

## Notes / deviations

- **i18n:** Implemented as a lightweight client-side provider (dictionaries in `lib/i18n/`) rather than
  `next-intl`'s routed mode, because the routed mode forces a `[locale]` URL segment that conflicts with
  the prescribed route structure and would break **instant in-page** language switching during a live
  pitch. Behavior (AR/EN + RTL, full translation coverage) is identical.
- This is a **frontend prototype only** — no backend, no database, no real auth. All data is static mock
  data in `lib/mock-data/`.
