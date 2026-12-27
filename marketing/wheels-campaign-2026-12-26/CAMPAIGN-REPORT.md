# WHEELS CAMPAIGN — v9984 (Dec 26, 2026)

Owner directive (Dec 26, 22:29 MST): **"Wheels!!!!! Be relentless at fixing wheels once and for all."**
Exhibit A: the owner's phone capture of a live race — Zero Lag's wheels thin/washed/see-through with the
front disc displaced out of its arch, Clubroom's wheels featureless dark discs, and horizontal streaks
crossing both car bodies. This campaign audited wheels **as rendered in play at speed** (phone viewport,
the game's own drawCar), classified every failure, fixed each class at its root, and verified on captures.

## Class (c1) — centre-proof drag (the exhibit defect) · FIXED
The v9885 centre proof (180° rotational self-overlap) is captured by non-wheel mass on some art and drags
the drawn disc off the axle; at speed the disc orbits and reads as a second, broken wheel.
- **f488 / Zero Lag (both wheels)**: proof sat 0.206R / 0.199R off the axle; the tire-silhouette fit
  (rms 0.002 / 0.012), the bottom-arc fit and marker crops all put the axle ON the DATA centre
  (0.018R). Pinned `WM_PROOF_OVR [0,0]` — in the 412×915 race capture at 131 MPH both wheels now sit in
  their arches with defined spokes (race/412x915-f488-run-09.png).
- **Fleet adjudication** (tire fits + bottom-arc fits + rim-lip coherence + a verdict protocol,
  verdicts3.json): 9 more wheels pinned to their measured axles (apexformula#1, carbonwraith#0, f8#1,
  indyapex#1, machneedle#1, nissanz#0, nitromonster#1, raptor#0, stackrig#2).
- **bentley / Clubroom measured the OTHER way**: its rim-ring fit sits 0.007–0.022R from the PROOF centre
  and 0.166–0.220R from DATA — Clubroom's centres were right; no override. Its defect was the wash (below).
- **Residue, honestly**: 30 contested + 53 no-opinion wheels keep their shipped centres — the instruments
  disagreed or abstained on them; every wheel's numbers are in verdicts3.json. The named follow-up
  instrument is in-motion hub-orbit tracking (the v9951 decider) if the owner wants that residue chased.

## Class (a) — art born cropped (SR-5, 25 cars) · FIXED
Root cause (SR-5 child pass): the v9876 batch-2 sprites were composited by pasting generation-master
cutouts (2848×1296) centre-aligned onto canvases only 2× the old sprite height; taller content overflowed
and tires were flat-cut at paste time (amplitudes 1.03–1.28 = wheels below the canvas).
- 22 cars re-exported from their own generation masters on taller canvases (tire bottom at 0.97,
  amplitudes → 0.93–0.97; reproduction proof alpha IoU 1.0000), r35 completed as a pixel-exact hybrid,
  sf90 fixed DATA-only. **wavefang deliberately untouched** — its master DATA is hub-verified intentional
  sphere geometry (standing adjudication v9933).
- On the new canvases the centre proof drags discs DOWN 0.13–0.20R (ground-shadow mass in the proof
  crop). Adjudicated wheel-by-wheel on marker crops (markSR5-*.png, sr5-sheet1a/b.jpg): 20 wheels pinned
  [0,0] (DATA sits on the hub), 10 bright-rim wheels pinned to their rim-lip coherence centres
  (sharp 2.1–4.9; the fit circle hugs the lip through 360° on the crops). nitroqueen#2 left as shipped —
  its front wheel is occluded by the drag rail in its own art; no instrument could see the hub.
- biturbo at 102 MPH (race-biturbo/412x915-biturbo-run-17.png): complete round tires on the ground line,
  spokes readable — previously flat-cut.

## Class (c2) — ghost wash at speed · FIXED
The stage-3 echo train (9 copies / 150° arc / 0.50 strength) cancelled the spoke harmonics it was meant to
carry: fleet spoke-retention at phone scale measured **median 0.366, p25 0.198** (audit-unit-baseline.json).
Retuned on the m4#1-proven lever, fleet-wide: arcs [0,14,44,**110**], builds (3, 0.42) / (5, 0.44) /
(7, 0.40). Final fleet measurement (audit-unit-final.json): **median 0.579, p25 0.351, p10 0.197**;
155 wheels improved, 25 flat, 5 real regressions (all fine-spoke/dark wheels whose parked art has low
spoke contrast to begin with — their parked read is a dark wheel, and the speed read now matches it).

## Class (c3) — scene-light veil over the discs · FIXED
The v9981 _litPass ran AFTER the discs in the moving path, veiling every wheel under its shade gradient
(bottom stop 0.33 alpha) — dark wheels (Clubroom) crushed to featureless discs. It now runs inside the
pitch transform, over body + driver, BEFORE the discs. Clubroom at 122 MPH
(race-bentley/412x915-bentley-run-10.png): spoke structure visible in both wheels; the blue rim rings read
as design, not as the whole wheel.

## Secondary objective — streaks through car bodies · PINPOINTED + FIXED
Not the background streak systems (v9885/v227 lines are drawn before the cars and car-masked). The
intruders were the **aero wake ribbons** in wheels.js drawCar: anchored at the rear wheel, fanning across
the rear bodywork, drawn AFTER the sprite — saturated cyan/pink/black streaks over the body at 80+ MPH.
The ribbon block now draws BEFORE the sprite (same geometry, same envelope): the body covers the anchored
segment and only the trail beyond the silhouette shows — visible trailing behind Zero Lag's tail in the
race capture, nothing crossing either car.

## Class (d) — showroom/parade divergence · VERIFIED, NO DIVERGENCE FOUND
Showroom boxes re-baked for the 23 re-exported sprites (showroom-boxes.js); the SR-5 census names no
sprite beyond the registered 36. Round 6 walk rig 39/39, Round 7 garage rig 33/33 — the showroom reads
the same complete wheels as the strip.

## Gates
- PIT WALL: **805/844 with the FAIL set identical** to the pre-campaign baseline in the same environment
  (39 fails, all environmental — files absent from the sparse worktree). Pin/cache assertions were
  advanced to v9984 per the suite's own convention (bodies track current pins), the v9927 eccentricity
  assertion now carries p959's SR-5 tuple, and a v9984 block (6 tests, all passing) records this campaign.
- Cache discipline: CACHE spoolclub-v9984; cars/wheels/showroom-boxes at ?v=9984 in index + shell;
  join.html follows cars; the 23 re-exported sprites at ?v=9984 in cars.js.
- ω = v/r untouched (the spin law was never the defect — the discs were drawn around the wrong centres
  and then washed out).

## What remains
1. The contested/no-opinion centre residue (83 wheels, numbers in verdicts3.json) — shipped centres kept;
   chase only with in-motion hub-orbit evidence.
2. Fine-spoke dark wheels (bentley#0 class) retain little harmonic at speed because their art is dark
   parked; they now read at speed the way they read parked. Brightening them means new art, not tuning.
3. f488#0 (rear, 15 thin spokes) retention 0.245 — its race capture reads as a proper wheel; the metric
   tracks one harmonic of a very fine spoke pattern.
