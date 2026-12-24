> **NAME LAW — SUPERSEDED IN PART (Dec 22, 2026, zero-risk elimination sweep):** these notes were written Dec 10, before the Dec 19 zero-risk ruling. Several products described below were designed around real manufacturer/model names and hero art that still carries visible manufacturer badges. Do NOT build, list, or sell from these notes until the piece passes the name law (club names only, badge-free art). Verdicts per piece: `marketing/proof-zero-risk-sweep-2026-12-22/REPORT.md`.

# Merch expansion art notes — types 1–4 (garage signs, plate frames, desk mats, hats/beanies)

Built 2026-12-10 with Python PIL. Type: Noto Sans Bold. Every file eyeballed after build (transparent files composited on white + magenta); defects found and fixed are noted per section. No wheel overlays/discs/rings/underglow added anywhere — wheels are exactly as in the source art. All specs copied from `cars.js` (MONSTERS + F40 entry); monster figures are concept claims and every monster piece is labeled CONCEPT. Nothing invented.

Source-art decision (applies to all monster pieces): the `~/workspace/upscale/work/monsters/*-poster-src.png` files for ZR1X/Jesko/Phantom have baked-in spec-sheet UI text with typos ("SPECIFICATURE", "STASE", duplicated "CORVETTE CORVETTE") — shipping those full-bleed would put misspellings on product. Used the clean `art/monster-*.jpg` crops instead. Known residue in that art: thin white callout leader lines (remnants of the spec-sheet layout) cross the ZR1X and Jesko side profiles. They are subtle but visible at full size; removing them cleanly needs inpainting/regeneration, not a crop. Flagged for a future art pass.

Upscale note: hero art is 1920px wide; signs/mats upscale ~1.9–2.5× (Lanczos + light unsharp). Effective source resolution ≈107 DPI on the 18in sign width, ≈60–80 DPI across desk mats. Fine for metal poster / desk mat viewing distance; not true 300 DPI detail. If a print vendor demands native res, these need an upscale pass first.

## 1. garage-signs/ — 3600×2400 PNG, 300 DPI tag (12×18in)

Uniform series design: car art fills the top 3600×1900; bottom 500px near-black name plate with per-car accent rule, "SPOOL CLUB" small in accent, car name large white, spec line grey, keyed round badge at right. Text inset ≥176px from edges (safe margin).

- `garage-sign-zr1x.png` — Corvette ZR1X V4-E, blue accent. Source `art/monster-zr1x.jpg` (1920×527, ~3.6:1): too wide to crop-fill 3:2 without cutting the car ends, so the sharp art runs as a full-width panel (accent rules top/bottom) over a darkened blurred fill of itself, with a stat trio below (2,000 HORSEPOWER / 1.42S 0–60 MPH / 7.85S @ 182 1/4 MILE). Name-plate spec: engine line from cars.js. Compromise: panel+stats layout instead of full-bleed; callout lines in source (see above).
- `garage-sign-jesko.png` — Jesko Absolut V4-E, gold accent. Same panel+stat-trio treatment (`art/monster-jesko.jpg` 1920×501; 1,600 / 1.35S / 7.42S @ 198). Compromise: the source crop itself clips the roofline; the accent-ruled panel framing makes it read as an intentional tight crop. Callout lines in source.
- `garage-sign-hazard.png` — Honda CR-X 'HAZARD', gold accent. `art/monster-hazard.jpg` cover-cropped (top-anchored so both flame columns survive). Spec line: 2,000 HP · 1,400 LB-FT · 0–60 1.9S · 1/4 MI 8.1S @ 172 MPH · CONCEPT. Door lettering in the art itself reads correctly.
- `garage-sign-phantom-strike.png` — Phantom Strike, orange accent (matches car). `art/monster-phantom.jpg` cover-cropped; nose/tail sit at the frame edges as in the source. Spec: 1,350 HP · 885 LB-FT · 0–60 1.8S · 1/4 MI 8.3S @ 168 MPH · CONCEPT.
- `garage-sign-crx-carbon-drag.png` — Honda CR-X Carbon Drag, blue accent. `art/monster-crx.jpg` cover-cropped bottom-anchored (exhaust + rear wheel kept). Spec: 1,150 HP · 980 LB-FT · 0–60 2.0S · 1/4 MI 8.4S @ 165 MPH · CONCEPT. Note: background track signage in the source art is partially legible ("AUTO CLUB RACEWAY" banner, cropped) — it is scene dressing in the original art, kept as-is.
- `garage-sign-ferrari-f40.png` — Ferrari F40, red accent. `art/f40.jpg` (exact 3:2) cover-cropped into the art area. Spec: 2.9L TWIN-TURBO V8 · 471 HP · 424 LB-FT · 0–60 3.8S · 201 MPH · 1987–1992 (all cars.js).

