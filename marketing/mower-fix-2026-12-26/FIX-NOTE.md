# MOWER FIX — mowmonster main piece replaced (v9980)

**Owner ruling (Dec 26, 2026, 17:29 MST):** on the orientation audit's Mower evidence sheet —
*"Very very good but the vehicle needs to be turned to go straight down the road."*
**Ground-line law, owner's exact form (17:34):** *"all bottom parts of vehicle must land on the
exact same invisible straight line level."*

The convicted piece (live through v9979) was a mild ≈15° 3/4 "product photo" angle — tread face
wrapping the rear tire's shoulder, blower-scoop and all four header mouths open to camera, engine
front face showing — and its ground line was broken: rear contact patch row **795** vs front
caster row **831**, a **36 px (4.31%)** float that pitched the machine nose-down.
(Conviction record: `marketing/orientation-audit-2026-12-26.md` §1.)

## What was built

A NEW main art piece for the Mower — same machine (lime-green deck, blown chrome V8, tall
blower scoop, four chrome zoomies, big knobby rear tire on a black steel wheel, small front
caster, green push handle) — generated as a photoreal studio plate in **true full side
elevation**, nose right, per the One Main Art Piece law and the January plates standard
(Splitwing #101 / Crownfire #97). Three candidates were generated and adjudicated with the
audit's own method (painted-wheel measurement + contact-patch rows + enlarged-crop eyeball);
the winner was cut out with the January pipeline (rembg isnet, alpha solidified) and composed
on the car's existing 1400×836 canvas, contact line at the canvas bottom.

Candidate adjudication (composed 1400×836, dark-cluster contact rows):

| Candidate | Rear contact | Front contact | Ground Δ | Eye verdict |
|---|---|---|---|---|
| A — **SHIPPED** | 828 | 829 | **1 px (0.12%)** | True side: tread reads as silhouette knobs only, scoop mouth an edge-on sliver, 4 header mouths level and equal (no recession) |
| B | 829 | 824 | 5 px (0.60%) | Rejected on the eye: scoop mesh face open to camera, far rear tire substantially visible, header mouths fan/recede |
| C | 829 | 825 | 4 px (0.48%) | True side, close second — lost to A on the ground line (owner's exact-line test) |

## Acceptance measurements on the shipped piece

- **Ground line (owner's exact test):** rear contact row **828**, front caster row **829** —
  Δ **1 px (0.12%)**, vs the convicted 36 px (4.31%). Full bottom profile (lowest opaque row
  per column): every ground-touching part bottoms at rows **828–830**; **nothing below 830**;
  the deck underside is level at ~797 (its own plane above the line, as a deck sits). Before:
  bottom parts landed across rows 758–835 on many levels.
- **Wheels circular, hub-centred:** rear 350 px diameter (hub-bolt centroid (291, 653),
  contact 828 → r 175; left silhouette edge 114 ≈ centre − r within matte tolerance); front
  caster 177 px diameter (fitted circle hugs the tire on the verification overlay).
  Diameter ratio 1.98 (the old piece measured 2.73).
- **Orientation:** no tread face anywhere (silhouette knobs only); scoop opening edge-on;
  header mouths level, equal-sized, parallel — no receding row; no engine front face (the
  front accessories read as edge-on bands). A far-side rear-tire sliver shows behind the
  frame rails where the frame gaps — occlusion-correct for a dead-side photograph of a
  two-rear-wheel machine, not a turn.
- Evidence: [before-after-sheet.png](sandbox://workspace/spool-club-v9845/marketing/mower-fix-2026-12-26/before-after-sheet.png)
  (audit material, labeled — contact lines and bottom profiles drawn for both pieces);
  candidate crop sheets and raw generations in `marketing/mower-fix-2026-12-26/raw/` working files.

## Integration

- `art/side/mowmonster.webp` — new piece (1400×836, WebP q92, 128,422 bytes).
- `wheels.js` DATA re-measured to the new art: rear [0.207857, 0.7811, 0.125, 0.20933, spoke 0.6],
  front [0.916429, 0.885766, 0.063214, 0.105861, spoke 0.74] (spoke ratios preserved).
  EXH moved from the stale [0.01, 0.55] to the header tips [0.30, 0.44].
- `cars.js` — mowmonster sideArt rebusted ?v=9973 → ?v=9980.
- Pins: cars.js + wheels.js at ?v=9980 in index.html, sw.js SHELL and join.html (cars);
  CACHE spoolclub-v9980. PIT WALL's two mowmonster pin assertions advanced in step
  (pin-map ternary + batch-6 assertion), per the standing in-step pattern.
- Bake: `showroom-boxes.js` re-baked — exactly one line changed (mowmonster's box);
  SR-5 full-frame watch 37 → 36 sprites (mowmonster leaves the full-frame census — the new
  piece carries real transparent margins: L27 T141 R27 B5 px). Worst box-width deviation vs
  Round 1 CSV is now mowmonster 0.03333 (was stoolracer 0.01769) — a consequence of the
  full-frame sprite gaining margins; the settled-geometry rigs are the acceptance test.

## Gate (showroom maintenance, ~/workspace/spool-showroom-100/MAINTENANCE.md)

- Bake check: re-baked intentionally (new art); diff = mowmonster only. ✔
- PIT WALL: **934/953**, FAIL set byte-identical to the round8 canonical 19. ✔
- Round 6 walk rig: **39/39 PASS**. ✔
- Round 7 garage rig: **33/33 PASS, 0 rig-limit** ✔ — with an honest flake record: the first
  two R7 runs (tree with this fix) failed one check, "P2 roadster2 OWNED: real double-tap
  enters inspect," while the VM ran at load 4–14 from concurrent streams; a baseline run on
  the pristine v9979 tree crashed mid-run under the same load, then passed 33/33, and the
  fixed tree then also passed 33/33 (z=2.2, attempts=2). The check is a load-sensitive
  animation-convergence probe on a car this fix does not touch (the bake diff is the
  mowmonster line only; showroom.js unchanged) — recorded as an environment flake with
  clean passes on both trees, not as a regression.
- Local showroom render (worktree build, capture rig): card + inspect zoom verified —
  the Mower sits level on the turntable line in true side profile.

## Honest plate-standard judgment

Against the January plates: the piece is a genuine photoreal side-elevation plate — dead-side
camera, circular wheels, one ground line — and it clears the orientation bar the old piece
failed. Two honest gaps vs the very best plates: (1) it is a 1400-wide master in a fleet whose
newest plates are 2800-wide, so at maximum inspect zoom it is softer than Splitwing/Crownfire;
(2) the far-side rear tire's sliver behind the frame, while occlusion-correct, is a depth cue
the flattest plates don't carry. Neither is an orientation defect. The style is photoreal,
which now differs from the fleet's painterly-neon rollout finish — that is the owner's
One Main Art Piece law (photoreal plates) applied as ruled; the fleet-wide style question
remains the owner's pending call, untouched by this fix.

## Live verification (www.spoolclubcars.com, after the Pages flip)

- sw.js on www serves CACHE `spoolclub-v9980`; md5 byte-equality worktree = www for
  mowmonster.webp, wheels.js, cars.js, sw.js, index.html, showroom-boxes.js.
- Real captures (this folder): `live-showroom-card.png` + `live-showroom-zoom.png` —
  the Mower in the live showroom in true side profile, level on the turntable line in
  both views; at inspect zoom the rear tire reads as a flat sidewall disc (no tread
  face), the scoop is edge-on, the four header pipes sweep parallel with level mouths,
  and the front caster sits on the same line as the rear contact patch.
