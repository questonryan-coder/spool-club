# v9873 — OWNER PHONE DEFECT PASS (owner screenshot Dec 20 02:34 MST)

Base: live v9872 (`6e12ad09`, ship record `5f1aa96c`). Two defects from the owner's
phone (live Garage → 360° Showroom), both fixed at the source, class-wide.

## DEFECT 1 — Showroom car in a black box (Screenstar SIDE)

**True source (proven at the bytes, not the renderer):** `art/side/r34.webp` was a
lossy VP8 WebP with **no alpha channel at all** — a car photo flattened onto black
(32.7% near-black pixels, corners pure black), introduced in v7341. The showroom
composites sprites over the backdrop plate and measures an alpha bounding box;
with no alpha, the whole black frame is "the car" — the rectangle the owner
photographed. The jagged roofline steps and the green junk in the glass were
baked into the flattened source itself (a crude key's matte residue + chroma
junk in the front side window).

**Fleet audit (all 273 showroom sprites, front/side/rear × 91 cars):**
- **NO_ALPHA — 8 files** (the photographed class): p959 front, r34 side, p993
  front, m4 front, m4 side, turbos992 front, sf90 front, dbs front.
- **SOFT_MATTE — 13 files** (exactly the v9871 set): rembg probability mattes
  never solidified (fully-opaque fraction ≈0.001; body alpha 201–254 haze).
- **CHROMA-ERODED — 4 rear panels**: machneedle, apexformula, blendzall,
  jetkart rears — green-screen key residue left coherent semi-transparent
  bands (alpha 40–210, ≥6px deep) with green-cast RGB inside solid bodywork
  (proven against their own side/front views, which carry no green).
- Everything else cleared with evidence: corner-haze flags were the cars' own
  wings/noses touching frame corners; the mid-alpha mass on glass, snow-spray,
  open frames and ground shadows is correct translucency (saltreins, soarer,
  gto288, stoolracer et al. eyeballed on backdrop composites and cleared).
  A fleet-wide buried-band scan + green-cast scan + contact-sheet adjudication
  backed every conviction and every clearance.

**Repairs (25 files, dimensions preserved, WebP q92):**
- 8 NO_ALPHA: rembg (isnet) re-cut → matte solidified → silhouette rebuilt
  (the r34 used a pale-fringe peel, perfect result; the other 7 a
  blur-rethreshold midline + deep-colour edge rebuild). r34 side additionally:
  glass junk masked (green-cast + enclosed blocks) and harmonic-inpainted —
  the window is a clean smoky tint now.
- 13 SOFT_MATTE: alpha solidified only (RGB untouched).
- 4 CHROMA rears: buried band filled to opaque + harmonic inpaint of the
  green-dominant zone from surrounding body colour.
- Post-repair header audit: **all 291 sprite files are alpha-carrying WebP
  (VP8X+alpha or VP8L); zero no-alpha files remain.**

**Known residuals (honest):** jetkart rear keeps a faint yellow-green gradient
band on its engine-cover spine (source-art chroma the inpaint could only mute;
the panel is fully opaque — no ghosting; full cure is regeneration, which is
the 4K vehicle batch's lane). machneedle rear's inpainted band reads as a
weathered tan panel. m4 side retains its baked ground-shadow strip, fused at
the tyre contact line (the car does not float; judged a shadow, not a box).
The v5 edge rebuild leaves a faint specular rim on some Class A fronts at TV
magnification (reads as a roof highlight; invisible at phone size).

## DEFECT 2 — Duplicated MENU

The inline screen script built, for every TITLES sub-screen, a `.screen-bar`
carrying a second `◀ MENU` pill (`<button class="screen-back" data-goto="home">`)
under the app chrome's own BACK + MENU — two menus stacked, exactly as
photographed. **Fix:** the bar now carries the title only (NAV LAW, owner
Dec 20: sub-pages carry BACK only; the menu is a page). The chrome pattern
(fixed BACK pill + sticky nav with MENU) is the single surviving pattern.
`.screen-back` CSS remains as dead styling, harmless. Deliberately untouched
(different patterns, not the photographed class): the race-results action row
(REMATCH / CHANGE CAR / MENU / Share) and the arcade-pack howto footer button.

## Cache busts (house pattern)
Cache `spoolclub-v9873`; cars.js + showroom.js at `?v=9873` in index + shell;
showroom art URLs at `?v=9873`; repaired side art (r34, m4, p1, zr1xv4e,
jeskov4e, maglevneedle) at `?v=9873` in cars.js. Diag pins advanced.

## Gates
- **Diag 442/442** (439 + 3 new): `v9873 SPRITE ALPHA GATE` (every sprite in
  art/{front,side,rear} must be an alpha-carrying WebP — the flattened-matte
  class can never ship again), `v9873 NAV LAW` (no in-page MENU pill is
  generated), `v9873 BUSTS`.
- **Survival 24/26 on both runs, baseline-controlled (logs/):** run 1 dead =
  announcer REAL-clock + cast-poster-in-attract; run 2 dead = announcer +
  race-snapshot, with cast poster ALIVE again. The dead pair rotates between
  runs — the documented load-flake pattern (v9858 recorded the same rotation,
  race-snapshot included) on a contended VM; the announcer's own invariant
  (maxSim=1) held in both runs, and no check is dead in both runs except the
  announcer. No v9873 change touches attract, cast art, snapshot or announcer
  code. No regression attributable to this pass.

## Captures (marketing/proof-v9873/)
Phone portrait stage shots: 6 cars × 4 stops (r34, m4, p959 — Class A;
maglevneedle — Class B; blendzall, jetkart — Class C). Phone full frames per
car at SIDE; phone-landscape r34 SIDE full frame (the owner's exact view);
TV frames: r34 SIDE, blendzall REAR 3/4; garage-header-phone (Defect 2).
Every viewed frame: cars sit clean on the backdrop — no rectangle, no chewed
edges; one BACK + one MENU everywhere. Capture note: the 60s attract idle
takeover ate several first-run frames; recapture runs gated every shot on the
stage actually showing the requested car.

**Player-eye score: 8/10.** The photographed defects are gone on the owner's
exact views and the class is gated shut. Held back from higher: jetkart rear's
residual band and machneedle's weathered inpaint are visible if you go looking
at rear 3/4 on TV; both are source-art damage whose true cure is the 4K
regeneration already queued. Out-of-scope observation for the parent: garage
bay-card upgrade buttons ("STAGE 1 · Intake & Tune · 30 COINS") render blue
with grey text at 10,099 coins in the garage-header capture — worth a look
against the affordability-button law by whoever owns the consolidation ship;
not touched here.
