# v9882 — MECHANICAL TRUTH PHASE ① — THE WHEEL MOTION PASS

**Status: LIVE** — commit 489dc8db on both branches; live byte-verify PASS
(sw CACHE `spoolclub-v9882`, md5s match — see Ship log).
Base: v9881 (Every-Object). Program: `marketing/mechanical-truth/PROGRAM.md` phase ①.
Reference build: Crownfire V4-E proof (owner verdict Dec 20 06:16, "Sick!").
Defect exhibit: `marketing/mechanical-truth/before-ghost-discs.jpg` — wheels rendered
as ghost discs at 5 MPH under the v9741 FX-cover system.

## What shipped

The wheels themselves now turn. Every wheel of every car is a **live disc built from
that car's own sprite pixels** — cropped at the wheel, pre-rendered in four RPM-earned
blur stages, and drawn back in place, rotated by the angle the wheel has actually
travelled. No foreign art, no procedural wheel: the canopy rule (derived from her own
pixels, like `_drawDamage`).

- **Rotation law:** `theta += omega * dt` per wheel, integrated from the car's motion
  state every frame. `omega = vs / rm` — wheel surface speed over the wheel's radius
  in metres (radius from physics `DIMS` through the drawn scale).
- **Three speeds, kept separate (the phase-③ foundation):** non-driven wheels turn at
  road speed `v`; driven wheels turn at `vs = v * (1 + slip)` — the physics slip
  ratio's own definition (`physics.js tireState`) — so at launch wheel speed and road
  speed honestly disagree, and the gap is exactly where the smoke comes from.
- **Launch burst:** inside the sim's launch envelope (`st.slip`, 1.1 s), a driven
  wheel's surface speed also rides `burst = leg * 11 * (0.35 + 0.65 * throttle)`
  (ceiling 11 m/s ≈ 25 MPH surface speed, scaled by the throttle demand — at the
  clutch hit the tire turns at engine speed through the gearing while the car barely
  moves; the game tach reads gear position, not launch rpm, so throttle is the honest
  in-sim cause). The physics term takes over as `v` builds.
- **Smoke:** the old per-wheel FX cover is gone. Smoke is drawn by `tireSmoke()` from
  the factor model only — driven wheels smoke ∝ `factors().smoke` (slip × heat ×
  driven load), dust ∝ speed — puffs spawn at the contact patch and trail behind and
  above the wheel. No factor, no smoke; smoke never covers the wheel face.
- **Warm-up:** disc stages build one wheel per parked frame during staging, so the
  launch frame never pays a cold-build cost (measured: four cold builds inside the
  first moving frame could eat the whole launch window on a throttled CPU).
- **Maglev Needle:** no wheels, no discs — untouched (probe-verified by sentinel).
  EV-family cars keep wheels under the same law; only their powertrain theatre
  differs, in later phases.
- **Parked law (v9789) untouched:** at standstill — idle, the staging burnout
  minigame, the tree — the sprite ships alone. Wheelspin lives at launch, through
  the slip model, not in the staging burnout the owner already ruled clean.

## Wheel families (classification of the live roster)

Families were classified from each car's wheel geometry in `wheels.js` DATA plus its
physics `DIMS` class — wheel count, radius band, and vehicle kind. The family governs
the disc treatment expectations (a needle's 56 px bogie slivers and a dragster's rear
slick do not ask the same of the renderer); the rotation law itself is one law for all.

| Family | Count | Members (rule) |
|---|---|---|
| street | 61 | all remaining two-wheel road cars |
| hazard-bike | 8 | bandit1216, hassserafini, salvanoscbx, sonicpursuit, twinfang, podroller, crimsoncapsule, lumentrail — oversize wheels (rx ≥ 0.10 of image width) |
| none | 5 | driftfang, floatfang, hydrofang, wavefang, maglevneedle — no wheel geometry |
| streamliner | 4 | ackattack, lightningbolt, dunereins, saltreins — land-speed, 1–2 wheels |
| kart | 4 | blendzall, jetkart, superkart, voltkart |
| rig-monster | 4 | chromerig, stackrig, crushking, mudking — rigs and monster trucks |
| bogie-6 | 3 | machneedle, railneedle, sonicneedle — six bogie wheels |
| novelty | 3 | mowmonster, stoolracer, snowkart — driven/steered wheels at different heights (5th DATA field) |
| open-wheel | 2 | apexformula, indyapex |
| drag-rail | 2 | nitroqueen, nitromonster — rear slick + front runner + wheelie-bar wheel |
| **Total** | **96** | |

## RPM → blur mapping (the earned-blur law)

Stage thresholds on `omega` (rad/s), with hysteresis (a stage falls only below
`threshold × 0.82`, so a wheel hovering at a boundary never flickers):