Eyeball verdict: all six pass. First build of ZR1X/Jesko had large empty blurred bands — redesigned with the stat trio before delivery.

## 2. plate-frames/ — 3720×1860 PNG RGBA, 300 DPI tag (12.4×6.2in)

Dark charcoal frame, rounded outer corners (transparent outside), gold/blue pinstripes outer + around the window, small diamond motif centered on each side rail. Center window (190px side rails, 310px top/bottom rails) is fully transparent — verified alpha 0 at center. Four screw holes are transparent cutouts with pinstripe rings at x=880/2840, y=155/1705 (approx. standard 7in hole spacing at this size); lettering is fitted between the holes so nothing prints over a screw head. Confirm hole positions against the chosen blank before production — blanks vary.

- `plate-frame-spool-club.png` — top "SPOOL CLUB" electric blue, bottom "DAILY TWIN-TURBO CLUB", gold pinstripes.
- `plate-frame-built-to-boost.png` — top "BUILT TO BOOST" gold, bottom "DOUBLE THE BOOST", blue pinstripes.

Eyeball verdict: pass. First build had a semi-transparent diagonal sheen that rendered as white stripes over light backgrounds (alpha bug) — removed; frames are now flat opaque charcoal.

## 3. desk-mats/ — 4800×2400 PNG, 150 DPI tag (32×16in)

- `desk-mat-f40-vs-mc20.png` — drag-strip scene. F40 (left, red rule) vs MC20 (right, blue rule) as two art panels over a dark asphalt gradient; below them a white start line, dashed lane line, and a simple drawn Christmas tree (3 amber pairs + green pair) centered on the seam; "SPOOL CLUB" wordmark bottom-left, "FERRARI F40 vs MASERATI MC20" bottom-right. The F40 art is mirrored horizontally so both cars face right (drag direction); the tiny Ferrari shield is mirrored as a side effect — invisible at mat scale. No fake UI text. Lower strip is intentionally plain/dark (keyboard/mouse zone).
- `desk-mat-zr1x.png` — monster ZR1X wide art as a full-width sharp panel (blue rules) over darkened blurred fill of itself; "CORVETTE ZR1X V4-E / 2,000 HP · CONCEPT" bottom-left, "SPOOL CLUB" wordmark bottom-right. Same callout-line residue as the sign.

Eyeball verdict: both pass.

## 4. hats-beanies/ — transparent PNG, 300 DPI tag

Keying method: both `badge.png` and `founding-member.png` are RGB on pure black. Exterior black was flood-fill keyed (connected-component from the borders, feathered edge, black-fringe un-multiply), so enclosed interior black survives as part of the design and no black halo remains. Verified by compositing on white and magenta: edges clean, no fringe, no trapped exterior black.

- `hat-front.png` — 2400×1350. Keyed round badge centered, 1172×1180 placed (badge trimmed to 1413×1423 before placement). The badge's black interior is intentional design (it is the badge face), so it works on light and dark hats alike.
- `hat-front-founding.png` — 2400×1350. Keyed founding twin-turbo crest centered, 1260×1180 placed. Compromise: the crest's banner interior black is NOT enclosed by its gold outline, so flood-fill keyed it transparent — gold lettering now sits directly on the garment. Looks correct on dark hats (the intended product) and still reads on white, but letter counters (O/P/B) retain small black fills. Best specified for dark blanks.
- `beanie-front.png` — 2400×1200. Horizontal lockup for a cuff: keyed badge left (920×920), "SPOOL CLUB" blue + gold rule + "DAILY TWIN-TURBO CLUB" gold right. Note the badge already contains both phrases in miniature; the large text is the readable-at-distance layer. Blue/gold text needs a dark or mid-tone beanie to read (verified on white: blue reads, gold is light).

Embroidery note: badge/crest are detailed raster art (chrome gradients, small curved text). As-is they suit print/DTF/patch; true thread embroidery would need a simplified digitized version — the small "DAILY TWIN-TURBO CLUB" arc text will not hold in thread at hat size.

Eyeball verdict: all three pass on white + magenta composites.
