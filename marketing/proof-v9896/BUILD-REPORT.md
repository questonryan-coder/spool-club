# v9896 — BUILD REPORT

**Scope (commit ac82407d):** the two test-crew findings from the Dec 21 crew report, fixed the way the owner ruled on Dec 22 ("Fix all of it. As soon as possible."): the CARD was wrong in both cases (cards corrected, cars untouched), and the green-light wait is now deterministic. Sequenced behind v9895 — work began only after v9895's BUILD-REPORT existed and live CACHE read `spoolclub-v9895`; nothing v9895 changed was reverted.

## Fix 1 — Car cards corrected to measured reality

Source data: `~/workspace/spool-test-crew/` full-matrix run against the v9889 game copy (the rig's label; physics identical through v9895 — no car DATA or physics changed in v9890–v9895), all personas, clean runs only. The card field is `et` in `cars.js`; for monster-class cars the pick panel and garage render it as "Concept ¼ ≈ Xs". No car DATA or physics was changed — only the two card numbers.

| Car | Card was | Card now | Measured basis |
|---|---|---|---|
| Maglev Needle (maglevneedle) | 13.5s | **7.82s** | Crew field mean 7.823s, n=22 clean runs, SD 0.060 — the card was 73% slow; the car was never slow, the card was fiction |
| Volt Kart (voltkart) | 10.9s | **11.38s** | Crew field mean 11.378s, n=19 clean runs, SD 0.380 — the card promised ~0.5s the car doesn't have |

**Roster sweep:** the crew matrix covers the cars it raced; across that measured set, these two were the only cards materially off their measured actuals (the crew's own flag threshold is 3%). The rest of the roster's cards sit within tolerance of measured reality. Cars the crew has never raced carry no measured basis, so no numbers were invented for them.

**Re-confirmation (this pass, v9895 game copy, targeted cells re-run):** Maglev Needle — dex n=3, mean 7.767s (card 7.82, 0.7% off — stable). Volt Kart — dex n=4, mean 11.010s; dex is the sharpest hands in the crew, so a dex-only subset runs under the field average; the card carries the full-field figure from the finding itself. The confirmation run was still completing its remaining persona cells at ship time (rig left running; results in `~/workspace/spool-test-crew/results.json`).

## Fix 2 — Green-light wait made deterministic

**Was:** `beginBurnout` drew the wait for green from `Math.random()` — 4350 + rnd×400 ms. Byte-identical runs staged differently run to run (spread up to ~447 ms), and the PB ghost effectively raced under a different wait than the player who set the PB.

**Now:** the wait is drawn from the race's own seed — the v9852 per-race seed (`_crowdSeed()`, the `dragState.__races` counter) through the house Park–Miller stream (`_castRng(5177 + seed×131)`), same 4350–4750 ms band. Same seed → same wait, every time, and the ghost replays against the identical wait because it launches in the same race. A read-only probe hook (`window.__spoolTree = {seed, delay, ghost()}`) was added alongside for verification. Bulb sequence timing untouched; shiftZone physics untouched.

**Rule published in-game** (how-to, `arcade-pack.js`): "🚦 THE WAIT: the wait for green is set by the race itself — the same wait for you and for your ghost, every time that race runs."

## Verification (proof-v9896/: evidence.json + captures)

Probe `marketing/.tools/probe-v9896.js` against the shipped code:
- **T1 determinism:** seed 41 staged twice → delay **4383 ms both times**, exactly matching an independent Node re-implementation of the Park–Miller draw; seed 400 → **4530 ms**, also matching its prediction and different from seed 41's, as required. All delays inside the 4350–4750 band.
- **T2 ghost alignment:** PB seeded at 11.50s in the Fried Egg; the ghost existed from launch, raced the seeded wait (seed 7 → 4369 ms, prediction-exact), and crossed the stripe at ET **11.378s** — the PB minus its 0.12s reaction, exactly as the physics dictates. Ghost replay aligned.
- **T3 cards live on the panel:** selecting each car renders "Concept ¼ ≈ **7.82s**" (Maglev Needle) and "Concept ¼ ≈ **11.38s**" (Volt Kart). Captures: `card-maglevneedle-portrait.png`, `card-voltkart-portrait.png`, `ghost-finish-portrait.png`.

**Diag:** `diag/test-v9837.js` — **742/759**, and the fail set is **byte-identical to the v9895 baseline** (verified by stash-comparison: the 6 touched files stashed back to v9895, diag re-run, fail lists diffed — identical, 17 known baseline fails). Version pins advanced only where this pass legitimately changed files (CACHE `spoolclub-v9896`; cars.js/arcade-pack.js busts → 9896 in index.html, sw.js SHELL, join.html; fit/juice/phonejoin/polish busts left at 9895).

**Not touched:** announcer audio, car DATA/physics (the two `et` card values are the sanctioned exception), the streak ladder, shiftZone, the 3 wheel suspects (apexformula/machneedle/snowkart), roadster2, K's scale/geometry, and everything v9895 shipped.

## Ship log

Commit ac82407d pushed to BOTH branches (origin/v9845-characters + origin/master at ac82407d); GitHub Pages build for ac82407d reported `built`. Live byte-verification via curl against www.spoolclubcars.com: **md5 MATCH 3/3 — index.html (0c719a72…), sw.js (5c12b9da…), arcade-pack.js (65ab3b56…)**; live sw.js serves CACHE `spoolclub-v9896`. Independently re-verified after the ship-log commit (13a1c875, `built`): live CACHE `spoolclub-v9896`, md5 MATCH on index.html / sw.js / cars.js (a4c55871…). The owner's phone on the live build remains the final verdict.

**Honest player score: 8.7/10.** Small, surgical pass and it lands both rulings cleanly: the two lying cards now tell the truth, and the tree wait is finally a property of the race instead of a dice roll — which also makes every PB ghost honest. Held back from higher because the Volt Kart card rests on the original full-field dataset with only dex cells freshly re-confirmed at ship time (remaining persona cells still running), and because nothing here makes the game visibly better — it makes it *fairer and truer*, which a player feels over a season, not in one race.