| Stage | omega (rad/s) | omega (rpm) | Treatment |
|---|---|---|---|
| 0 | < 8 | < ~76 | the wheel itself, rotated — spokes crisp |
| 1 | 8 – 24 | ~76 – 229 | 14° arc blur (5-sample rotational mean) |
| 2 | 24 – 64 | ~229 – 611 | 44° arc blur (9-sample rotational mean) |
| 3 | > 64 | > ~611 | full-circle smear of the **spoke band only** (annulus 0.33R–0.87R at 94% over the sharp original) — hub and rim lip stay photographic |

A street wheel (r ≈ 0.33 m) at 5 MPH turns ≈ 6.8 rad/s → **stage 0**. Stage 3's
band-only smear is the direct fix for the Crownfire proof's one honest flaw (its
full-disc average rang too hard at top speed): the ring cannot form because the hub
and the lip are never averaged.

Two construction rules earned during this ship's own captures:

- **Recenter:** the DATA wheel fractions were measured across several art
  generations; a few cars (r34 worst, ≈0.3R in y) drifted off the wheel the current
  art carries — invisible under the old soft wash, glaring under a defined disc
  (the r34 "blue donut"). Each crop now finds its own center before staging: two
  passes of annulus darkness-centroid (ring band 0.55R–1.02R, so arch shadow and
  hub stay out of the vote), clamped to ±0.35R, and the disc is drawn on the true
  center via a screen-space offset. No dark mass (needle slivers) → nominal center.
- **Static ring:** rotated stages composite over the un-rotated base outside
  0.90R–1.0R — the crop square always catches a fender slice above the tire, and
  bodywork must never rotate (the blue-crescent defect on the first r34 capture).

## Per-stage measurements (probe: `wheel-probe.json`, supra vs r34 unless noted)

| Moment | Ground speed | Driven wheel | Non-driven wheel | Stage read |
|---|---|---|---|---|
| Staging (tree) | 0 MPH | — (parked, sprite alone) | — | discs 0 |
| Launch burst | 1.02 MPH (v = 0.21 m/s) | vs = 7.23 m/s, om = 21.9 rad/s | at road speed | 1–2 (the tire spinning at the hit) |
| Low roll | 4.0 MPH | vs = 5.4 m/s (still in the burst window) | om = 4.6 vs v/r = 5.4 (ratio 0.85) | **0 — spokes read** |
| Hooked crawl (unit) | 5 MPH, slip fed 0.05 | vs = 2.35 vs v = 2.24 m/s, om = 7.1 | — | **0** (crushking) |
| Kart at crawl | 3.93 MPH | vs = 9.17 vs road 1.37 m/s — the superkart genuinely still spins its tire | — | 2, structured (its own spokes smeared, never a featureless disc) |
| Mid | 22.4 MPH | om = 30.3 rad/s | — | 2 (44° arc) |
| High | 62.7 MPH | om = 85.3 rad/s | — | 3 (band smear, hub + lip kept) |
| Drag-rail | launch | nitroqueen: 3 discs turning (slick om 32.8, runner + wheelie wheel at road speed) | — | — |
| Landscape / TV | high band | om = 85.2 / 85.4 rad/s | — | 3 on both form factors |

**A finding, recorded honestly:** three race attempts (superkart, crushking;
acceleration and deceleration) produced **no** hooked driven-wheel sample at
3.5–7 MPH — in this game's physics every car is still inside its slip window at
crawl under power, and the deck stops publishing wheel telemetry in the done
phase. The hooked condition is therefore certified at unit level (drawCar fed a
hooked state turns the driven wheel at road speed, stage 0 — crushking row
above). The owner's 5 MPH screenshot moment — both cars just off the launch —
now shows stage 1–2 structured blur with smoke, because the tires are in fact
spinning there; the featureless ghost disc is what died.

## Captures (real live captures, this build)

- `clone-lowcalm-portrait.png` / `low-portrait.png` — ~4 MPH: spokes read on both
  cars; the player's driven wheel carries launch smoke behind it, face clear.
- `launch-portrait.png` — 2.8 MPH at the hit: rear wheel spinning in smoke, front
  wheel crisp, K at her post with the green flag.
- `clone-mid-portrait.png`, `clone-high-portrait.png` — stage 2 / stage 3 as above.
- `staging-portrait.png`, `staging-landscape.png`, `staging-tv.png` — parked law.
- `high-landscape.png`, `high-tv.png` — stage 3 on landscape and TV.
- `wheel-motion-proof-v9882-SILENT.mp4` — 5.5 s motion proof (55 frames at 10 fps
  across one launch). **Silent by design** (a motion proof, no audio track).

## Gates

