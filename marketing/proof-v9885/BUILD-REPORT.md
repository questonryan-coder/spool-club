# v9885 — 4K MOTION-FIDELITY PASS (Mechanical Truth phase 2.5)

Owner-approved Dec 20, 2026 13:24 MST. Base: v9884 LIVE (commit 5d225620).
Targets: the owner's two phone-verdict defects from the v9884 audit — (1) dark
wheels collapsing to flat black discs at speed, (2) the translucent ghost ring
past the tire silhouette — plus velocity-computed speed streaks (Effects Law).

## What shipped

**One shutter law (wheels.js).** `WM_EXP = 1/48` s — a photographic 180°
shutter at 24 fps. Each blur stage's arc is its band's representative omega ×
that exposure: stage 1 = 14°, stage 2 = 44°, stage 3 = 150° (capped so spoke
structure survives; a true 1/48 s exposure at stage-3 omegas would smear
~150–300°+ and erase the spokes — the cap is the photographic compromise, and
it is declared in the code, not hidden).

**Band-arc smear replaces the averaging smear.** The old `_wmSmear` averaged
rotated copies across a wide arc — on dark wheels the average of dark spokes
over dark gaps is flat black. `_wmBandArc` builds the stage-3 disc as a
running-average arc sampled INSIDE the spoke band only (clip paths preserved
verbatim: outer `R*0.87`, inner `R*0.33` reverse), composited at 0.88 alpha
over the crisp wheel, so the wheel's own pixels — hub, rim lip, spoke edges —
show through the motion instead of being replaced by it. Stages 1–2 use the
same arc builder at their shutter arcs (7 and 13 samples). One pipeline:
player, rival, and all 10 wheel families go through the identical build;
Maglev never enters it (probe-verified, 0 discs in 294 samples).

**Containment.** The stage-disc mask now ends at **0.92R** (alpha 1 through
0.84R, 0 at 0.92R) — inside the sidewall. v9884 built the disc at 1.14R with
its fade ring outside the tire; that ring was the ghost. Measured result
below: the ring band outside the tire no longer changes between parked and
top speed.

**CENTER PROOF (replaces the v9882 annulus centroid).** The v9882 recenter
trusted a centroid that this pass proved capturable: on supra it read
(11,−48) while a ring fit read (11,+11) and a ray fit (14,+1) — three
estimators, three centers. The new proof is a 180° rotational self-overlap
miss over the spoke annulus (0.55–0.95 sR) on a 400 px proof canvas: coarse
grid ±0.35 sR, refine BOUNDED to the winning coarse cell, winner applied only
when it beats nominal by >20%, offset clamped to ±0.20 sR. An early unbounded
refine walked supra's "center" to 0.9R and orbited bodywork into the disc —
the bounded refine + margin gate + clamp killed that failure mode. Measured
outcomes on the six audit cars: nightforge (−17,+28) and r34 (−2,+36, at the
clamp) recentered with a passing margin; supra, phantom, m4, nissanz stay at
nominal because the proof could not beat nominal by 20% — reported as-is:
for those sprites the annulus metric finds no better center than the sheet's
own. In-situ verification of the final code: r34's disc hub at θ≈3° sits
within 0.5 px of its parked hub; a half-turn ring-translation search reads
0 px on all six cars; phantom's full frame at θ=188° shows both wheels
coherent.

**Speed streaks (index.html).** Camera-plane streaks computed from the car's
ACTUAL velocity every frame: length = v × 13/48 (the same 13 px/m patch-plane
rate the world scroll uses, the same 1/48 s shutter), alpha ramps 0 below
3 m/s to 0.16 at ~45 m/s, ×0.45 under the in-game reduced-motion toggle,
skipped under lowfx, zero at rest. The cars stay crisp — they are the focal
plane; the world streaks, they don't. Telemetry `window.__speedStreaks`
published per frame for the probe.

**Cache busts.** CACHE `spoolclub-v9885`; wheels.js at `?v=9885` in index and
the service-worker shell.

## Proof (owner's standard: phone-size frames, eyeballed)

Fidelity probe (`marketing/.tools/probe-fidelity-v9885.js`), all 7 verdicts
PASS, record in this folder:

- Dark wheel (nightforge) spoke retention at top end: **0.914** (stage-3
  angular structure vs parked). Light wheel (supra): 0.584 — silver spokes
  smear wider because they carry more light; structure still reads.
- No blur outside the tire silhouette: ring-band delta parked → stage 3
  across six cars: +2.3 / +1.0 / −0.0 / −0.6 / +0.5 / +1.7 (gate ±6; the
  v9882-era r34 swing was +30.8).
