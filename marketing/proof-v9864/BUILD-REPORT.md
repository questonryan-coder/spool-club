# v9864 — CONSEQUENCES — BUILD REPORT (Dec 19, 2026)

**Status: CODE COMPLETE in the worktree, NOT DEPLOYED.** The sequencing law held: the live site serves **v9862** (verified by curl at close of this pass), v9863 (zero-risk renames) has not landed yet, so v9864 is not stamped, not committed, not pushed. Ship steps when live serves v9863: stamp `spoolclub-v9864` (sw CACHE + busts for consequences.js/wheels.js/sfx.js in index.html + sw SHELL, add `./consequences.js?v=9864` to SHELL + the sw fresh list), sed the diag version pins forward, full diag + survival, commit, push, live byte-verify. The tree also gained parallel-lane work during this pass (v9865 naming law, v9866 sounds pass, v9867 world-scaled shutdown) — the stamp step must be re-based on whatever the tree holds then.

Owner directive (Dec 19 18:21): *"Take what is useful and make it our own, on brand — advanced, arcade, style."* BeamNG contributed PRINCIPLES ONLY — damage with memory, component failure, honest slip data (its fictional-brand precedent also validates the v9863 renames). Zero BeamNG assets, code, names or content; a diag gate asserts no `beamng` string exists in any shipped file.

---

## 1. DAMAGE WITH A MEMORY — `consequences.js` (new) + store `spoolclub_damage`

