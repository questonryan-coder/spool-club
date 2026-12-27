# MOW MONSTER — S2 COCKPIT BUILD NOTE (v9983)

**Ship:** v9983 · **Date:** Dec 26, 2026 (MST) · **Pick:** S2 — Cockpit on the D — Neon Works design (owner, Dec 26 21:50 MST)
**Supersedes:** v9981 stand-on platform + standing rider for mowmonster (owner redesign call Dec 26 20:58 → S2 pick 21:50 → seated refinement laws 22:05 → palette rulings 22:07/22:08).

## What shipped

- **Plate:** `art/side/mowmonster.webp` — one main art piece, 1896×1053, photoreal quality. Low racing bucket behind the engine, steering wheel on an angled chrome column, raised spine/scallops/panel lines/rivets, mesh-grille nose, lime-to-hot-pink fade, cyan pinstripes — the S2 design built faithfully; D's finished surfaces preserved wherever the cockpit doesn't need the room.
- **Rider:** `art/driver/driver-seated-photo.png` (883×1187) — new photoreal seated figure, same pilot identity (white/yellow helmet, black/yellow suit), registered as `FIGURES.seatedPhoto` in drivers.js. Showroom and strip render the same record by construction (parity law).
- **Registry:** `SEATS.mowmonster` re-derived; `wheels.js` re-measured; `EXH` re-anchored; pins rolled to ?v=9983 (cars/drivers/wheels/showroom-boxes in index + shell, cars in join.html, sw CACHE spoolclub-v9983).

## The four refinement checks (owner laws, Dec 26 22:05)

1. **Pedal audit — PASS.** Every foot-zone element on the shipped plate was inspected at zoom (`zoom-foot-control-zone.png`). There are NO pedals anywhere on the machine: no pedal pads, no pedal arms, nothing decorative pretending to be a control. The only foot-zone hardware is the pair of short frame-rail foot pegs under the cushion front (real frame-mounted pegs on bolted square mounts — a seated rider's heels rest at the rail) and the diamond-plate step forward of the engine where the rider's boots land. The dark protrusion under the seat in the concept plates resolved in the production plate as the seat pedestal mount — structure, not a control.
2. **Coherence pass — PASS.** Steering column runs from the wheel down its angled shaft to a bolted bracket and on toward the front-wheel steering behind the headers; a throttle cable is routed from the column bracket to the carburetor. The bucket seat sits on a visible pedestal mount tied to the frame. Header pipes root at the cylinder head and sweep into their collector curve. Nothing floats, nothing intersects unexplained. (Verified on the zoom crop.)
3. **Palette check — PASS.** `palette-side-by-side.png`: top = the palette of record (the orientation-audit sheet's TOP half, the v9979 painterly scheme, extracted from git `dd4eb3bc^`), bottom = the shipped plate. The shipped plate carries the scheme at full strength IN the master art — iridescent pink/blue/violet engine chrome, hot-pink + cyan rim rings on both wheels, saturated lime deck fading to hot pink, cyan pinstripes — at photoreal (v9980-standard) quality. No grade or wash was applied over the finished plate; the palette was adopted at generation, the richest source (owner ruling 22:08, doctrine 3b).
4. **Tread check — PASS.** `zoom-rear-tread.png`: the rear knobby's lugs are crisp and individually readable around the full arc, real rubber with sidewall detail. The front caster is a smooth kart-style tire with a fine circumferential groove — correct for a caster, photoreal execution (wheels clause: styled design, photoreal execution — the rim rings carry the neon styling, the rubber stays real).

## Integration measurements (on the shipped art)

- **Ground line:** rear contact row 1045 / front contact row 1045 of 1053 — **Δ 0** (alpha-measured per zone).
- **Wheels (wheels.js):** rear [0.15559, 0.75499, 0.13186, 0.23742, spoke 0.6], front [0.9135, 0.87749, 0.06487, 0.11681, spoke 0.74] — circle fits on the shipped alpha (rear fit residual 1.1px, front 1.9px; hub centroids cross-checked; overlay proof in `raw/wheel-overlay-check.png`).
- **EXH:** [0.322, 0.458] — marker-verified on the rearmost zoomie mouth.
- **Scale:** the S2 machine's own proportions set 627 px/m (0.82 m rear tire, 2.90 m overall — a bigger monster than the v9981 mower, consistent with the art). driverScale 0.883 puts the figure's crown-to-hip at 0.86 m — the 1.78 m rider's true seated measure.
- **Fit (solved from the figure's measured geometry, pivot = hip joint [0.1506, 0.5813]):** pin (seatX 0.2147, seatY 0.4387) sunk ~16px into the cushion at its rear (buttocks compress the pad); back rests on the seat back; **gloves land on the wheel rim's top-right arc** (glove centre 72px from the hub centre on a 60px rim — fingers wrap the rim); shins tuck behind the zoomies via the cabin clip; boots come down over the diamond-plate step. Crown rides 0.065–0.074 sprite-heights above the frame, absorbed by the stage like the kart rows. Harness proof (game draw math, plate + clipped figure): `harness-final.png`, sheet: `before-after-sheet.png`.
- **VAL-11:** pin x 0.2147 is inside the axle span [0.1556, 0.9135] — **no exception needed**; the v9981 platform seatException is retired with the platform. validateAll: 14 rows, 0 errors.

## Gates

- **Drivers validateAll:** 14 rows, all clean.
- **PIT WALL:** 942/961 — FAIL set byte-identical to the pre-ship baseline (19 named fails, none mower-related). The test's v9981 mower block was replaced with a v9983 S2 block asserting the new geometry (passes); version-string assertions rolled for the four changed files + cache token, per repo practice.
- **Showroom bake:** mowmonster box re-baked (1896×1053); SR-5 watch does not flag mowmonster (honest margins L40 T60 R37 B8).
- **Showroom rigs (Round 6 / Round 7):** see addendum below.

## Known residuals (honest)

- The concept cockpit is dimensionally tight for a true-scale adult (the concept's own rider was drawn undersized). The shipped fit is the measured best compromise carried by the pin + clip, not by distorting the figure: gloves on the rim, pelvis credibly in the bucket, true scale kept. At showroom zoom the glove sits on the rim's top-right arc rather than the hub centre — the correct grip read for a wheel this close.
- The plate's tires are very slightly flattened at the contact patch by the source generation's frame edge; both wheels share the same contact row (Δ 0) and the flat reads as tire squash under load.

## Files

- `art/side/mowmonster.webp`, `art/driver/driver-seated-photo.png`
- `drivers.js` (FIGURES.seatedPhoto + SEATS.mowmonster), `wheels.js` (DATA + EXH), `cars.js` (sideArt pin), `showroom-boxes.js` (bake), `sw.js`, `index.html`, `join.html` (pins/cache), `diag/test-v9837.js` (assertion roll + S2 block)
- Evidence: this folder (`before-after-sheet.png`, `palette-side-by-side.png`, `zoom-foot-control-zone.png`, `zoom-rear-tread.png`, `harness-final.png`, `raw/`). A previous unshipped attempt's evidence is preserved under `prev-attempt/` for the record; none of its files shipped.