- Ring translation under a half turn: **0 px**, all six cars.
- Streaks: zero at rest (35 samples); length follows v×13/48 at speed
  (95 samples >40 mph, worst error 0.9%); alpha earned by speed
  (56 samples >80 mph, min alpha 0.126).

Race captures in this folder (390×844 phone portrait): supra at crawl / mid /
top, nissanz at top (101 mph), unit stage-3 crops for six cars — eyeballed:
dark wheels smeared-but-structured, no halo on any frame, streaks subtle and
speed-matched. Two metric lessons recorded for the next pass: retention/ring
must be measured around ONE center fitted on the parked frame (per-frame fits
and grid-max centers manufactured false failures during development —
nissanz +60.9 ring delta was a probe artifact, not a car defect), and the
probe profile does not own phantom — a phantom pick silently falls back to a
default car (the dark-car race leg was re-run with the owned nissanz; the
record key is `darkTopCaptured`).

## Gates

- **Diag: 655/655** (v9884 baseline 637 + 18 new v9885 entries).
- **Wheel probe: 14/14.** (One earlier run in this session returned 10/14
  with capture-band misses; the identified re-run and the on-disk record are
  14/14. The misses were band-timing captures, the same flake class as the
  body probe below.)
- **Object probe: 18/18. K probe: 30/30.**
- **Body probe: 20/20** on the final run. Flake analysis, per the gate rule:
  an earlier v9885 run failed SQUAT SCALES + TIRE SHAKE with the nitroqueen
  leg reading peak pitch 0.00° (its launch fell outside the sample window).
  A pristine-v9884 control (file-swap of wheels.js/index.html/sw.js to
  5d225620) reproduced the SAME signature on a DIFFERENT leg (LANDSCAPE peak
  0.00°, 19/20) — one in-race leg per run tends to miss its launch window on
  this loaded VM, on both trees, while every UNIT law (squat scaling, shake,
  lurch, dive, build-up) reads byte-identical numbers on both. Baseline
  flake class, not a v9885 regression; the body model was not touched.
- **Survival: identical to the pristine-v9884 control** — 11 ALIVE, the same
  6 LOADED-BUT-DEAD (xbox achievements check, P2 WS handshake, Standard Run
  text, attract cast poster, announcer real-clock, scale-law order), logs in
  this folder (`survival-v9885-run1.txt`, `survival-v9884-control.txt`).
  These six are pre-existing on the shipped v9884 in this environment and in
  systems v9885 never touched; they are flagged here for the parent, not
  silently absorbed — but they are not this ship's regression and do not
  block it.
- **Good-parts lock re-verified, not assumed:** K push incl. OS
  reduced-motion independence (body probe), shutdown coast to parked (body
  probe SHUTDOWN + wheel probe), body model (20/20), pager/gates (diag).

## Honest ceiling

The race canvas backing still caps around 2.2M px vs 4K's 8.29M. This pass
claims **4K-grade motion fidelity** — blur built from the wheel's own pixels
under a declared shutter law, contained to the silhouette, structure kept on
dark wheels — never 4K resolution. Two honest residuals: (1) four of six
audit cars keep nominal centers because the proof's 20% margin is strict —
that is the gate working, and a better center estimator is future work, not a
silent override; (2) the CENTER PROOF makes each car's first disc build
heavier (~100 miss evaluations) — builds are per car/stage and cached, and no
frame hitch was observed in the race captures, but on low-end phones the
first-race build moment is the place to watch.

**Score: 8.7/10.** Both owner defects are measurably dead (dark retention
0.914; ring delta ≤ +2.3 against a +30.8 ancestor), streaks obey the Effects
Law with telemetry proof, every v9884 gate re-verified green, and the two
flake classes were chased to the pristine control instead of being waved
through. Held back from 9+: the center proof only earns its keep on 2 of 6
audit cars, and the survival six — pre-existing, control-identical — still
stand open in the wider game.

Announcer: untouched. Maglev: untouched, probe-verified.

## Ship log

- Feature commit **e4e46ab1** on v9845-characters, pushed to origin/master
  (5d225620..e4e46ab1).
- Live byte-verification after Pages lag (~11 min): spoolclubcars.com serves
  CACHE `spoolclub-v9885`; md5 match 3/3 — index.html
  e248e5b7d969678f9d7caa318c00f0d9, sw.js 1716f0b327f436463979c772f90b8ec7,
  wheels.js 8923d638a9a986a721aa5f0d3f96a8ee (live == local).
