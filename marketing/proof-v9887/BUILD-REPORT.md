# v9887 — MECHANICAL TRUTH PHASE 2.6: THE WHEEL-SMEAR TRUTH PASS

**Base:** v9886 (live, CACHE `spoolclub-v9886`) · **Cache:** `spoolclub-v9887`
**Surfaces changed:** `wheels.js` (stage builders + telemetry), `sw.js` + `index.html` (cache busts only), `diag/test-v9837.js`, this record. Announcer untouched. Slip and verdict surfaces untouched (v9886 good-parts lock — verdict probe 5/5 re-run green on this build).

## The defect (owner-caught, Dec 20 2026, 16:50)

On his phone, at speed, the rival Heavyweight's wheels rendered as dark **spiral / hypno-lollipop swirls** — "See how funny those wheels are." v9885's fidelity probe had measured those same wheels and passed them (dark-wheel spoke retention 0.914). Both were true: the structure the probe retained was the swirl itself.

## Root cause — two failures, one in the renderer, one in the ruler

**The renderer.** v9885's stage builds were running averages over the shutter arc (stage 3: 26 samples across 150°). A running average is a boxcar filter, and the rotational average of a swept or turbine-bladed spoke is a **spiral** — the average literally draws the vortex the owner photographed. On top of that, the boxcar multiplies the wheel's spoke harmonic by |sinc(k·arc/360°)| = 0.04–0.18 at 150°, so the spokes themselves were filtered out of their own blur; what remained visible was the low-harmonic residue — the swirl.

**The ruler.** v9885's retention metric was the standard deviation of a 72-bin angular profile. Angular variance is dominated by the low harmonics k=1–2 (lighting falloff, body asymmetry — and swirl mass), which a boxcar barely attenuates. The metric therefore certified the artifact: it measured that *something* angular survived, never *the spokes*.

## The fix — true rotational ghosting (`_wmGhost`)

What a real 1/48 s exposure of a spinning wheel records is not a continuous smear — the eye catches the spoke at discrete positions along its travel and holds them as echoes. The stage builders now do exactly that:

- A small comb of **discrete rotated copies of the car's own wheel**, spread evenly across the stage's shutter arc (endpoints included), averaged into one ghost layer.
- The ghost layer is composited **over the crisp wheel** inside the same spoke band as v9885 (annulus clip 0.33R–0.87R — hub and rim lip stay photographic) at the stage's strength. The crisp term never leaves the frame, so the spoke frequency survives at full geometry; the echoes add the travel.
- Tuned parameters (against the anti-swirl metric below, across the six audit cars + m5g90): **stage 1 = 3 echoes over 14° at 0.45 · stage 2 = 5 echoes over 44° at 0.50 · stage 3 = 9 echoes over 150° at 0.50**.
- Retired: `_wmArc` and `_wmBandArc` (deleted, with their lineage recorded in the wheels.js header and the diag). Unchanged: the one shutter law (`WM_EXP = 1/48`, `WM_ARC = [0, 14, 44, 150]` — streaks and wheels still share it), the 0.92R containment mask (no ghost ring — ring deltas this run ≤ +2.2), CENTER PROOF centers, `_wmStageImg`'s crisp rim/hub restoration, one pipeline for player + rival across all 10 wheel families, Maglev never enters the pipeline, reduced-motion/lowfx behavior unchanged.
- One instrumentation addition: `__wheelMotion` telemetry now publishes each disc's drawn center offset (`dx`/`dy`, the CENTER PROOF correction) — the anti-swirl check below reads the wheel around its own true center because of it.

## The new guard — SPOKE-HARMONIC RETENTION (permanent, in the fidelity probe)

**What it measures.** From the PARKED wheel's angular brightness profile (360 one-degree bins, spoke band 0.45R–0.80R), take its dominant **spoke harmonic** k* — the FFT amplitude argmax over k=3..16 (k=1–2 excluded: lighting and asymmetry live there, spokes do not — and a swirl is made of them). Retention = the stage-3 frame's FFT amplitude at that same k*, divided by the parked amplitude at k*. Amplitude only, so the number is rotation-invariant — it does not care what angle the capture froze at.

**Why it separates ghosts from swirl.** A boxcar smear multiplies the k* amplitude by |sinc(k*·arc/360°)| (0.04–0.18 at the stage-3 arc) plus only its thin crisp underlay. Discrete ghosting keeps the full crisp term (1 − strength = 0.50 at stage 3) outright, plus an echo comb whose response at k* stays well clear of the boxcar's nulls. The two builds land in different ranges under this ruler — measured, not theorized (control runs below).

**Measurement law (two false instruments were caught and retired before this one was trusted):**
1. The harmonic frames are drawn at each sprite's **natural aspect**. The shared h=380 unit stage draws elliptical wheels (wh[2]·w ≠ wh[3]·h), and a circular annulus misreads an ellipse's angular phase — phantom read 0.13 elliptical, 0.56 circular, same build.
2. Both profiles are sampled around **one physical center**: nominal DATA center + the CENTER PROOF offset the disc itself is drawn with (telemetry dx/dy). A luminance-centroid fitted center wandered up to 0.5R on some cars (nissanz −50 px) and made the *same build* read anywhere from 0.02 to 1.56 depending on draw order. With the geometry fixed, the check is tight and repeatable (calibration run vs probe run agree within ~0.04).

**Control numbers (this exact measurement, both builds, Dec 20 2026):**

