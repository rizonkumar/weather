# DESIGN.md — Weather (“Almanac”)

Single source of truth for the UI. If CSS or components drift from this file, this file wins.

## 1. Discovery

- **Artifact:** consumer utility app (dashboard-like, one place at a time). Opened many times a day for a 5–10 second glance; occasionally explored (hourly, 5‑day, map).
- **Audience:** anyone checking the weather for where they are or a saved city. Mobile first, desktop second.
- **Primary outcome:** “What is it like now, and what is coming?” answered at a glance. Secondary: search a city, save favourites.
- **Adjectives:** calm · precise · trustworthy · quietly warm.
- **Essence:** *quiet, exact, outdoors.*
- **References transposed:** a printed farmer’s almanac / tide table (rules and columns, numerals as the hero), Linear and Things (restraint, one accent), aviation METAR boards (figures first).
- **Avoid:** glossy gradients, glass cards, animated cartoon icons, “WeatherApp” two-tone wordmarks, a grid of identical rounded cards.

## 2. Aesthetic commitment

**Almanac.** Swiss restraint with an editorial twist: content lives on a paper surface organised by hairline rules, section labels and columns rather than stacked cards. Numerals are the hero.

- **Defining trait:** rules, not cards. Sections are separated by 1px rules and a small section label; inside a panel there are no nested boxes.
- **Signature move:** the **temperature ribbon** — one consistent cold→warm scale (blue → sage → amber → ember) used everywhere temperature is drawn: the hourly line, the 5‑day range bars, and the marker under today’s reading. Colour always means temperature, nothing else.

## 3. Typography

- **Display:** Bricolage Grotesque (variable, optical size axis). Place names, section titles, the big temperature numeral.
- **Body/UI:** Hanken Grotesk (variable). Everything else; `tabular-nums` for all figures in rows.
- **Scale:** base 16px, ratio 1.25 (major third): 12.8 / 16 / 20 / 25 / 31.25 / 39. Hero numeral is outside the scale (clamp 6–9rem, opsz high, weight 300).
- Labels: 12–13px, medium, sentence case, muted. No all‑caps paragraphs. Letter‑spacing on display no tighter than −0.02em.

## 4. Colour (OKLCH)

60‑30‑10: paper/ink neutrals (60), ink text and rules (30), ember accent + temperature ribbon (10).

| Role | Light | Dark |
|---|---|---|
| bg | `oklch(0.982 0.004 230)` paper | `oklch(0.165 0.008 250)` |
| surface | `oklch(1 0 0)` | `oklch(0.205 0.009 250)` |
| surface‑2 (sunken / hover) | `oklch(0.962 0.005 230)` | `oklch(0.245 0.01 250)` |
| fg (ink) | `oklch(0.21 0.012 250)` | `oklch(0.94 0.005 240)` |
| muted | `oklch(0.5 0.012 250)` | `oklch(0.7 0.01 250)` |
| border / rule | `oklch(0.905 0.006 240)` | `oklch(0.3 0.01 250)` |
| accent (ember) | `oklch(0.62 0.17 42)` | `oklch(0.75 0.14 52)` |
| success | `oklch(0.58 0.13 155)` | `oklch(0.72 0.12 155)` |
| warning | `oklch(0.72 0.15 75)` | `oklch(0.8 0.13 80)` |
| error | `oklch(0.56 0.2 27)` | `oklch(0.68 0.17 27)` |
| temp ribbon | cold `0.62 0.12 238` → cool `0.72 0.09 200` → mild `0.78 0.1 140` → warm `0.78 0.14 75` → hot `0.64 0.19 35` | same hues, L +0.06 |

Primary buttons and the active segment of segmented controls are **ink** (fg on bg, inverted), not a colour. Ember is reserved for focus rings, the “now” marker, the sun glyph and daylight progress.

## 5. Tokens

- Spacing base 4px. Within a group 8–12px, between sections 32–48px.
- Radius: **6px** (controls, chips, rows) and **10px** (panels). Pills only for the units switch.
- Shadow approach: **defined edges only** (1px border). No drop shadows except on floating overlays (dialog, toast, map controls): one soft shadow `0 8px 24px oklch(0 0 0 / 0.12)`.
- Motion: durations 120 / 180 / 240ms; ease‑out `cubic-bezier(0.2, 0.8, 0.2, 1)`. Only opacity and transform. No springs, no looping animation, no theme‑switch animation.

## 6. Craft decisions

- **Layout:** hero sits on the page (no box): place + local time left, huge numeral, condition line with the ribbon range, a plain-language Outlook column (rules off on the left at `lg`, wraps below on smaller screens), then a ruled facts row (High/Low · Chance of rain · Humidity · Wind). Below: a Heads-up strip (only when the forecast warrants it), then panels with a header row (title left, meta right): Next 24 hours (chart + hourly columns), 7‑day (ruled rows that stretch to match) next to Conditions (2‑col definition list with rules), This time of year (10-year range bars on the ribbon, usual high/low ruled dashed) next to Air quality (per-pollutant level rows), then the map full width. Desktop uses a 12‑col grid (7/5 split), mobile stacks.
- **Components:** every control has hover (surface‑2), active, focus (2px ember ring with offset), disabled. Search is a field‑styled button with a ⌘K hint. Favourites are compact ruled chips in a horizontal scroller. Empty, loading (skeleton matching layout) and error states are designed.
- **Iconography:** Lucide at stroke 1.5, one set. Weather glyphs are static, coloured by meaning (sun = ember, rain/snow = cold, night/cloud = muted). No animated icons.
- **Data honesty:** the hero, the daily list and the outlook read from one forecast model, so their numbers always agree; today's rain covers only the hours ahead. Forecast heads-ups say they are not official warnings.
- **Imagery:** none; the map is the only image and it is real product content.
- **Dark mode:** designed, not inverted. Near‑black ink background, elevation by lighter surfaces, lighter/desaturated ember, rules lighter than surface. Follows the OS by default; header toggle overrides (system ↔ opposite), stored in localStorage, applied before first paint.
- **Accessibility:** WCAG 2.2 AA contrast in both themes; visible focus rings; all controls keyboard reachable (search ⌘K or “/”); 36px+ targets; temperature never conveyed by colour alone (always a figure); reduced motion respected.

## 7. Slop audit

**Result (v1): 0 tells firing**, verified on rendered pages (desktop 1280px and mobile 390px, light and dark). Checked against `slop-checklist.md`: no Inter as primary, no indigo/violet, no glow/radial haze, no glassmorphism, no side‑tab borders, no nested cards, radius ≤ 10px on panels, no springs/bounce, no animated icons, one accent, designed dark mode, focus visible. No horizontal overflow on mobile; hourly chart points align with their columns; temperatures always carry a figure, never colour alone.

Known trade-off: the 3D map (Cesium) is heavy; it is lazy-loaded only when scrolled into view.

## Changelog

- **2026‑12‑13** — v1. Artifact: consumer weather utility. Positioning: calm consumer tool. Adjectives: calm, precise, trustworthy, quietly warm. Aesthetic: Almanac. Type: Bricolage Grotesque + Hanken Grotesk, 1.25 scale. Palette: paper/ink + ember accent + temperature ribbon. Signature: temperature ribbon.
- **2026‑12‑13** — v1.1. Outlook column in the hero, Heads-up strip, 7‑day and hourly data from Open-Meteo, This time of year panel (ribbon range bars), per-pollutant air quality rows, map on its own row, footer credits. Re-audited on live data at 1440/820/390 px in both themes: 0 tells, no overflow.