- **Model**: per-car accumulated contact force `f` for the EVENT (the bracket day): record `{day, cars:{id:{f, side}}}` in localStorage; a stale-day record loads as a fresh event (new event = clean cars, diag-verified). Thresholds: **SCRAPED at f ≥ 8, BENT at f ≥ 30**; contact banks force at **30 force/s × severity** (severity = min(1, |latV|/2 + 0.35)) while the car is against the wall.
- **How a car reaches the wall** (new mechanic, factor-driven): lateral drift exists only when a cause creates it — a missed shift kicks `latV += severity × 1.5 × driftSide`, a rough-burn nitrous hit kicks `0.5 × driftSide`, sustained wheelspin (slip > 0.55 in the launch window) wanders it. A spring/damper (spring −lat×1.1, damping exp(−1.6dt), clamp ±4.4 m) pulls a drifting car back; contact registers at **|lat| ≥ 3.42 m** = lane half-width 9.14/2 − car half ~2.3/2 (SCALE_BIBLE lane). Clean driving produces exactly zero drift, zero contact, zero damage.
- **Consequence**: BENT applies **kd × 1.30** (BENT_KD_MUL) to a CLONE of the cached physics profile — the cached profile is never mutated. Sim-measured: Supra quarter 12.837 → 12.899 s (**+0.062 s**), ZR1 +0.029 s — a close race flips, a blowout doesn't.
- **Art** (`wheels.js _drawDamage`, the canopy rule — drawn from the car's own sprite geometry, seeded deterministically per car id via FNV + mulberry32): SCRAPED = broken-segment scrape streaks (bright metal core over a dark under-line, 2–3 dashes per streak with jittered ends, periodic cross-scratches, paint chips) along the contact band — near wall = mid-body band, far wall = roofline band. BENT adds a crumple dent wedge + crease lines at the nose corner, a folded corner flap, and a hanging trim strip at the sill. Drawn on BOTH the parked path (staging/garage views) and the rolling path. First iteration read as pinstripes at race size (too straight, too faint) — strengthened to broken, higher-contrast dashes; the final crop (`crop-scraped-supra.png`) reads as damage, not trim.
- **Repair**: **FREE between events** — garage card button "🔧 STRAIGHTEN & REPAIR — FREE BETWEEN EVENTS" + the Pit Crew service also straightens. Decision on record: a coin price could soft-lock a broke new player whose only car is BENT, so a price does not fit the existing economy cleanly; per the brief's tiebreaker, repair is free and stated on the button itself.
- **Garage honesty**: the card shows "🩹 SCRAPED" / "🔧 BENT — aero penalty until repaired" from the same store the race reads.

## 2. COMPONENT FAILURE — rare, computed, never on a clean pass

Exposure model in `consequences.js`; a perfectly driven pass has **exactly 0%** added risk in both systems (diag-asserted).

- **ENGINE**: exposure points — a REDLINE shift (auto-shift at the needle) banks **+34**; holding the needle at ≥97% of the band banks **+22/s**. Failure probability per exposure event / per second of hold: **p = clamp((points − 40)/600, 0, 0.05)**. Points ≤ 40 — including ONE free redline — price to **exactly 0%**; the 5% cap is reached at 70 points (two redlines ≈ 4.7–5%).
- **TIRE**: requires BOTH factors — burnout heat ≥ 95 (SMOKED OUT) AND a violent launch (wheelspin launch `launchSmokeAmt ≥ 1`, or nitrous flowing inside the first 0.6 s). **p = 0.02 + 0.03 × wheelieFactor (≤ 5%)**, rolled once at launch age 0.35 s. Either factor alone = exactly 0%.
- **The failure itself**: the car COASTS (engine: decel v×1.5+1.5; tire: v×0.85+2.5 plus a 1.1 m/s pull toward the wall), banks no splits past the failure point, and can never win, never bank a best ET, a distance best, or a board submit. Presentation: `sfx.failureCall` (dying rev + steam hiss / bang + flap) and `sfx.scrapeHit` (severity-scaled bandpass tick) in sfx.js; driver bubble "💥 SHE'S HURT!"; announcer TEXT line ("🎙️ IT'S BLOWN!…" / "🎙️ TIRE'S GONE!…").
- **Failure art** (`wheels.js _failFX`, rewritten — see §4): engine = a rising steam/smoke puff column at the hood, burst envelope decaying to a trail; tire = dark smoke at the driven wheel + two rubber flaps rotating at the wheel's true angular speed (ω = v/r, r = 0.33 m). All puffs are immediate-draw radial gradients as a pure function of failAge — this file's own idiom (the plume code's way).

## 3. THE HONEST SLIP

- Splits at **330 / 660 / 1000 ft + finish** join the existing 60' and 1/8 rows, with **trap MPH printed at EVERY split for both lanes** (previously finish-split MPH printed only at the 1/8). All values come from the same physics sim (`simTo` at 100.58 / 201.17 / 304.8 / 402.34 m — diag-verified strictly monotonic in time and speed). The v9861 wall boards and the slip now read from one source.
- **SPEED TRACE**: an SVG graph on the slip (300×86) — your pass as a solid line, the rival dashed, split boards ticked and labelled, "TOP nnn" header. Sampled live from stepRacer traces for both racers.
- **DNF honesty**: a failed car's ET row reads **"DNF — ENGINE" / "DNF — TIRE"** in red; splits past the failure are dashes (never extrapolated, never filled); MARGIN goes to dashes; a note line states the failure point ("DNF — ENGINE AT 218 FT · splits past the failure were never run, so none are printed"); WHAT COST YOU names the cause. Rival splits + rival trace DO appear (the rival's beyond-the-moment splits keep the game's pre-existing `~` estimate marking).

## 4. BUGS FOUND BY THE PROOF PROCESS (two real, one borrowed)

1. **_failFX was written against an imagined API and threw on every failure frame** — it called `spawn(...)`, `wheelGeom(...)` and a free variable `ang`, NONE of which exist in wheels.js. In-game, drawScene's per-frame error catch swallowed it ("keeping last frame"), so the scene froze or blanked from the moment any failure fired — invisible to the string/sim diag suite and to survival (failures never occur in its clean runs). Caught by the deterministic unit render (`marketing/.tools/unit-fx-v9864.html` + `cap-unit-v9864.js`), which now ships in the tools folder as the standing FX proof. **Fixed**: _failFX rewritten self-contained (immediate puffs, DATA[] wheel geometry, ω = v/r flap spin); a new diag check asserts the FX body uses only real APIs.
2. **Dial-in boards printed "NaN"** (v9861 defect, found in this pass's failure frames): the no-dial fallback read `pick.et` / `rival.et`, a field only MONSTER entries carry — both boards NaN whenever the player hadn't set a dial (the v9861 proof had a dial set, masking it). **Fixed**: fallback is the machine record's own quarter ET (`PHYS.machine(zero, top, car).et`, cache-backed), and `_dialBoard` guards non-finite values to "--.--" so no board can ever print NaN again. The v9861 diag check was updated to assert the fixed behavior.
3. **Lane-plate clock on a DNF**: the canvas lane plate for a failed car shows the finish-trigger clock (e.g. "ET 8.215") while its MPH reads 0.0. The SLIP — the official record — is honest; the plate wart is pre-existing loser-clock behavior, recorded here, NOT fixed in this pass (plate logic is shared with normal losses; changing it belongs to a plate-focused pass).

Also fixed en route: the debug surface `__spoolConseq.forceFail` now requires `P.launched` (a pre-launch force produced a 0-ft DNF in captures; real-play rolls are all post-launch by construction).

## 5. VERIFICATION

- **Diag: 390/391.** All 19 v9864 checks pass (17 original + the FX-API check + the dial-board check). The sole FAIL is pre-existing and NOT this pass: `v9852+v9862 CROWD` asserts index.html never references `crew-fullbody` masters — the parallel K-flagger / Maglev-torso work legitimately references `crew-fullbody/k-fullbody.png` and `crew-fullbody/kong-torso.png`. Flagged for the crowd lane; not rewritten here.
- **Survival: 24/26.** Both deaths are the documented load flakes (Cast poster in attract; Announcer single-voice REAL clock — its maxSim=1 invariant HELD). First run under heavier parallel load showed 23/26. No v9864 surface is exercised by the survival suite (it predates failures) and none broke.
- **Captures** (`marketing/proof-v9864/`): `scraped-at-the-line.png` + `crop-scraped-supra.png` (SCRAPED Ironblock at the line, streaks verified by eye), `bent-garage-card.png` (BENT card + free-repair button), `failure-engine.png` (forced engine failure at ~62 mph: car coasting at 21 mph past the 330 board, steam trailing, rival gone), `failure-fx-unit.png` (deterministic unit render: engine steam / tire smoke + flaps / BENT overlay), `slip-dnf.png` (DNF — ENGINE at 218 ft, real 60' split, dashes past the failure, trace cliff), `slip-clean.png` (clean pass: full splits + MPH at every split both lanes, both traces).
- **Not captured**: a post-fix in-frame dial-board shot (the headless staging flow kept landing on the page footer under VM load; the fix is diag-locked instead). A `ReferenceError: spoolFullName is not defined` (the parallel v9865 naming-law helper) surfaced once in the stripped staging harness — the v9865 diag check for it passes; noted for that lane.

## 6. DEVIATIONS (stated, not hidden)

1. **No recorded KONG failure clip exists and none was fabricated.** The announcer call is a TEXT line in KONG's voice + the sfx failure sting + the driver bubble. A recorded line is an owner studio item.
2. **The rival carries no damage/failure model** — its stumbles already model rival trouble. Its splits and speed trace DO appear on the slip (brief requirement exceeded there).
3. **Repair is free between events** (economy rationale in §1).
4. **Drift→wall contact is a new mechanic** — none existed. Its causes are missed shifts, rough nitrous and sustained wheelspin only.
5. **Guard-wall scrape sound shipped inside this pass** as `sfx.scrapeHit` (it was also on the queued sounds-pass list; the v9866 sounds pass has since landed its own factor-law version in the same tree — the ship step should reconcile the two scrape voices).
6. **Player lateral render uses a 0.55 screen factor** vs the far-plane ppm (visual lane-depth compression, commented in code) — the physics wall (3.42 m) and the drawn wall meet by construction of the factor, stated here because the factor is a presentational choice, not a measurement.
7. **Deployment is outstanding by design** (sequencing gate, see header). Everything else — code, diag, survival, captures, report — is done.

## 7. HONEST SCORE — 8/10, like a player

The systems are real: damage persists, costs time, and shows; failure is earned by abuse and impossible on a clean pass; the slip tells the truth including the trace cliff on a DNF. The score is held at 8 by: the failure FX are good-not-great at race size (the steam reads; the tire flaps are subtle), the DNF lane-plate wart (§4.3), and the fact that the whole layer is still undeployed behind the v9863 gate. The proof process earned its keep — it caught a failure path that would have frozen the scene on the first real blown engine.

---

## SHIPPED — v9864 LIVE (Dec 19, 2026, ~20:2x MST)

- **Ship commit:** `8809d6aa7b1e9550c30ddbb8db60ad2e62f3f181` on master + v9845-characters (both pushed; parent 78bdcd30, the v9863 ship record).
- **Ship method:** hunk-level staging off HEAD (the v9863 method). The working tree carried the v9865/v9866/v9867 lanes' uncommitted work; the staged blobs were assembled from HEAD + v9864 hunks only and grep-verified to contain ZERO references to sibling-lane files (spoolFullName / tracksfx / soul.js / drivers-data / v9865 / v9866 / v9867 markers: 0 in index.html, wheels.js, sfx.js, sw.js, consequences.js, diag). 22 files: consequences.js (new), index.html, wheels.js, sfx.js, sw.js, diag/test-v9837.js, marketing/proof-v9864/*, marketing/.tools/*v9864*.
- **One assembly correction worth recording:** the first staged diag placed the v9864 check block AFTER the suite's `process.exit` summary line (HEAD's summary sat at the old end-of-file; the lane had appended its block after it in the working tree). The shipped-tree run exposed it — 350/350 with zero v9864 checks executed. The diag was rebuilt with the block before the summary and restaged before commit; the numbers below are from the corrected tree.
- **Shipped-tree diag (git archive of the index, pruned extraction — full-tree extraction hit a workspace disk quota; the pruned tree carries every file the suites read): 369/369 PASS, 0 FAIL** — all 19 v9864 checks execute and pass, including clean-pass = exactly 0% added failure risk and the dial-board NaN guard. The working tree's earlier crowd-string FAIL does not reproduce on the shipped-tree basis (it was sibling-lane crew-fullbody references, as suspected in §5).
- **Shipped-tree survival: 25/26 ALIVE (best of three runs).** Dead item: Race snapshot on suspend (v9848 P2) — a rotating real-clock load flake documented since the v9858 pass (it flaked there too, on a build that shipped); it tripped on runs 1–2 under heavy VM load from this ship's own extraction/test churn. Run 3 was OOM-killed mid-suite after recording the Announcer single-voice flake WITH its core invariant intact (maxSim=1, raceDone=true — the documented announcer flake shape). Cast poster attract was ALIVE on the completed runs. No v9864 feature is implicated by any dead item; v9864's own systems are diag-locked 19/19.
- **Live byte-verify (spoolclubcars.com, after ~12 min Pages lag): ALL MATCH.** Live sw.js serves `spoolclub-v9864`. sha256 of shipped files (identical live):
  - index.html `bb6026247148600b10b639262fb546748646ee7b97b4c3d6d89755b248ff9681`
  - sw.js `7cc3203b1bfc2d111dd96e4bbd4ffd9d3a3118ad7028e5b41053d63fe77ed13b`
  - wheels.js `b34c9c9cebeba832c9b20eff8f58d19c0a2ef24223c0d862b08b7ef7af1e5dae`
  - sfx.js `cb3b94dedda74f7a2a1f760b22781fb63050c51947aa4008c56fb93b207a88e5`
  - consequences.js `eaa90c16e2ff8f64597bb105e644e2e564f852868a8d3fb63247feff8170d3f4`
  - diag/test-v9837.js `fce432eb693341bd7a8b90b93948a030cde87cc490dfe1743cae0b7a97034807`
- **Reconciliation (§6 of the build report):** v9864 ships coherent on its own — the 0.25 s scrape tick is the shipped sustained scrape voice; v9866's factor-driven scrape supersedes it when the sounds pass ships. The v9861 dial-board NaN fix (class-ET fallback + finite guard) shipped inside this build, as planned.
