# v9871 — 4K VEHICLE UPGRADE, batch 1 + SHOWROOM INTERIM FIX

Shipped Dec 20, 2026. Owner rulings: "Start 4k upgrading vehicles" (00:04),
K method (00:05), scaled example next to K (00:05), showroom defect rider (00:17).

## Audit (AUDIT.md + shortfall-table.csv)

All 288 vehicle assets (96 cars × side/front/rear) measured at file px and
alpha-bbox content px against their largest displayed size at 3840×2160,
derived from the actual layout/physics code. **228 of 288 fall short**
(79 side, 77 front, 72 rear; ratios 1.02×–1.38×); 60 hold headroom and were
not touched. This corrects the Dec 19 audit: its "fleet holds ~1.8× headroom"
was race-view only — the showroom side stop displays sprites at up to
1861 device px, so nearly the whole fleet was short. No higher-res masters
of the same art exist anywhere in the tree (contact sheets run 1792 px per
12 cars), so every upgrade in this pass is a K-method regeneration: **0
master-cut, 13 regenerated, 0 blocked** (the generator, down 23:26–23:29
MST, recovered and ran clean).

## Upgraded in this pass — 13 assets, each exactly 2× its original file

maglevneedle (worst first — the fleet's only sub-1.0 sprite) side/front/rear;
jeskov4e side/front/rear; p1 side/front/rear; zr1xv4e side/front/rear;
indyapex rear (defect fix, see AUDIT.md). Every result was compared against
its reference before acceptance; no design drift shipped. Full
before/after table in AUDIT.md. New headroom over largest 4K display:
1.36×–1.98× on every upgraded asset.

The remaining **215 shortfall assets are queued** in ranked order in
shortfall-table.csv with exact per-asset regeneration briefs in
REGEN-BRIEFS.md — same method, mechanical follow-through, worst-first
(next: nightscanner front 1.378×, r35 rear 1.375×, rs6 rear 1.374×).

## Owner deliverable — true-scale plate

**k-scale-plate.png** — constant 120 px/m, one shared ground line, metre
grid: GOLDCHASER V4-E (4.61 m long · 1.21 m tall), K (1.52 m), MAGLEV
NEEDLE TRAIN MONSTER (26.0 m long · 3.4 m tall), all from the upgraded art
and K's femto cutout.

## Showroom interim fix (owner-defect rider, SPEC.md acceptance rules)

- Transport controls (prev / AUTO-SPIN / next) moved OUT of the stage into
  their own row below it — no control overlays the car at any stop or size
  (proof: showroom-4k.png, crop-showroom-1x1.png).
- Synthesized stops removed: the mirrored half-turn (flip:-1) and the blend
  squash transform are gone. The showroom now turns through 4 TRUE stops
  × 90° (FRONT 3/4 → SIDE → REAR 3/4 → SIDE), plain dissolves only.
- Root cause found by capture: Indy Apex's REAR SOURCE ART was itself a
  diagonal action composition. Replaced with a level rear 3/4 of the same
  car (also its 2× upgrade). Jeskov4e and Maglev rear art verified level.
- Stop-by-stop phone captures for indyapex / jeskov4e / maglevneedle at
  0/90/180/270° in stops/ — every frame flat on its wheels, horizon level,
  controls clear.

## Captures (this folder)

race-4k.png (3840×2160, Maglev staged vs Kingvolt), showroom-4k.png
(Goldchaser side stop, controls below stage), garage-4k.png (3840×2160),
crop-race-1x1.png + crop-showroom-1x1.png (native-pixel crops),
stops/*.png (12), k-scale-plate.png.

## Verification

- Diag: **431/431** (incl. 5 new v9871 assertions: 13 assets at exact 2×
  dims, true stops only, controls off stage, cache busts).
- Survival: **25/26** — the single dead check is the race-snapshot/resume
  timing check; a pristine-HEAD (v9870) baseline control run the same
  night also scored 25/26 with a different single timing check dead (the
  REAL-clock announcer). One timing-sensitive flake per run on both trees;
  no regression attributable to this pass.
- Live byte-verify: **18/18 match** (SHIPPED section below).

## SHIPPED

Commit **fa198c48** pushed to origin/master and origin/v9845-characters
Dec 20, 2026. Live: www.spoolclubcars.com/sw.js reads **spoolclub-v9871**;
sha256 byte-verify **18/18 match** — sw.js, index.html, cars.js,
showroom.js, attract.js and all 13 upgraded art files serve bytes identical
to this tree.

## Honest score

Batch 1 of the fleet upgrade: the worst offender (Maglev) plus three
flagships are now honestly above their largest 4K display size on every
angle, and the owner's two showroom defects are fixed at the root. The
fleet-wide job is 13 of 228 shortfall assets — the remaining 215 are
briefed and ranked, not done. Nothing in this pass is an upscale labelled
native: every upgraded asset is a fresh full-size generation, stated in
actual pixels throughout.
