# v9888 — MECHANICAL TRUTH PHASE ③: DRIVETRAIN STATE

**Shipped:** Dec 20, 2026 (America/Phoenix) · Base: v9887 (CACHE `spoolclub-v9887`) · CACHE: `spoolclub-v9888`
**Honest score: 8.6 / 10** — the state is real, stepped from the sim's own numbers, and the verdicts it feeds were caught firing in real races with margins that re-derive from the record. Held back from higher: win-side mechanical naming is structurally rare until a human rival has a manual box (Race a Friend), the AI lane's clutch slip is honestly unmodelled (it has no needle), and one real freeze bug for single-speed cars was caught by the gates late in the pass — fixed and fenced, but it should have been designed out at the first read of `gearBandsFor`.

---

## 1. What shipped

**One drivetrain state per car** — `PHYS.driveNew` / `PHYS.driveStep` (physics.js), stepped inside `stepRacer` from the step's own numbers: the `accelAt` state object, the tire state `accelAt` itself published (`st._ts`), and the pre-factor accel. Nothing recomputes a parallel version of the truth; readers read the sim's own step.

- **Three speeds, one truth.** `roadV` (the car), `wheelV = v·(1+slip)`, `engV` from the gear ceiling (tach law): while the clutch slips, the engine runs ahead toward the launch hold fraction; as engagement converges (exponential lockup, shift-aware τ), engine = wheel. Probe: engine ≥ wheel ≥ road at **every one of 290 sampled steps** of a launch; clutch slip **8.7 m/s at the hit → 0.00**, clutch ends at **1.00**.
- **Clutch slip at launch** — the launch is stepped as a negotiation: hold fraction (the player's real needle at green), engagement τ from the car's own launch character, a 0.45 dip re-opened at every shift.
- **Shift events with measured RPM drop** — every gear change records the drop the tach law itself implies (old-band fraction − new-band fraction at the same speed) into the state; the v9884 body lurch and the state now read the same event. Shift quality is exposed as measured facts (`_lastShiftQ`: grade, pct, the live zone, err) — the window is `shiftZone`'s measurement of the car's powerband, not a script.
- **Bog is a physical state** — entry: launch-flagged bog, or post-shift tach < 0.36 with grip (slip < 0.30) and demand > 0.4; exit with hysteresis at tach > 0.44 (or slip ≥ 0.30). Floor tuned against measurement: a floor shift in the Supra lands at tach ≈ 0.345; a zone landing is ≥ ~0.44. Probe discrimination: SHORT shift at 56% → bog 0.28 s; zone landing 74% → no bog; clean 80% → no bog. Direct-drive cars can never bog.
- **Limiter bounce is a state reading** — band-top kisses counted; sustained only in the last gear at the cap, where `rpmLim` oscillates at the car's own bounce character (hz/depth by class). Speed integration never sees the bounce; phase ⑤ (sound) will read it.
- **Tire shake single-sourced** — `PHYS.shakeBand(slip, mph)` is the v9884 band law's one home; `bodyFactors` calls it, the state publishes it. Probe: **283/283 race samples agree, worst delta 0.030**. Racing-phase render readers (tire smoke/shake paths) now prefer the state's tire; staging/done keep the render computation (the state freezes at the stripe during the coast, by design).
- **Maglev: exact zeros, probe-verified** (rpm/slip/shake/clutch-slip 0, bog false, all speeds 0 under hostile inputs). **EVs get the honest EV state**: direct drive, clutch ≡ 1, no clutch events that cannot happen (unit-verified on the voltkart).

## 2. Mechanical verdicts (SIGNATURE N3) — what qualified, what didn't, and why

The counterfactual is a **shadow twin**: a copy of the racer stepped inside `stepRacer` with the same integrator and the same factor schedule, with qualified event factors removed as they occur (a qualified shift's pen factor divided out during its window; a bogged launch's launch term replaced by the clean term), and shift velocity steps never applied to it. **The total mechanical cost is exact within the sim** (real ET − shadow ET; a clean control run measured shadow 12.336 vs ET 12.336). **Per-event shares are deficit-integral shares** (each event integrates the accel deficit at equal speed) — the total is exact, the split is integral-share, and this report says so because the game can't.

The verdict layer (extending v9886, same one-line style, only when the reaction rule hasn't already spoken) names a cause only when the top event's share of the cost **exceeds the total-time margin** and holds **≥ 60% of the total deficit** — a single dominant cause or silence.

| Event type | Qualified? | Why |
|---|---|---|
| Bogged launch (drag launch term) | **YES** | The factor is a priced term with a clean counterfactual (the same launch, hooked). Fired live: *"Lost it to a bog — .27s in the hole"* — named 0.27, re-derived from the state record 0.273. |
| SHORT shift (pen factor) | **YES** | A graded malfunction with a priced window. Observed live: `{type:"bog", src:"shift", defV:2.24}` alongside its grade record (SHORT, err 11). |
| REDLINE / held gear (pen factor) | **YES** | Same machinery. Observed live: 3 events, deficit integrals 3.00 / 2.75 / 2.54 m/s, shadow 12.756 vs ET 13.901. |
| Clean-launch clutch slip & wheelspin | NO | The counterfactual is a *different driver input*, not a malfunction — the light and the launch grade already judge input. Naming it would invent a margin. |
| Tire shake / spin | NO | A symptom priced inside the tire model; there is no separate factor to remove, so no honest counterfactual exists. |
| AI-lane scripted stumbles | NO | Factor events with no drivetrain-state signature; the state record can't price them. |

**Symmetry, honestly stated:** the rule is loser-relative and symmetric by construction — but in AI races only the player runs a manual box, and the P2 guest grader tops out at penF 0.86 (GOOD), which is not a qualified grade. So today the clause names the *player's* bog/limiter in a loss; win-side naming becomes real when a human rival shifts for himself (Race a Friend). The rival lane also has no launch needle, so its hold is unpublished (`holdModelled`) and its engine reads the wheel — the verdict never uses rival clutch. Recorded here rather than smoothed over.

## 3. THREE-DIAL TUNE — DEFERRED, design intact (the phase's call)

**Decision: do not build it in this pass.** Argument:

1. **A tune system already lives in the game** — per-car `[fd, tires, nos]` sliders (−5..+5) on the Drag Strip, with dyno prediction and race application. SIGNATURE N1's three dials map onto machinery that exists; what it *adds* is (a) shareable tune codes and (b) pressure→slip-curve wiring inside the tire model.
2. **(a) has no honest home yet.** Tune codes were specced to ride the challenge-code machinery of AAA backlog item 7, which is unbuilt. A code format invented here, alone, would be replaced by that machinery — exactly the half-build the task forbids.
3. **(b) endangers a calibrated surface.** The tire model's constants are the calibration the fidelity/body gates are anchored to (v9884–v9887). Rewiring the slip curve for one dial, four days before the Dec 24 freeze, risks the whole gate stack for a feature with no reader yet (the verdict layer doesn't consume tune state; phase ⑤ doesn't either).
4. **The design is recorded, not dropped:** final drive (already the strongest of the existing three — gearing changes shift points against the live powerband window the state now measures), rear tyre pressure (→ the slip curve's peak/ratio response in `tireState`, one factor, added *behind* a re-run of the fidelity + body gates), nitrous character (→ spray ramp shape in the factor schedule). Build it as its own pass with its own gates, after the freeze or inside the AAA tune cycle — with codes riding the challenge-code machinery when that lands.

## 4. The bug the gates caught (read this before the scores)

First full body-probe run on v9888 failed two sections (squat scaling, tire shake). Root cause, found by instrumenting the exact races: **single-speed cars froze at the line.** `gearBandsFor()` returns `null` by design for cars with fewer than 2 gears (topfuel/rocket/train — "no sweep"); `drvInit` read `.ceil` off it for the player, threw inside `stepRacer`, and the Nitroqueen sat at simT 0.1235 forever, frying its tires at slip 0.955 — which also poisoned the mild race's launch phase downstream and starved the shake check. The Maglev would have hit the same wall in a real race (its zeros were unit-proven, but no page race had run it as a racer).

Fix, two layers: drvInit falls back to the `gearCeilings` formula when bands are null (the same formula the rival branch already used), and the state layer now fails safe — any init error retires the layer for that racer (`drvOn=false`) instead of killing the race. A state layer must never be able to kill a race; that's fenced in the diag by name. After the fix: Nitroqueen finishes (232 mph trap), Maglev race completes, body probe 20/20 with the strong/mild peaks back at 2.55° / 0.53° (ratio 4.8×).

## 5. Gates (all on the shipped build)

| Gate | Result |
|---|---|
| Diag `test-v9837.js` | **712/712** (baseline 685; +26 phase checks, +1 single-speed guard) |
| Drivetrain probe (new) | **8/8 ALL PASS** — Maglev zeros · three speeds 290 samples · clutch 8.7→0.00 · shake agreement 283/283 · bog (shift) · verdict fired (.27 named / .273 derived) · margins honest · limiter (3 evts, shadow 12.756 < ET 13.901) |
| Fidelity (v9887 probe) | **10/10** |
| Verdict (v9886 probe) | **5/5** — reaction-rule surfaces unchanged in kind |
| Wheel (v9882 probe) | **14/14** |
| Object (v9881 probe) | **18/18** |
| Body (v9884 probe) | **20/20** (after the §4 fix; the two failures were the freeze, reproduced and explained) |
| K (v9880 probe) | **28/30 recorded** — the two landscape push-timing verdicts fail **identically on the pristine v9887 control**; four takes tonight across both trees rotated the failing timing subset (2/4/1/2) with no code change in any staging/K/tree system. Environmental, not a regression; recorded honestly rather than takes-shopped. |
| Survival | No v9888-attributable change. Tonight's run: 25 ALIVE / 1 dead (race-snapshot timing item) vs the v9887 record's 11 ALIVE / 6 dead — the six baseline items read 5 ALIVE + scale-law ALIVE tonight in systems this phase never touched (announcer clock, P2 transport, xbox layer), i.e. the instrument swings with environment on both trees; the one dead item tonight is a suspend/resume timing read, also untouched here. Full output: `survival-v9888.txt`. |
| Announcer | Untouched (locked files not in the diff). |

Pre-existing, not a gate: `diag/test-physics-v131.js` fails on `window.addEventListener` — verified identical on the pristine tree before this pass began; left as found.

Frames eyeballed (real captures): `frame-launch-slip.png` (launch, both lanes, K trackside, structured wheels), `frame-verdict-bog.png` (the photo-finish stripe frame of a named-bog race), `frame-verdict.png` (limiter race finish). The named verdict text itself is in `drivetrain-probe.json`.

## 6. Files

- `physics.js` — `driveNew`/`driveStep`/`shakeBand` (+ `_dc01`); `accelAt` publishes its tire state.
- `wheels.js` — `bodyFactors` shake reads `PHYS.shakeBand` (inline band kept as fallback, band points unchanged: 0 @ 0.05, 1.00 @ 0.45/60 mph, 0 @ 1.30).
- `index.html` — racer state fields, `drvInit`/`stepDrivetrain`/`closeDrvEv`, shadow stepping in `stepRacer`, qualified-event opening in `doShift` + launch, shift-quality record, the mechanical-verdict clause in `finish()`, racing-phase readers preferring the state's tire, `pDrv`/`rDrv` in `__spoolP2.state()`.
- `diag/test-v9837.js` — +27 checks (incl. probe-record checks reading `proof-v9888/drivetrain-probe.json`).
- Cache busts: `spoolclub-v9888`; `physics.js?v=9888`, `wheels.js?v=9888` across `index.html` / `sw.js` / `join.html`.

## Ship log — LIVE BYTE-VERIFIED

Feature commit `c7ea70d7` pushed to `origin/master` and `origin/v9845-characters`. After the Pages lag (7 polls), **www.spoolclubcars.com** serves byte-identical files, md5 4/4:

- `index.html` — `34f429dd347b38c38fdc8c4030b7f4b2`
- `sw.js` — `5cbf9c61858ae1ce4d29a0c73b9cc2e1` (CACHE `spoolclub-v9888`)
- `wheels.js` — `d8bf1e99ac85be3aea8d3b5919a13f4a`
- `physics.js` — `8376465907aa7affb22727729a350f81`