| car | k* | RETIRED smear (v9886) | GHOST (v9887) |
|---|---|---|---|
| supra (light) | 11 | 0.350 | **0.453** |
| nightforge (dark) | 3 | 0.074 | **0.543** |
| phantom | 4 | 0.134 | **0.569** |
| nissanz | 11 | 0.237 | **0.482** |
| m4 | 4 | 0.159 | **0.511** |
| r34 | 4 | 0.066 | **0.459** |
| m5g90 (owner's rival) | 15 | 0.225 | **0.481** |

Smear range 0.066–0.350 · ghost range 0.453–0.569 · **gate 0.40** — above every smear measurement, below every ghost measurement. Stage-2 (45 MPH) retentions, informational: 0.41–1.07 (all mid frames telemetry-confirmed stage 2; values above 1.0 are the echo comb adding constructively at k* on that wheel — reported as measured, no gate rides on them). The legacy v9885 metrics also improved under the same probe: std-dev retention nightforge 0.968 / supra 0.746 (v9885: 0.914 / 0.584), ring deltas within ±2.2 on all seven cars, orbit shift 0 px everywhere, streak law worst error 0.8% over 94 samples.

## Eyeball record (the proof standard the number alone failed last time)

Phone-portrait race sequences in this folder, all captured on the shipped build:
- **Light wheels — supra (player) vs r34 (rival):** `race-supra-crawl.png` (4 MPH — wheels essentially crisp, K at her post, burnout smoke at the driven tire), `race-supra-mid.png`, `race-supra-top.png` (102 MPH — silver multi-spokes read as spokes in motion with visible echo structure on both cars; the rival's dark wheels structured, not discs).
- **Dark wheels — nissanz (player) vs supra (rival):** `race-nissanz-crawl.png`, `race-nissanz-mid.png` (42 MPH — black wheels show clear spoke silhouettes), `race-nissanz-top.png` (101 MPH — black wheels dark but structured; no flat disc, no spiral).
- **Unit crops (stage 3, this folder):** `unit-m5g90-stage3.png` — the owner's exact rival car: the split-spoke pattern is legible with rotational echoes, caliper and hub crisp (the retired build drowned this wheel under a dark swirl fan; prototype comparison panels were eyeballed during tuning). `unit-nightforge-stage3.png` — the turbine wheel keeps its full concentric ring structure across the whole disc. `unit-phantom-stage3.png` — the orange split-spokes repeat at echo angles, unmistakably the same wheel spinning.

Honest description: at race scale the wheels now read as **spokes in motion** at every stage — crisp at crawl, echoed at mid, ghosted at top end. No family produced a spiral or a flat disc in this pass; the darkest wheels (nissanz) read darkest, as they should — dark, but with their spoke geometry intact.

## Gates

- **Diag 685/685** (669 baseline + 16 new: ghost-builder statics, telemetry dx/dy, busts, and the 10 fidelity-probe record verdicts).
- **Fidelity probe v9887: 10/10** — the 7 v9885 verdicts plus the 3 SPOKE-HARMONIC RETENTION verdicts (`marketing/.tools/probe-fidelity-v9887.js`, record `fidelity-probe.json` in this folder).
- **Verdict probe 5/5** (v9886 surfaces untouched) · **wheel 14/14** · **object 18/18** · **K 30/30** · **body 20/20**.
- **Survival identical to the v9886 baseline** — 11 ALIVE, same 6 pre-existing LOADED-BUT-DEAD (xbox achievements layer, P2 WS handshake, Standard Run text, attract poster, announcer real-clock, scale-law order); record `survival-v9887.txt` in this folder, table diffed clean against `proof-v9886/survival-v9886.txt`.
- Flake record, honestly: the first wheel-probe run dropped the superkart crawl sample (the probe's own documented fragile sample; 14/14 on re-run), the first K-probe chain run dropped 3 push-in timing checks (30/30 solo), and the body probe twice dropped one viewport leg's launch sample at exactly 0.00 (a different leg each time; 20/20 on the third run, and the v9886-code control also passed 20/20). All are the documented loaded-VM sampling class — moving, all-or-nothing sample misses, never a wrong value — and every gate above stands on a fully green run of the shipped build.

## Honest score: 8.8/10

The defect class is dead and now guarded by a metric that provably separates the artifact from the fix (control-measured on both builds) plus an eyeball record at phone scale for a light-wheel car, a dark-wheel car, and the owner's exact rival car. What keeps it from 9+: the ghost echoes are a sampled approximation of a true exposure (9 positions, not a continuous integration — chosen *because* the continuous integral is the swirl, but a real long-exposure photograph sits between the two); stage-2 harmonic retention varies widely by wheel (0.41–1.07, informational only); and the first-build cost per car, while lower than the retired averages (17 rotated draws vs 46), is still paid inside the first staging frames. The 4K ceiling from v9885 stands unchanged: this is 4K-grade motion fidelity at the game's canvas cap, not 4K resolution.

## Ship log — LIVE BYTE-VERIFIED

Pushed to `origin/master` and `origin/v9845-characters` (feature commit `794dd519`). After the Pages lag (6 polls on the previous build), the live site at **www.spoolclubcars.com** serves byte-identical files, md5 3/3:

- `index.html` — `7696abf068e088c4d2feb34da1fd0059`
- `sw.js` — `7de29f6fa7cc802ed6e50164a723f1d4` (CACHE `spoolclub-v9887`)
- `wheels.js` — `91f992d44b817227808fed3b57e8bab7`
