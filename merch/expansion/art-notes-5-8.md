> **NAME LAW — SUPERSEDED IN PART (Dec 22, 2026, zero-risk elimination sweep):** these notes were written Dec 10, before the Dec 19 zero-risk ruling. Several products described below were designed around real manufacturer/model names and hero art that still carries visible manufacturer badges. Do NOT build, list, or sell from these notes until the piece passes the name law (club names only, badge-free art). Verdicts per piece: `marketing/proof-zero-risk-sweep-2026-12-22/REPORT.md`.

# Merch expansion art notes — types 5–8

Built 2026-12-10 with `build-5-8.py` (PIL; NotoSans-Bold/Regular). All specs,
names, years, rarity/set lines and story text come from `cars.js` only — nothing
invented. Source art used as-is (original wheels, no overlays added). Every
output was eyeballed on contact sheets; defects found and fixed are noted below.
Not committed. `merch/monsters/` untouched.

## 5. keychains/ — 3 files, 1500×1500 transparent PNG
- `keychain-01-badge-round.png` — badge (black bg) keyed with a circular mask
  fitted to the detected ring bbox; ~100px transparent die-cut margin.
- `keychain-02-founding-crest.png` — founding-member crest keyed as a solid
  die-cut silhouette: luminance mask → binary closing (r=9 disk) → hole fill,
  so the banner's black interior stays opaque and only exterior notches are
  transparent. (First pass flood-keyed the interior transparent — caught on a
  white/magenta composite, fixed, re-verified clean on both.)
- `keychain-03-turbo-badge-est2026.png` — badge + black/gold ribbon banner
  reading "EST. 2026" overlapping the lower rim.

## 6. air-fresheners/ — 3 files, 1500×2000 transparent PNG
Rounded-rectangle die-cut shape (70px transparent margin), hanging hole punched
transparent with a white outline ring at top center, art kept clear of it.
- `freshener-01-badge-spool.png` — badge + "SPOOL CLUB", scent pill "SCENT: SPOOL".
- `freshener-02-f40-turbo.png` — `art/f40.jpg` in a rounded crop + "FERRARI F40",
  scent pill "SCENT: TURBO". (First pass hid the small SPOOL CLUB line behind
  the pill — moved, verified.)
- `freshener-03-built-to-boost.png` — twin turbos from `art/hero.jpg` letterboxed
  whole inside a gold-ring crest (feathered edge), "BUILT TO BOOST / TWIN-TURBO",
  scent pill "SCENT: BOOST".
Scent names are playful labels only; no performance/scent claims.

## 7. calendar-2027/ — 13 files, 3300×2550 PNG @300dpi (11×8.5in landscape)
Cover (`calendar-2027-cover.png`): hero twin-turbo art + "SPOOL CLUB 2027 /
Daily Twin-Turbo Club". Month pages: hero art top, month + car name + specs line
(engine, hp, lb-ft, 0–60, top mph, years — all from cars.js) lower-left,
Sunday-first date grid lower-right. No substitutions — all 12 requested art
files exist.
Jan Ferrari F40 · Feb Maserati MC20 · Mar Toyota Supra Mk4 Turbo ·
Apr Nissan Skyline GT-R R34 · May Mazda RX-7 FD · Jun Porsche 959 ·
Jul Ferrari 288 GTO · Aug Koenigsegg Jesko · Sep Hennessey Venom F5 ·
Oct Ferrari SF90 Stradale · Nov Ford GT · Dec Jaguar XJ220.

Weekday verification: grids built programmatically with Python
`calendar.Calendar(firstweekday=6)` (Sunday-first), then cross-checked against
`date -d 2027-MM-01 +%A` for every month — Jan Fri, Feb Mon, Mar Mon, Apr Thu,
May Sat, Jun Tue, Jul Thu, Aug Sun, Sep Wed, Oct Fri, Nov Mon, Dec Wed.
All 12 first-of-month columns match the shell result; month lengths come from
the same calendar module.

## 8. collector-cards/ — 24 files (12 front + 12 back), 750×1050 PNG @300dpi
Founding set, numbered x/12. Front: art, name, rarity · set line, years, HP,
"FOUNDING SET". Back: engine/power/torque/0–60/top speed/years table, story
text from cars.js, small badge.
1 Corvette ZR1X V4-E (Monster) · 2 Jesko Absolut V4-E (Monster) ·
3 Ferrari F40 · 4 Ferrari 288 GTO · 5 Porsche 959 · 6 Toyota Supra Mk4 Turbo ·
7 Nissan Skyline GT-R R34 · 8 Mazda RX-7 FD · 9 Maserati MC20 ·
10 Ferrari SF90 Stradale · 11 Hennessey Venom F5 · 12 Ford GT.

Compromises:
- Monsters are concept/fantasy builds in cars.js, so both monster cards are
  labeled "Monster Class — Concept" / "CONCEPT — NOT A FACTORY CAR" (front)
  and "Concept — fantasy build" (back); their stated numbers are presented as
  concept claims, never factory specs.
- Monster art is panoramic (1920×~520), so on card fronts it is letterboxed
  whole rather than portrait-cropped — the full car and original wheels stay
  intact; the layout compensates with a larger HP treatment.
- Long monster stories shrink in type size and, where still too long, truncate
  at a sentence/word boundary with an ellipsis (ZR1X) so text never reaches
  the badge. All other stories print in full.
- Several source paintings already carry blue rim-light on the wheels; that is
  the original art, left untouched per the original-wheels law (nothing added).

## Eyeball verdicts
All 43 files viewed (keychains additionally on white and magenta composites).
Fixed after first pass: founding-crest interior keying, F40 freshener text
hidden by scent pill, Built-to-Boost turbos clipped by the crest circle,
card-back long titles colliding with card numbers, monster story overlapping
the badge, tiny wrapped engine lines. Final pass: clean edges, exact spelling,
no overlaps, calendar grids correct.