- **Diag:** 579/579 PASS, 0 FAIL (v9881 baseline 554/554; +25 v9882 assertions,
  including the probe-record verdicts). The v9857 FACTOR MODEL assertion stands
  and passes: `fx` is computed once — now before the sprite, a pure function, so
  the value is identical — and is consumed by both the wheel discs and the FX
  section. The one retired assertion is the Dec 17 burial-string check, retired
  in place with a note (see Supersession).
- **Wheel probe:** 14/14 verdicts PASS (`wheel-probe.json`).
- **Object probe (v9881):** re-run on this tree — **18/18 PASS** (record
  refreshed in `marketing/proof-v9881/obj-probe.json`; trap, nets, wall band,
  masts, cones all still exact).
- **Survival (three runs, all recorded in this folder):** baseline (pristine
  v9881, this session) = 25/26 alive, dead = {Announcer single-voice (REAL
  clock)}. Final run 1 = 25/26 alive, dead = {Cast poster in attract}. Final
  run 2 = 24/26 alive, dead = {Announcer, Race snapshot on suspend}. Every
  dead is a timing-sensitive check that was ALIVE in at least one other run
  (attract poster: alive in baseline + run 2 with beat 5; snapshot notice:
  alive in baseline + run 1; announcer: alive in run 1) — the documented
  flake family rotating, no feature dead across runs, nothing in the family
  touches the wheel surfaces.
- **Live byte-verify:** after push — CACHE reads `spoolclub-v9882`; md5 of
  wheels.js / index.html / sw.js on www.spoolclubcars.com match the shipped
  files (ship log below).
- **Good-parts lock:** K 1.520 m at −0.91 m, tree 1.830 × 0.460 m, sand trap +
  catch nets live — untouched surfaces; diag carries their standing guards
  (525 K-ship assertions and the v9881 object block all still pass inside the
  579). Announcer audio untouched.

## Supersession (flagged honestly)

This ship **supersedes two earlier rulings for wheels in motion**, on the owner's
own later word: the v9453 rip of wheel extraction/overlay (Dec 17) and the v9741
"NORTH STAR burial — EVERY wheel hidden in motion" law (Dec 17). Both existed
because the wheels were static; the owner's Dec 20 Mechanical Truth program and
the approved Crownfire proof ("Sick!", 06:16) replace them. What survives from
those rulings: no foreign or procedural wheel art (the discs are the car's own
pixels), and the parked law in full. The v9453/v9741 header in wheels.js now
records this, and the diag's burial assertion was retired in place with a note
rather than silently deleted.

## Honest score: 8/10

The law is real and measured: rotation integrates from motion, blur is earned by
RPM, the slip gap drives both the driven wheel and its smoke, and at 5 MPH the
wheels read as wheels. The captures were eyeballed frame by frame; two visual
defects the numbers alone would have shipped (the r34 donut offset, the rotating
fender crescent) were caught and fixed at the construction, not patched per car.

## Residuals

1. **Black wheels at stage 3 read dark.** A black wheel's smeared band is close
   to uniform dark (its own pixels — a silver wheel smears beautifully; the r34
   reads as a dark disc with a defined lip and visible caliper). True to the art;
   lifting it would mean inventing spokes the car does not have.
2. **Recenter is a heuristic.** The annulus centroid assumes a dark tire ring;
   cars whose art puts unusual dark mass in the ring band could pull the center
   a few percent. Clamped at ±0.35R and eyeballed on the capture set; a per-car
   manifest override is the future refinement if a bad center is ever spotted.
3. **Attract-mode cars** build their discs on their first moving frames (the
   staging warm-up covers the race deck; attract's own staging beats usually
   cover it too, but a cold attract race can pay one build hitch).
4. **Mirror path:** for a hypothetically mirrored car (no sideArt, not
   NOSE_RIGHT — none in the current roster), the recenter x-offset does not
   flip sign with the context. Rotation direction does. Dead path today.
5. **Phase ②–⑤ remain:** suspension/body motion, the full drivetrain state
   (clutch slip, shift lurch, bog, limiter), powertrain signatures and chutes,
   engine sound from state. This ship built the wheel-speed/road-speed
   separation those phases read; it did not fake any of their theatre.
6. Survival's attract-poster beat flipped once (flake family) — see Gates.

## Ship log

- Object-probe re-run record: `obj-probe-rerun.json` in this folder (18/18 on
  this tree; the v9881 folder's own record stands as shipped).
- Commit **489dc8db** (code + proofs + this report) pushed to BOTH
  origin/v9845-characters and origin/master.
- **Live byte-verify PASS** (Dec 20, ~11:51 MST, after the Pages deploy lag):
  sw.js CACHE reads `spoolclub-v9882`; md5 of the live files match the shipped
  files exactly — sw.js `4fd25970c27a41c6e1d34ee1d1ddf40f`, wheels.js
  `2c3bbe0dfba91ca171bbbb67f4c02303`, index.html
  `a42d880c633f36b07d69827e3d653ff4`.
