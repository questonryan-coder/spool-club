# Spool Club / Built to Boost — Merch Expansion QUEUE
Built Dec 10, 2026 (owner: "Build all"). Art + queue only — shop builds run separately.
Fourthwall verdicts verified against live public catalog Dec 10, 2026 — detail + sources: `fourthwall-availability.md`.
Prices proposed, round-UP-to-0 rule, anchored to tee $40 / hoodie $60 / poster $25 / sticker $10. Collection for all: **Spool Club** (Built to Boost shop) unless noted.
Layer-audit rule for every build: exactly ONE design layer per print area; verify in designer preview before publish; no stray layers.

## Summary
| # | Type | Fourthwall? | Route | Designs | Proposed price |
|---|---|---|---|---|---|
| 1 | Garage signs / metal posters | NO | QUEUE-EXTERNAL: Printify "Metal Art Sign" (from $13.80) / Gelato aluminum / Printful Glossy Metal Print | 6 | $50 |
| 2 | License plate frames | NO | QUEUE-EXTERNAL: Printify Metal License Plate Frame (from $13.12) | 2 | $30 |
| 3 | Desk mats | YES | Fourthwall Desk Mat 15.5"×31.5" ($13.00 base) / 12"×22" ($11.50) | 2 | $40 |
| 4 | Hats + beanies | YES | Fourthwall embroidered dad/snapback/beanie ($13.29–$18.89); printed trucker options exist | 3 art files | $40 hat / $30 beanie |
| 5 | Keychains | REQUESTABLE ONLY ($50k/yr sales gate, min 50) | QUEUE-EXTERNAL: Printify acrylic keychains (from $2.12) | 3 | $10 |
| 6 | Air fresheners | NO | QUEUE-EXTERNAL: Printify Car Air Freshener (from $6.54, 2.75"×4") | 3 | $10 |
| 7 | 2027 wall calendar | YES | Fourthwall "Wall Calendar (2027)" A4/A3 (from $12.19) or "Calendar (2027)" 10.8"×8.4" ($11.67) | cover + 12 | $30 |
| 8 | Collector cards | NO (Poker Playing Cards $13.69 is closest, custom back only) | QUEUE-EXTERNAL: QPMN custom trading cards, booster packs (10-card from $14.69) | 12 front+back | $30 pack |

## Per product

### 1. Garage signs — `garage-signs/` 3600×2400 JPG (3:2)
`garage-sign-zr1x.jpg` (Spool Club Kingvolt V4-E) · `garage-sign-jesko.jpg` (Spool Club Goldchaser V4-E) · `garage-sign-hazard.jpg` (Spool Club Hazard) · `garage-sign-phantom-strike.jpg` · `garage-sign-crx-carbon-drag.jpg` (Spool Club Carbon Drag) · `garage-sign-ferrari-f40.jpg` (Spool Club Addio)
Names (v9868 zero-risk convention): "Spool Club <Model> Garage Sign" — Kingvolt V4-E, Goldchaser V4-E, Hazard, Carbon Drag, Addio. $50. Specs from cars.js; monsters labeled CONCEPT. Poster-src files rejected (baked-in typos) — clean in-game art used. Flag: thin white callout lines remain in ZR1X/Jesko source art; upscale pass advised before metal print (1920px source ≈107 DPI effective at 12×18).

### 2. Plate frames — `plate-frames/` 3720×1860 transparent PNG
`plate-frame-spool-club.png` (SPOOL CLUB / DAILY TWIN-TURBO CLUB) · `plate-frame-built-to-boost.png` (BUILT TO BOOST / DOUBLE THE BOOST). $30. Center window + screw holes transparent; confirm hole spacing vs chosen Printify blank before publish.

### 3. Desk mats — `desk-mats/` 4800×2400 JPG (2:1)
`desk-mat-f40-vs-mc20.jpg` · `desk-mat-zr1x.jpg`. $40. Fourthwall 31.5"×15.5" is ~2.03:1 — near-exact fit, minimal crop in designer.

### 4. Hats + beanies — `hats-beanies/` transparent PNG
`hat-front.png` (badge) · `hat-front-founding.png` (crest, gold-on-dark — specify DARK blanks) · `beanie-front.png` (badge + SPOOL CLUB). Hat $40 / beanie $30. Caveat: detailed raster + small arc text suits print/DTF/patch; pure embroidery at hat size will lose detail — prefer printed trucker (Yupoong Trucker $14.85 / Otto Foam $11.45) or patch route, or simplify art for thread.

### 5. Keychains — `keychains/` 1500×1500 transparent PNG
`keychain-01-badge-round.png` · `keychain-02-founding-crest.png` · `keychain-03-turbo-badge-est2026.png`. $10. Printify acrylic, die-cut to art silhouette.

### 6. Air fresheners — `air-fresheners/` 1500×2000 transparent PNG
`freshener-01-badge-spool.png` (SCENT: SPOOL) · `freshener-02-f40-turbo.png` (SCENT: TURBO) · `freshener-03-built-to-boost.png` (SCENT: BOOST). $10. Hanging hole punched in art; map scent names to Printify scents (Black Ice/New Car/Pine) at build.

### 7. Calendar 2027 — `calendar-2027/` 3300×2550 JPG (11×8.5 landscape)
Cover + Jan F40, Feb MC20, Mar Supra, Apr R34, May RX-7, Jun 959, Jul 288 GTO, Aug Jesko, Sep Venom F5, Oct SF90, Nov Ford GT, Dec XJ220. $30. Weekday grids verified vs `date` for all 12 months (Sunday-first). Format note: art is landscape — fits Fourthwall "Calendar (2027)" 10.8"×8.4" best; A4/A3 Wall Calendar is portrait, would need re-layout.

### 8. Collector cards — `collector-cards/` 750×1050 JPG front+back ×12
Founding set: 1 ZR1X V4-E, 2 Jesko Absolut V4-E (both labeled Monster Class — Concept), 3 F40, 4 288 GTO, 5 959, 6 Supra, 7 R34, 8 RX-7, 9 MC20, 10 SF90, 11 Venom F5, 12 Ford GT. $30 pack via QPMN. Specs/story/rarity from cars.js only.

## Build order recommendation
Fourthwall-now (no new vendor): desk mats → calendar → hats/beanies (printed trucker first).
External (needs Printify/QPMN account decision): plate frames + keychains + fresheners (one Printify account covers all three + metal signs), collector cards (QPMN).

Notes: `art-notes-1-4.md`, `art-notes-5-8.md`, `build-5-8.py` (re-runnable builder for types 5–8).
