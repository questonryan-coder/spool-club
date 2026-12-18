# Spool Club — Special-Feature Cars: Full Inventory + Plan

**Date:** Dec 18, 2026
**Status:** PLAN ONLY. No code, art, builds, tests, or git were performed for this document.
**Owner directive:** Dec 18, 2026 13:16 MST — "Some cars have extra features that need to be planned out properly such as hazard and others."
**Owner addition:** Dec 18, 2026 13:18 MST — flight and water as musings under consideration (exploration only, Sections 17–18).
**Owner scope update:** Dec 18, 2026 13:28 MST — water = ONE water track (venue variant) + a roster of 8 unique water vehicles (Section 18).

**Version caveat (read first):** The shipped game is **v9842**. The working tree contains staged, unshipped **v9843** changes (sound pass, read-only for this task). Where current behavior differs between the two, this plan says so explicitly. Nothing in this plan authorizes shipping v9843; that ship is separately blocked pending the owner's explicit go.

**Sources:** `cars.js`, `index.html`, `wheels.js`, `hazardfx.js`, `physics.js`, `sfx.js`, `arcade-pack.js`, `arcade.js`, `attract.js`, `showroom.js`, `juice.js`; `marketing/signature-car-style.md`; `marketing/car-perfection-audit-2026-12-18.md`; `marketing/car-perfection-passes-log.md`.

---

## Standing laws every feature in this plan must obey

These are already decided. No feature below may break them; where a feature currently strains one, the gap is called out in its section.

1. **Wheel law (Dec 17, 2026):** wheels are completely hidden in motion on all drivetrains. At 0 MPH the car is the untouched factory sprite. No effect may resurrect visible wheels in motion or overlay the parked sprite.
2. **Parked law:** at 0 MPH in staging, the car shows no exhaust FX overlay. (The older good-parts note about staging exhaust pops is superseded by the v9789 parked law.)
3. **Signature style ("Night-Meet Studio"):** one sky/light rule for the whole roster — key light high front-left, magenta rim kiss `#ff2ea6`, cyan low fill `#37c8ff`, three-band paint with true factory color in the mid band, engine-drawn contact shadow (never baked). §2.7: no per-car "special" lighting that breaks the one-sky rule. Effects live at exhaust, tires, and road — not painted onto bodies.
4. **No badges:** no manufacturer badges or logos in art. Factual naming + disclaimer only, under the hybrid rights path. Spool/merch rights are **not** zero-risk (Dec 16, 2026 audit); never claim "we own all rights" for Spool.
5. **Format:** sideways two-lane landscape racing, one screen, both lanes visible, exactly four controls (SELECT, UP/DOWN, SHIFT, NITROUS), BACK always available, nothing blocks the race.
6. **Showroom (Dec 18, 2026):** the showroom never has cards. It presents the actual car — sprite on the signature stage.
7. **Data truth:** a car's card is its promise. The Dec 18, 2026 owner ruling on the Monster pace gap was "tune the physics to the cards," not restate the cards downward.

---

## Inventory at a glance

| # | Feature | Cars | State |
|---|---------|------|-------|
| 1 | HAZARD dedicated FX system | `hazardcrx` | Built, but duplicated by a legacy system |
| 2 | Orbital Roadster + Orbital Catch quest | `roadster2` (+ red show-only car) | Built; roll trigger contradicts owner's stated final spec |
| 3 | Needle FX (rocket needles) | `sonicneedle`, `machneedle` | Built, most complete Monster FX set |
| 4 | Hover/fan class | `floatfang`, `driftfang` | Built (launch + meter + air sound) |
| 5 | Chariot sway class | `dunereins`, `saltreins` (+ rocket/boat sway flags) | Built |
| 6 | Rig momentum class | `stackrig`, `chromerig`, `crushking`, `mudking` (+ train flags) | Built |
| 7 | Bike specials | 10 bike-flag cars | Built; one fiction treatment missing (`lumentrail`) |
| 8 | Legend boost-jump | `nightscanner`, `dawnscanner` | Built; reads as boost + pitch, jump read unverified |
| 9 | Kart / absurd classes | 7 kart-flag cars | Built (launch + meter) |
| 10 | Top Fuel class | `nitromonster`, `nitroqueen` | Built (single-speed + camera trauma) |
| 11 | Formula class | `apexformula`, `indyapex` | Built; AWD data bug |
| 12 | Train class | `maglevneedle`, `railneedle` | Built; one voice residual |
| 13 | AWD-only Monsters + missing jet fiction | `zr1xv4e`, `jeskov4e`, `hazardcrx`, `crxdrag` | Partial; `crxdrag` jets are fiction-only |
| 14 | Per-car data specials | `skyline2027`, `r35`, all-car Elite/Apex, mode-locked cars | Built |
| 15 | Sound specials | roster-wide | v9842 weak for Monsters; largely fixed in unshipped v9843, residuals remain |
| 16 | Per-car exhaust anchors | all 96 | Built; generic anchor wrong on ~6 real cars |

Also inventoried: presentation specials (Section 15) and the physics-class substrate (Section 16).
Exploration (not decided): **Flight** (Section 17), **Water track + 8 vehicles** (Section 18).

---

## 1. HAZARD — `hazardcrx` (Honda CR-X "HAZARD")

### Intent
Owner-directed Dec 17, 2026 07:53. A dedicated FX module (`hazardfx.js`, `window.SpoolHazard`, v8853) makes HAZARD the roster's exhaust spectacle: a 2,000 hp AWD exhibition car (turbo K-series + electric wheel motors, stated 8.1 @ 172 MPH) whose hood-exit zoomies, turbo spinner, wastegate, and livery are all simulated hardware, not decoration. It is in `SD_MONSTER_POOL` and headlines the attract matchup against `stormarc`.

### Current state (verified from code)
- **Dedicated anchors:** quad hood-exit zoomie tips `[0.672, 0.256]`, `[0.702, 0.259]`, `[0.731, 0.261]`, `[0.759, 0.262]`; turbo spinner `[0.8365, 0.403, 0.0235]`; livery box `[0.330, 0.461, 0.494, 0.761]`; wastegate `[0.688, 0.620]`. Exhaust anchor `[0.672, 0.256]` is consistent in both `wheels.js EXH` and `index.html EXH_TIP`.
- **Boost model:** `boostPsi` caps at 52 PSI; nitrous adds 14; tree phase adds 8. A blue flame core appears above 34 PSI or during nitrous.
- **`drawBehind`:** quad zoomie ribbons; blue core at peak PSI/nitrous; sparks + heat-shimmer particles capped at 42 (low FX) / 90 (full).
- **`drawOver`:** hood glow; procedural turbo spinner with spool-up/down; wastegate backfire of 100–150 ms on a perfect shift; livery pulse as a diegetic shift light when NOS is armed or RPM is 0.78–1.00.
- Two-step staging pulse exists. Torque rock + rev micro-vibration special case in `index.html` (~line 3121).
- Parked law is respected in the intended architecture: effects only when the flame/work factor `k > 0`.
- The "launch arch" referenced in the perfection passes log is this car's launch/pitch motion treatment, not a physical structure.

### Gaps
1. **Duplication — the headline defect.** `index.html` (~line 3636) still contains a legacy `_hazardFlames` system, plus a `_hazard()` wrapper that calls `SpoolHazard`. Two Hazard flame systems coexist. They can double-draw, drift apart in palette/timing, and make any future fix land in only one of them.
2. Signature-style tension: the additive hood glow and livery pulse are the roster's closest approach to §2.7's "no per-car special lighting" line. They are defensible only while they read as hardware (hood heat, shift light), not as body paint or scene lighting.
3. No single documented palette contract: the legacy path carries the blue-player / orange-rival logic; the module path must be confirmed to carry the same rule after any consolidation.

### Planned treatment (build spec)
- **Trigger:** unchanged — module active whenever `hazardcrx` is on track; flame/particle work only when `k > 0` (parked law); backfire only on a PERFECT shift grade; livery pulse only when NOS armed or RPM ∈ [0.78, 1.00]; blue core only when PSI > 34 or nitrous active.
- **Visuals:** `hazardfx.js` becomes the **only** Hazard renderer. Quad zoomie ribbons from the four hood tips; spinner at its anchor with spool lag tied to PSI delta; wastegate pop at its anchor; livery pulse confined to the livery box. Particle caps stay 42/90. Palette: blue core/flame for the player car, orange for the rival — one rule, implemented once, in the module.
- **Sound:** no new voice; HAZARD keeps its family voice (Section 14) plus the existing perfect-shift backfire cue. The wastegate visual pop and the backfire cue must fire on the same frame event (the perfect-shift grade), never on separate timers.
- **Timing:** backfire 100–150 ms; spinner spool-up/down follows PSI with visible lag (not instant); two-step pulse only in the tree phase.
- **Consolidation step:** delete the legacy `_hazardFlames` path and route the `_hazard()` wrapper's callers straight to `SpoolHazard`, preserving: parked law, blue/orange palette logic, hood-stack-up silhouette, shift/nitrous timing, low-FX and reduced-motion behavior.

### Law interactions
Wheel law: module already honors it — keep as a regression check. Signature style: glow/pulse must stay hardware-local (see guardrail above). No badges: the HAZARD door livery is the car's own concept art and was kept in Pass 2 — do not confuse it with the `crxdrag` card-art badge violation (Section 12).

### Verification (live game)
1. Stage HAZARD at 0 MPH: sprite untouched, zero flame/glow overlay (parked law).
2. Launch + full run: zoomie ribbons from all four hood tips, spinner visibly spooling, blue core only at peak PSI/nitrous.
3. Perfect shift: one wastegate pop + backfire cue, same beat, 100–150 ms.
4. HAZARD as rival: orange palette, same geometry.
5. Low-FX mode: particle count visibly capped, no frame drops on a phone-sized viewport.
6. Code check after consolidation: exactly one Hazard flame renderer exists.

### Owner decision
- **D1 — Consolidation:** merge to `hazardfx.js` only (recommended in this plan), or keep both systems with a documented boundary? Intent is not recorded; this is genuinely the owner's call. Everything else in this section is already decided by existing law and code.

---

## 2. Orbital Roadster + Orbital Catch — `roadster2`

### Intent (owner-recorded fiction and rules)
- The **red** first-generation car is show-only, in space, with a spacesuit mannequin. It is never drivable and never a prize.
- The **white** car is drivable and winnable, ground lanes only.
- Red button = thruster burst. A clean fire barrel-rolls the car — pure show, zero time lost. A mistimed fire bites: `boostF 1.0`, `dragF 0.68` for 1.4 s.
- Car data: secret, class `hover`, hover + thruster, AWD, 1,341 hp, stated 7.9 @ 184 MPH, four gears via a `gearsFor` special case (thruster stages).
- **Owner's final stated roll spec: Roadster + final gear + SHIFT+NITROUS together + WIN.**

### Current state (verified from code)
- **The roll trigger contradicts the owner's spec — this is the plan's #1 discrepancy.** In-race, the barrel roll fires on **any clean nitrous-window fire** (`cvRollStart` set at `index.html` ~line 4120), at any gear, win or lose. The render (~lines 3127/3518) runs 0.92 s with a sine-squared lift arc and a rear-view true rotation; shadow shrinks/fades with lift (`rollK`).
- The SHIFT+NITROUS chord exists in code but belongs to the **Orbital Catch** quest, not the roll.
- **Orbital Catch stage machine** (`index.html` ~lines 4470–4590, `orbitalStage()`):
  - *Stage 1:* red-car flyby every second race until caught. Catch = SHIFT+NITROUS chord within a 220 ms hold window during a 2,000 ms flyby (450 ms sonic warning + 700 ms crossing).
  - *Stage 2:* flyby every race; a chord catch sets `roadster.caught` and grants a **show-only garage card** (the red car).
  - *Stage 3:* perfect run required — chord catch + perfect launch (needle in zone by the player's own hand) + all shifts PERFECT (grade count = `shiftsFor`) + dead-center perfect nitrous. Success unlocks the drivable white `roadster2`. Failure reasons are itemized to the player.
- **Flyby presentation:** `teslaFly()` — sonic-boom pop, blur, streak. Both sky images use `art/side/roadster2-red.webp`; the `roadster2` sky image is flipped `scaleY(-1)`. Sound cues in `sfx.js`: `orbitalStage(1/2/3)`, `orbitalCatch`, `orbitalReveal`, `barrelRoll`. `arcade.js` has a `tesla("catch")` fanfare + chant. `ROCKET_DEMO` mode exists, session-only, saves nothing.
- **Attract:** labels the car "ORBITAL ROADSTER · DRIVABLE · WINNABLE"; a dedicated flight beat (~line 836) — blue cold-gas jets, lift arc, shadow separation. `drawSpace` (~line 483) has the red-orbital flyby beat: red car unmanned, slow yaw drift, **no jets and no roll** (per the v6765 comment).
- **Showroom:** gold-glow stage + badge "WHITE ROADSTER · DRIVABLE · WINNABLE" (`showroom.js` ~lines 126/147). This is actual-car stage presentation, compatible with the Dec 18 showroom ruling.

### Gaps
1. **Roll trigger vs. owner spec** (above). Either the code or the recorded spec is wrong; they cannot both stand.
2. **Duplicated red-card wording:** `renderGarageStarman` and `renderGarageRoadster` both create a red show-only card alongside the real white-car unlock.
3. **Mislabeled achievement:** the list (~line 4992) shows "⚪ White Roadster — Win the white roadster (drivable)" but keys it to `roadster.caught` — the red show-only catch flag. The label and the key describe different cars.
4. Attract wording drift: any looser "barrel-roll flyby" phrasing elsewhere conflicts with the `drawSpace` no-jets/no-roll rule for the red car. The red car never rolls; only the white drivable car rolls, in-race.

### Planned treatment (build spec, both branches)
- **Catch quest:** unchanged. Stages, chord window (220 ms hold inside the 2,000 ms flyby), perfect-run requirements, and itemized failure reasons are good and stay.
- **Roll — Branch A (owner spec wins):** roll triggers only when all four hold: car is `roadster2`, current gear is the final gear, SHIFT+NITROUS chord is pressed together, and the race is won. Render unchanged (0.92 s, sine-squared lift, shadow response). Clean ordinary nitrous fires keep the thruster burst and voice but do **not** roll.
- **Roll — Branch B (shipped behavior wins):** roll stays on any clean nitrous fire; the owner's recorded spec is formally retired and the in-game help/attract copy is updated to say "clean burn = barrel roll."
- **Either branch:** mistimed fire keeps the bite (`boostF 1.0`, `dragF 0.68`, 1.4 s); roll remains visual-only, zero time effect; red car never rolls, never jets in the space beat.
- **Garage cleanup (both branches):** one red show-only card (merge the two renderers), labeled as the red car; the white-roadster achievement re-keyed to the actual white-car unlock flag, with the red catch getting its own correctly labeled line.
- **Sound:** unchanged — authored EV voice (Section 14), `barrelRoll` cue on roll start, stage/catch/reveal cues as-is.

### Law interactions
Wheel law: the roll's vertical-flip + lift treatment already coexists with hidden motion wheels; the flip must never expose a parked-sprite wheel state mid-roll. Signature style: cold-gas jets are exhaust/hardware effects — allowed; no body-painted glow. Showroom ruling: gold-glow stage presents the actual car — compliant; do not reintroduce card presentation. Controls: the chord uses two of the existing four controls — no new control.

### Verification (live game)
1. Branch A: clean nitrous fire in gear 2 → burst, no roll. Final-gear chord fire + win → exactly one roll. Final-gear chord fire + loss → no roll.
2. Branch B: clean fire at any gear → roll; mistimed fire → bite, no roll.
3. Catch: flyby cadence per stage (every 2nd race, then every race); chord inside the window catches; outside fails with the correct itemized reason.
4. Perfect run with one merely-GREAT shift → no unlock, reason names the shift.
5. Garage: exactly one red show-only card; white achievement unlocks only with the white car.
6. Attract space beat: red car, unmanned, yaw drift, no jets, no roll.

### Owner decisions
- **D2 — Roll trigger:** Branch A (final gear + chord + win) or Branch B (any clean fire)? The single biggest open intent question in this plan.
- **D3 — Garage wording cleanup:** approve merging the duplicate red cards and re-keying the white-roadster achievement (recommended; copy-level, no behavior change).

---

## 3. Needle FX — `sonicneedle`, `machneedle` (rocket class)

### Intent
The two rocket needles are land-speed-record machines; their FX set is the most complete Monster treatment in the game and the quality bar other classes are measured against.

### Current state (verified from code)
`wheels.js needleFX` applies to these two cars only:
- Staging vapor venting.
- Tapered shock-diamond plume cones.
- Ground ribbon above 100 MPH that visually buries the bogie wheels.
- Nose shock cone at ≥250 MPH.
- Brake/parachute sequence; comic parachute + "435 MPH TRAP!" burst at ≥380 MPH or when the trap flag is set.
- Both cars carry six-wheel geometry in `wheels.js`. Physics: single-speed profile; `stream` flag gives ×3.0 top-end factor to player and rival. Class meter/burn language: "THRUST SPOOL" (rocket burn label).

### Gaps
1. Sound layering inconsistency (shared with Section 14): the legacy `ENG_CYL` archetype still assigns 12-cylinder behavior to rocket-class cars in non-AIR layers (`index.html` ~line 4620), contradicting the rocket's thrust identity.
2. The ground-ribbon-over-bogies trick is a wheel-law workaround that must be re-verified at every sprite change — it is currently correct but fragile.

### Planned treatment
- **Trigger:** unchanged thresholds — ribbon >100 MPH, nose cone ≥250 MPH, chute sequence on shutdown, comic burst ≥380 MPH / trap flag.
- **Visuals:** unchanged geometry; plume cones stay exhaust-anchored at `[0.01, 0.52]` / `[0.01, 0.55]`.
- **Sound:** rocket family voice becomes the single authoritative path (Section 14); the legacy cylinder archetype stops claiming rocket cars.
- **Timing:** vapor only in staging (parked law: vapor is a staging behavior of the machine, not an exhaust-flame overlay — keep it venting-style, never flame-style).

### Law interactions
Wheel law: the ribbon burying the bogies is the mechanism that keeps six-wheel geometry legal in motion — any change to ribbon onset speed re-opens the wheel-law question. Signature style: shock diamonds are exhaust physics, allowed; keep them out of the body silhouette.

### Verification
Run both needles: vapor at stage, ribbon by 100 MPH with no visible bogie wheels, cone by 250 MPH, chute on shutdown, burst at the 380 MPH trap. Rival side identical. Sound: thrust/rocket voice only, no cylinder-stack layer.

**Owner decisions:** none — behavior matches intent; the sound fix is already decided in principle (Section 14).

---

## 4. Hover / fan class — `floatfang`, `driftfang`

### Intent
True hover machines: no wheels, no wheelspin, ever. The class fantasy is lift, not grip.

### Current state (verified from code)
- Class `hover`, flag `hover`. Drivetrain `"none"`, empty wheel arrays in `wheels.js`.
- Launch zone ×1.6 (widest in the game). In-zone launch: factor 1.0 for 900 ms, smoke 0.05 — explicitly "no wheelspin, ever." Out-of-zone: 0.92 drift launch.
- Class meter: "HOVER LIFT." Burn label: "LIFT CHARGE."
- Sound: `fan` family in the v9843 tree; `ENG_AIR` continuous loop (no firing stack) in-race.

### Gaps
1. The cars sit on the same contact-shadow treatment as wheeled cars; there is no vertical separation cue, so at a glance they read as low cars rather than hovering machines. (This is the seed of the FLIGHT exploration, Section 17.)
2. In shipped v9842 they share the generic Monster voice; the fan voice exists only in the unshipped v9843 tree.

### Planned treatment
- **Trigger/visuals/sound/timing:** as currently coded — launch factors, 900 ms in-zone window, meter and burn labels unchanged. Fan voice + `ENG_AIR` ship with the sound pass (Section 14).
- No lift/levitation visual is added by this section; any vertical-separation treatment is gated on the FLIGHT decision (Section 17).

### Law interactions
Wheel law: trivially compliant (no wheels exist). Contact shadow is engine-drawn per signature style — a hover car still needs a shadow to sit in the scene; do not remove it without the flight decision.

### Verification
In-zone launch: no wheelspin smoke (0.05 cap), factor-1.0 pull for ~900 ms. Out-of-zone: visible drift launch at 0.92. Meter reads "HOVER LIFT" throughout. Fan voice, no firing-stack sound.

**Owner decisions:** none for the class as-is. Levitation visuals belong to Section 17 / decision D7.

---

## 5. Chariot sway class — `dunereins`, `saltreins`

### Intent
Cable-sway machines: the launch is a negotiation with a swinging rig, not a clean needle hold.

### Current state (verified from code)
- Class `chariot`, flags `stream + sway`. Two-gear profile.
- Sway launch: a random ±14 needle offset rolled per launch. Caught sway: launch factor 1.05 for 1,000 ms. Arguing sway: 0.68 for 1,300 ms.
- Class meter: "CABLE SWAY." Burn label: "ENGINE SYNC."
- The `sway` flag is shared with the rocket needles (Section 3) and the boats (Section 11 note) — same launch mechanic, three fictions.
- Sound: `rocket` family in the v9843 tree; `ENG_AIR` loop in-race.

### Gaps
1. The ±14 offset is invisible as a *cause*: a player who misses the zone sees a bad launch, not a swaying cable. The meter label exists, but there is no pre-launch visual that teaches "the needle will wander."
2. Shared-flag ambiguity: `sway` on a rocket needle and on a boat mean different fictions; copy must never describe one car's sway using another's fiction.

### Planned treatment
- **Trigger:** per-launch random offset, unchanged values (1.05/1,000 ms caught; 0.68/1,300 ms arguing).
- **Visuals:** add one teaching cue — during the tree phase, the needle visibly oscillates around the zone at the sway amplitude before the player commits, so the offset reads as sway rather than error. No new HUD element; the existing tach needle carries it.
- **Sound:** rocket-family voice + `ENG_AIR` as coded in v9843.
- **Timing:** oscillation only in tree phase; it stops being a factor the moment the launch grades.

### Law interactions
Nothing blocks the race: the cue lives on the existing needle. No wheel/sprite involvement.

### Verification
Ten launches: offset distribution visibly random within ±14; caught launches pull at 1.05 for ~1 s; arguing launches bog at 0.68 for ~1.3 s; needle oscillation visible during tree phase only.

**Owner decisions:** none — the teaching cue is a build detail inside existing intent.

---

## 6. Rig momentum class — `stackrig`, `chromerig`, `crushking`, `mudking`

### Intent
Heavy iron wins by momentum, not launch snap: slow to load, hard to stop.

### Current state (verified from code)
- `stackrig`, `chromerig`: class `rig`, flag `rig`. `crushking`, `mudking`: class `truck`, flag `rig`.
- Rig launch branch: factor 0.9 for 1,200 ms ("momentum loading"). Player and rival top-end factor ×1.25 for `rig`-flag cars.
- Class meter: "RIG MOMENTUM." Six-gear (rig) / five-gear (truck) profiles.
- Three-wheel geometry entries exist for both rigs in `wheels.js` (stack geometry).
- Sound: `rig` family in the v9843 tree; `ENG_DEEP` layer still claims rig/truck in some non-AIR layers (Section 14 inconsistency).

### Gaps
1. Sound authority conflict (with Section 14): deep-cylinder layer vs. the rig family voice.
2. Exhaust anchors are stack-true (`stackrig [0.51, 0.02]`, `chromerig [0.52, 0.02]` — vertical stacks), which is correct, but any generic-anchor cleanup pass (Section 13) must not "fix" these to rear-bumper positions.

### Planned treatment
- **Trigger/visuals/timing:** unchanged — 0.9/1,200 ms load, ×1.25 top end.
- **Sound:** `rig` family is authoritative; `ENG_DEEP` stops double-claiming rig/truck (Section 14).
- **Anchors:** stack anchors are explicitly whitelisted in Section 13's cleanup.

### Law interactions
Wheel law: three-wheel stack geometry is sprite data; motion still hides wheels. Signature style: vertical stack exhaust is hardware-true, allowed.

### Verification
Launch visibly loads (0.9 factor) then the top-end factor asserts past mid-track; meter reads "RIG MOMENTUM"; stack-anchored exhaust FX rise from the stacks, not the rear bumper; single rig voice, no deep-layer doubling.

**Owner decisions:** none.

---

## 7. Bike specials — 10 bike-flag cars

### Cars
`bandit1216`, `salvanoscbx`, `hassserafini`, `twinfang` (bike); `lightningbolt`, `ackattack` (bike + stream, streamliners); `podroller` (bike + pod); `crimsoncapsule` (bike + awd); `lumentrail` (bike + trail); `sonicpursuit` (bike + hyper).

### Intent
Bikes are the high-skill launch class: the wheelie is the reward and the failure mode.

### Current state (verified from code)
- Launch: perfect center within ±2.5 → factor 1.20 + wheelie; in-zone 1.06; bogged 0.72; over → 0.60 with "WHEELIE FAIL — looped it."
- `launchZone()` modifiers: bike ×0.55 (tightest standard zone); AWD bike ×1.05 (`crimsoncapsule`); pod bike ×0.75 (`podroller`).
- Top-end factor ×1.12 for `bike` flag, player and rival.
- `sonicpursuit`: nitrous `boostF 1.55`, labeled "HYPERTHRUST."
- Class meter: "WHEELIE ANGLE." Sound: `bike` family in the v9843 tree.

### Gaps
1. **`lumentrail`'s glowing trail is fiction-only.** The `trail` flag promises a glowing ribbon; no dedicated trail renderer was found in the race code. Either the trail gets built or the fiction gets trimmed — shipping a promise the game doesn't keep violates the honesty law.
2. **Streamliner voice residual:** `lightningbolt` and `ackattack` fall through to the shared bike treatment; their streamliner fiction (enclosed, land-speed) wants a distinct treatment. The exact fix is already specified in the blocked v9843 patch list (Section 14).
3. Audit note: five concept-illegible joke cars exist in the roster (`stoolracer`, `mowmonster`, `snowkart`, `hydrofang`, `wavefang`) — bike-class art itself passed; this gap belongs to Sections 9/11.

### Planned treatment
- **Core bike behavior:** unchanged values and labels.
- **`lumentrail` trail (if built):** trigger — trail renders only while launched and moving; visuals — a fading ribbon from the rear anchor `[0.564, 0.888]`, cyan-white, max life ~0.6 s, drawn behind the sprite, capped like other particle systems (42/90), off under reduced motion; sound — none (visual only); timing — no physics effect, ever.
- **Streamliners:** voice treatment per the already-specified v9843 residual patch; no visual change.

### Law interactions
Wheel law: the wheelie is a pitch treatment of the whole sprite (physics pitch spring), not visible spinning wheels — compliant, and it must stay that way. Signature style: a `lumentrail` ribbon is a road/exhaust-adjacent effect — allowed only in the signature cyan family, never a new per-car color.

### Verification
Bike launches at all four grades produce the four documented outcomes, including the looped-it message; `sonicpursuit` nitrous reads "HYPERTHRUST" at 1.55; `lumentrail` (if built) shows the ribbon only in motion, gone at 0 MPH; streamliners sound distinct from open bikes.

### Owner decision
- **D4 (part 1) — `lumentrail`:** build the trail, or trim the fiction/copy to match the game? (See also D4 in Section 12.)

---

## 8. Legend boost-jump — `nightscanner`, `dawnscanner`

### Intent
The two legend-class cars jump on a clean nitrous hit — "TURBO BOOST JUMP!" — the roster's most theatrical boost.

### Current state (verified from code)
- Class `legend`, flag `jump`. Seven-gear profile.
- Clean nitrous: `boostF 1.45`, labeled "TURBO BOOST JUMP!" A code comment (~v208) indicates the canvas pitch carries the jump treatment.

### Gaps
1. **Unverified read:** pitch alone may read as a stronger boost, not a jump. No lift/shadow-separation treatment like the Roadster roll's exists here. Nobody has yet certified on the live surface that a player sees a *jump*.

### Planned treatment
- **Trigger:** unchanged — clean nitrous window fire only; mistimed fire = standard rough burn, no jump.
- **Visuals (tightening, inside existing intent):** add the Roadster roll's shadow language without the flip — on jump start, the car pitches nose-up on the existing pitch spring, gains a small lift offset, and the contact shadow shrinks/fades proportionally, returning to full contact at boost end. Peak lift modest (≤ ~0.35 × car height) so both lanes and the finish stay readable.
- **Sound:** existing nitrous cue + family voice; no new cue.
- **Timing:** lift follows the boost window (0.9 s − nitrous-timing factor, as coded for boost duration); zero physics effect beyond the existing `boostF 1.45`.

### Law interactions
Wheel law: lift must not expose parked-state wheels; shadow behavior mirrors the proven roll implementation. One-screen law: capped lift keeps the car inside its lane band.

### Verification
Clean fire: car visibly leaves the ground plane (shadow separates and shrinks) and lands by boost end; mistimed fire: no lift. A first-time viewer, asked "what happened?", answers "it jumped" — that read is the acceptance test.

**Owner decisions:** none — this is completing recorded intent ("JUMP"), not new scope.

---

## 9. Kart / absurd classes — 7 kart-flag cars

### Cars
`superkart`, `blendzall`, `jetkart`, `voltkart` (class `kart`); `snowkart`, `mowmonster`, `stoolracer` (class `absurd`, kart flag).

### Intent
Small machines, tight grip, comedy scale — the absurd trio are joke cars whose joke must be legible at sprite size.

### Current state (verified from code)
- Kart launch-zone modifier ×0.7. Six-gear (kart) profile. Class meter: "KART GRIP."
- `mowmonster` and `stoolracer` carry per-wheel alpha values in `wheels.js`.
- Sound: `kart` family in the v9843 tree.

### Gaps
1. **Voice residuals (already specified, blocked with v9843):** `jetkart` should move from the kart putter to a jet treatment; `voltkart` to the orbital/EV treatment. Both are named in the unapplied patch list.
2. **Concept illegibility (audit):** `stoolracer`, `mowmonster`, and `snowkart` are three of the five cars whose concept doesn't read in any view. That is an art problem owned by the car-perfection lane, but it caps what any feature plan can do for them — a special feature on an unreadable car is wasted.

### Planned treatment
- **Behavior:** unchanged (×0.7 zone, meter, labels).
- **Sound:** apply the two residual voice assignments with the sound pass (Section 14).
- **Art dependency:** no new features for the absurd trio until their sprites read; if the perfection lane remakes them, their kart treatment carries over unchanged.

### Law interactions
Wheel law: per-wheel alpha data is sprite-side; motion law still applies. No badges: joke cars must stay original concepts (they are).

### Verification
Kart launches use the tightened zone; `jetkart` sounds like a jet, `voltkart` like an EV, neither like the putter; absurd trio unchanged mechanically.

### Owner decision
- **D4 (part 2)** covers `jetkart`/`voltkart` only as part of the blocked-ship decision; the assignments themselves are already specified. The absurd-trio art remake is a perfection-lane decision, not a special-features decision.

---

## 10. Top Fuel class — `nitromonster`, `nitroqueen`

### Intent
The loudest, rudest machines in the game: single-speed, all violence, and the camera itself flinches.

### Current state (verified from code)
- Class `topfuel`, single-speed profile. Three-wheel geometry entries in `wheels.js`.
- **Camera trauma special:** while a Top Fuel car races, the first 1.2 s add shake — +3.2 if it's the player, +2.2 if it's the rival.
- Sound: `topfuel` family in the v9843 tree.
- Data-truth flag (from the audit, owned by the physics-tuning ruling): `nitroqueen`'s card promises 5.85 s @ 304 MPH; the solver currently races it at 7.41 s @ 180 MPH. The owner's Dec 18 ruling — tune physics to the cards — covers this; it is not re-decided here.

### Gaps
1. In shipped v9842, both cars share the generic Monster voice — the class fantasy is silent until the v9843 sound pass ships.
2. Trauma is time-boxed to the launch window only; there is no corresponding shutdown cue (chutes exist on the needles, Section 3, but not here). Noted as an observation, not a gap requiring action — Top Fuel shutdown drama is not recorded intent.

### Planned treatment
- **Trigger/visuals/sound/timing:** unchanged — single-speed, trauma window 1.2 s at the coded amplitudes, `topfuel` voice with the sound pass.
- No chute treatment is planned (not recorded intent; adding one is owner's new scope, not this plan's).

### Law interactions
Reduced-motion: camera trauma must remain suppressed under the reduced-motion flag, as with all shake systems. One-screen: shake amplitude is canvas-internal and already proven.

### Verification
Top Fuel launch visibly shakes the scene for ~1.2 s (player car stronger than rival), then settles; single gear, no shift prompts; `topfuel` voice distinct from every other class; reduced-motion mode: no shake.

**Owner decisions:** none.

---

## 11. Formula class — `apexformula`, `indyapex` — and the boat flag note

### Intent
Open-wheel precision: the widest gear spread in the game (eight gears), RWD, no drama.

### Current state (verified from code)
- Class `formula`, eight-gear profile — the only eight-gear cars.
- **Data bug:** both cars carry the `awd` flag in `wheels.js` data although formula cars are RWD. The fix (`"awd"` → `"rwd"` for both, plus a `wheels.js?v=` bump) is already specified in the blocked v9843 patch list.
- Sound: `formula` family in the v9843 tree.

### Gaps
1. The AWD flag feeds `machineProfile()` (grip/wheelie derivation) and `launchZone()` (non-bike AWD ×1.3) — so the bug is not cosmetic: formula launches currently get an AWD zone bonus they should not have.

### Planned treatment
- Apply the specified data fix with the sound-pass ship; no other behavior change. Launch-zone and profile derivations then follow RWD automatically.

### Law interactions
Data truth: the flag must match the machine. No art impact.

### Verification
After the fix: formula launch zone loses the AWD multiplier; eight gears still offered; no other class's zone changes.

**Owner decisions:** none — fix already specified.

### Boat flag note (asphalt present)
`hydrofang` and `wavefang` (class `boat`, `stream + sway`, meter "PLANING TRIM," burn "PROP SPOOL," jet-family voice in v9843) currently race on asphalt like everything else. Their full treatment is the WATER exploration (Section 18) — including the audit finding that their art currently reads as purple/green hover ships rather than hydroplanes. No asphalt-side changes are planned for them here.

---

## 12. Trains — `maglevneedle`, `railneedle` — and AWD-only Monsters

### Trains: current state (verified from code)
- Class `train`, flags `stream + rig` (both cars). Two-gear profile. Meter: "TRACTION." Burn: "TRACTION CHARGE."
- `railneedle` has six-wheel geometry; `maglevneedle` has drivetrain `"none"` (no wheels — correct for maglev).
- Sound: `maglev` family in the v9843 tree.

### Trains: gaps
1. **Voice residual:** `railneedle` — a rail machine with wheels and rig flags — should take the rig/diesel treatment rather than the pure maglev voice. Already specified in the blocked patch list.

### Trains: planned treatment / verification
Apply the specified voice reassignment with the sound pass; behavior otherwise unchanged. Verify: `maglevneedle` silent-glide voice, no wheels ever; `railneedle` diesel-rig voice, traction meter, six-wheel sprite data with motion law intact. **Owner decisions:** none.

### AWD-only Monsters: current state
- `zr1xv4e`, `jeskov4e`, `hazardcrx`, `crxdrag` carry the `awd` flag as their only broad special flag (HAZARD's real special is Section 1). AWD feeds `machineProfile()` and the ×1.3 non-bike launch-zone modifier.
- `zr1xv4e` is the **Monster King** car (boss behavior: endurance-map multiplier, perfect-driver settings in mode code). `jeskov4e` has the **Golden Drop / Golden Monster** claim path and golden garage state. Both have detail art in the garage (`index.html` ~line 2288).
- `crxdrag`'s fiction promises **twin rear jet engines** — no dedicated jet code special exists; `familyOf` falls through to `"monster"` for it.

### AWD-only Monsters: gaps
1. **`crxdrag` jets are fiction-only** — the same honesty problem as `lumentrail`'s trail (Section 7). It is also one of only three cars in the **Spec Showdown** pool (`hazardcrx`, `phantom`, `crxdrag`), so its fiction is player-facing in a named mode.
2. `crxdrag` **card art** carries a legible Honda badge and CRX lettering (`art/monster-crx.jpg`) — a rights exposure already queued for repaint in the perfection lane. Its sprites are clean. (Do not confuse with HAZARD's kept concept livery, Section 1.)

### AWD-only Monsters: planned treatment
- Monster King and Golden Monster mode behaviors: unchanged; they are mode specials, inventoried here so the record is complete, not race-mechanics specials.
- **`crxdrag` jets (if built):** trigger — jet flame/plume only under nitrous or at top-end `stream`-style thresholds; visuals — twin short plumes from the rear anchor `[0.02, 0.72]`, orange-white (combustion, not Roadster-blue), capped particles, behind-sprite only; sound — jet layer added to its family voice on the same events; timing — no physics change. If not built: trim the fiction line to what the car does.

### Owner decision
- **D4 (consolidated) — fiction-vs-build calls:** `lumentrail` trail (Section 7) and `crxdrag` jets: build each, or trim its fiction? This plan's recommendation: build both — both are small, anchored, behind-sprite treatments — but the call is the owner's because each is new build scope, however small.

---

## 13. Per-car data specials + exhaust anchors

### Skyline 2027 — `skyline2027`
- **Intent/current:** the roster's only real six-speed manual (`gearsFor` special case: six gears). "6MT BONUS" (`index.html` ~line 4355): +2 coins per PERFECT shift in counted races. Also headlines a dedicated Heritage Duel presentation against the R34.
- **Gaps:** none found. The bonus is quiet — it pays without teaching. A one-line result-screen note ("6MT BONUS +N") would surface it; build detail, not a decision.
- **Verification:** counted race in the Skyline: six gears offered; each PERFECT shift pays +2; result screen total matches.

### Nissan GT-R R35 — `r35`
- **Intent/current:** `isAlpha`/`modStage` produce "ALPHA BUILD" naming; stage-3 0–60 floor is 2.3 s via `effZero`/`isAlpha`/`stageName` (~lines 2037–2040).
- **Gaps:** none found in the special itself. (The R35's card/cut paint split is a perfection-lane item.)
- **Verification:** stage-3 R35 shows ALPHA BUILD naming and never posts a 0–60 slower than the 2.3 floor.

### Elite / Apex system (all cars)
- **Intent/current:** three wins produce Elite/Apex state — quicker 0–60 and +5% value (`isElite`/`isApex`). Not a single-car feature, but it modifies every special car's behavior and value, so it is inventoried here.
- **Gaps:** interaction risk only: Elite/Apex gains must never rewrite a special car's *card* (data truth) — they modify the owned instance, not the model's promise. Current code respects this; keep it as a regression check whenever physics tuning (the Monster pace fix) lands.
- **Verification:** win three in any special car: instance improves, card numbers unchanged.

### Exhaust anchors — all 96 cars
- **Intent/current:** every car has a per-car exhaust tip in `wheels.js EXH` and `index.html EXH_TIP` (kept in sync), mapped through the sprite-box normalization so FX sit on the real tip. Most Monsters have true per-car anchors (Sections 1, 3, 6, 7).
- **Gap:** 46 of 50 real cars share the generic anchor `[0.005, 0.84]`, and it is **wrong on ~6**: `raptor`, `wagoneer`, `f40`, `p959`, `m720`, `fordgt`. Corrected values are already specified for four of them in the blocked patch list — `raptor [0.055, 0.80]`, `wagoneer [0.045, 0.80]`, `f40 [0.005, 0.70]`, `p959 [0.005, 0.72]`, applied to **both** `EXH` and `EXH_TIP` together. For `m720`/`fordgt` the tip is not visible in side profile: the default stays, and that fact should be documented in code comments rather than "fixed" to a wrong spot.
- **Law interactions:** stack anchors on the rigs (Section 6) are whitelisted exceptions to any rear-bumper assumption. Anchors are hardware truth — signature style's "effects at the exhaust" rule depends on them.
- **Verification:** for each corrected car, staging rev + launch: flame/smoke originate at the visible tip, not the bumper corner. Sync check: `EXH` and `EXH_TIP` values identical per car.

**Owner decisions (Section 13):** none — all fixes already specified.

---

## 14. Sound specials — roster-wide

### Intent
Signature style §2.6: every machine has a voice a player can recognize blind. Sound is a per-car special feature, and in shipped v9842 it is the roster's weakest dimension (audit: 51 PASS / 45 WEAK / 0 FAIL).

### Current state — shipped v9842
- Real cars map correctly by engine family.
- The Orbital Roadster has its authored EV-thruster voice (below).
- **Most Monsters share one generic Monster stack** (audit measured the shared voice at ~49 Hz for the 45 non-Roadster Monsters).

### Current state — v9843 working tree (unshipped)
- `familyOf` maps Monsters by physics class: hover → `fan`, boat → `jet`, rocket/chariot → `rocket`, train → `maglev`, topfuel → `topfuel`, bike → `bike`, kart/absurd → `kart`, rig/truck → `rig`, formula → `formula`, otherwise → `monster`. Any `thruster` car returns `"orbital"` first.
- New `ENG_AIR` in-race loop for hover/boat/rocket/chariot/train (no firing stack). W12 family added (Bentley). Rotary fix (Cosmo). 21 families total, verified at oscillator level in-page.
- **Authored Roadster voice** (`VOICES.roadster2`): `whineBase 110`, `subBase 55`, `detune 1.006`, `whineTop 3350`, `thrusterLP [500, 2600, 900]`, `thrusterDur 1.4`, `thrusterHz 48`. `ENG_EV` loop (`index.html` ~line 2450) carries the whine in-race. A generic orbital fallback exists for any other thruster car; none currently exists.

### Gaps
1. **Four voice residuals, already specified, blocked with the v9843 ship:** `jetkart` → `"jet"`; `voltkart` → `"orbital"`; `railneedle` → `"rig"`; streamliners `lightningbolt`/`ackattack` → `"bike"` (deliberate streamliner treatment rather than shared fallback).
2. **Layering inconsistency:** `ENG_CYL` (legacy archetype) still assigns 12-cylinder behavior to rocket/chariot/hover in non-AIR layers (~line 4620), and `ENG_DEEP` still claims boat/rig/truck/train in some layers. The continuous loop and the cue layers can therefore contradict each other for the same car.
3. Everything in the v9843 tree is **unshipped** — live players still hear the v9842 state.

### Planned treatment
- **One authoritative voice path per class:** the `familyOf` family + its designated loop (`ENG_EV` / `ENG_AIR` / standard) is the voice; legacy archetype layers (`ENG_CYL`, `ENG_DEEP`) stop claiming classes that have a family. No car may be voiced by two systems at once.
- Apply the four residuals exactly as specified. No new families.
- **Timing:** voice changes are ship-gated with v9843 (owner's go, D5) — this plan does not schedule them independently.

### Law interactions
Signature sound (§2.6) is the governing law; the Roadster EV law (authored voice, never a generic stack) is already locked and must survive any family refactor.

### Verification
Blind test per class: hover sounds like a fan, boat like a jet, train like a maglev (except `railneedle`: diesel-rig), Top Fuel like nothing else; Roadster whine matches the authored numbers; no class audibly doubles (loop + contradictory layer). Spot-check the four residual cars by name.

### Owner decision
- **D5 — v9843 ship go** (already pending separately): the sound pass, the three specified patches (voice residuals, formula AWD fix, exhaust anchors), and this section's authority cleanup all ride on that single go. It is listed here because every sound item in this plan is downstream of it.

---

## 15. Presentation specials (inventoried, not race mechanics)

For completeness — these are per-car specials in presentation/mode code, recorded so nothing per-car escapes the inventory:

- **Showroom gold stage** for `roadster2` (Section 2) — actual-car presentation, compliant with the no-cards ruling.
- **Attract flight beat** for the Roadster and the **space flyby beat** for the red car (Section 2).
- **Spec Showdown pool:** `hazardcrx`, `phantom`, `crxdrag` only.
- **Monster King:** `zr1xv4e` (Section 12). **Golden Monster:** `jeskov4e` (Section 12).
- **Detail-art garage cars:** `zr1xv4e`, `jeskov4e` (~line 2288).
- **Heritage Duel:** `skyline2027` vs. R34 (Section 13).
- **`NOSE_RIGHT` mirror control** in `index.html` includes all Monsters plus `roadster2` — a rendering special that any new FX must respect (anchors follow nose direction).

No gaps or decisions attach to this section beyond those already recorded in the sections above.

---

## 16. Physics-class system (the substrate — reference)

Every special above rides on `physics.js`. Recorded here so planned treatments cite the real substrate:

- Class profiles exist for: `car`, `bike`, `kart`, `topfuel`, `rocket`, `chariot`, `hover`, `rig`, `legend`, `truck`, `formula`, `boat`, `train`, `absurd`. Fields: `vk`, `kd`, `trac`, `wt`, `launchTau`, `launchSoft`, `pb`, `nosRamp`, `gears`.
- Gear counts: topfuel/rocket 1; chariot/hover/boat/train 2; truck 5; kart/bike/rig 6; car/legend 7; formula 8.
- `machineProfile()` derives grip, wheelie, shift, and nitrous behavior from hp, weight, AWD, bike flag, and engine-string keywords (turbo, rotary, blown/supercharged, EV).
- `DIMS` holds real length/height for all 96 IDs; `scaleOf()` is linear to 6.2 m, then a soft exponent.
- Launch/nitrous specifics per class are documented in Sections 3–12 (launch factors, zone modifiers, top-end factors — `stream` ×3.0, `rig` ×1.25, `bike` ×1.12 — burn labels, meter labels, per-class nitrous windows).

**Standing interaction:** the owner's Dec 18 ruling (tune Monster physics to their cards) will touch this substrate. Any special-feature build that lands after that tuning must re-run its section's verification — factors quoted in this plan are pre-tuning values.

---

## 17. EXPLORATION — Flight (owner musing, NOT decided)

> Owner, Dec 18, 2026 13:18 MST: "I am even thinking of flight a bit…" This section is analysis only. Nothing here is decided, scheduled, or scoped as a commitment.

### What already exists
- **Orbital Roadster:** blue cold-gas jets; the in-race barrel roll on clean thruster fire (lift arc + shadow separation, Section 2); authored EV/thruster voice; an attract flight beat (jets, lift arc, shadow separation); the red car's space flyby in attract.
- **Hover/fan cars** (`floatfang`, `driftfang`): hover launch with no wheelspin, fan voice, `ENG_AIR` loop (Section 4).
- **Rocket cars** (`sonicneedle`, `machneedle`): shock-diamond plumes, ground ribbon, nose shock cone, parachute sequence (Section 3) — thrust spectacle, but ground-bound.
- Chariots, boats, and trains use thrust/air sound treatments but do not fly.

### Smallest extensions worth considering (in rising risk order)
1. **Attract-only flight spectacle.** Extend the existing attract beats. Proves art, shadow, sound, and timing with zero race-balance exposure. Lowest risk; also the least player value (attract is ambient).
2. **Hover-car lift moments, in-lane.** During a hover car's existing in-zone launch window (900 ms), add a small vertical separation: car rises slightly, contact shadow shrinks/fades (the Roadster roll's proven `rollK` shadow language), fan pitch rises with lift, car settles back into the same lane well before the finish. Cosmetic only; no physics change.
3. **Roadster flight finish.** After the stripe (or on the owner-approved roll trigger, if D2 adopts Branch A), a brief lift-and-roll while the result is already determined by the ground race. No new control; the race is over before the flight begins.

### What it reuses
The roll's lift/shadow implementation; `ENG_AIR` and the fan/orbital voices; the attract flight beat's art direction; the existing four controls (flight is automatic or chord-triggered — never a fifth control).

### What it could break — honest risks
- **Both lanes visible / one screen:** a flying car that leaves its lane band, occludes the rival, the tree, the plates, or the finish breaks the format law. Lift must stay small and in-lane.
- **Wheel law:** lift cannot become an excuse to show parked wheels or resurrect motion wheels.
- **Data truth:** flight must not silently change ET/trap outcomes. If flight ever affects a result, that is a balance change requiring its own explicit owner approval — it is not a cosmetic.
- **Signature style:** one sky; no painted-on effects; no per-car lighting exception.
- **Highest-risk version:** a separate flight mode — new progression, balance, and identity questions. This plan does not recommend it as a first step under any reading of the musing.

### Decisions the owner would need to make (D7)
1. Is flight **cosmetic only**, or may it ever affect a race outcome?
2. Which cars qualify: Roadster only, hover cars only, or Roadster + hover?
3. Where does it live: in-race, finish-only, or attract-only?
4. If the Roadster flight finish is adopted, does it **replace** the current clean-nitrous roll, or follow the D2 Branch A trigger (final gear + chord + win)? (D7.4 cannot be answered before D2.)

---

## 18. EXPLORATION — Water track + 8 unique water vehicles (owner musing, scoped Dec 18, 2026 13:28 MST)

> Owner: "Yeah just a water track for a few items maybe 8 unique vehicles?" This section scopes exactly that shape. Still a musing under consideration — NOT decided, not scheduled.

### The shape (fixed by the owner's scope update)
- **ONE water track:** a venue variant of the same drag format — same one screen, two lanes, four controls, BACK always, both lanes visible. Not a separate mode, not a new game.
- **A roster of exactly 8 unique water vehicles**, each genuinely distinct in motion, sound, and character. No near-duplicates.

### Current state
- `hydrofang` and `wavefang` are class `boat` (`stream + sway`), with "PLANING TRIM" meter, "PROP SPOOL" burn label, a jet-family voice in the v9843 tree, and a long-ramp/high-top-end physics profile — but they race on **asphalt**.
- **Art risk, stated plainly:** the audit found both boats' art reads as purple/green **hover ships**, not hydroplanes, in every view. A water surface under hover-ship art would make the mismatch worse, not better. Their art question (Section 11 note) is a prerequisite, not a detail.

### The 8-vehicle roster

**Existing (2):**

1. **Hydro Fang — unlimited hydroplane.** The anchor boat. *Motion:* classic three-point planing — bow-down at launch, bow rises as it planes, settles flat at speed; the existing `stream + sway` profile maps directly (sway = hull chine-walk). *Voice:* jet/turbine family (already in v9843) + prop-spool burn language already coded. *Why it earns the slot:* it's the car's existing fiction ("Fastest Boat") finally made true.
2. **Wavefang — wave-piercing offshore catamaran.** Currently a near-duplicate of Hydro Fang (same class, same flags, same fiction family). *Planned differentiation:* re-fiction and re-motion it as the heavy offshore cat — twin hulls, porpoising rhythm through chop instead of a flat plane, later and harder top-end. *Voice:* twin offshore V8 roar under the turbine layer — deeper, lumpier than Hydro Fang's clean jet whine. *Why it earns the slot:* it converts an existing duplicate into the roster's heavy-water bruiser. (Requires the art remake both boats already need; see owner decision D8.4.)

**Proposed (6) — each a different way of moving on water:**

3. **Jet ski (stand-up personal watercraft).** *Motion:* the lightest vehicle in the game — rider weight-shift visible in the sprite's lean, quick chop hops, tightest spray, fastest launch snap and the lowest top end of the eight. *Voice:* high-revving two-stroke-style buzz, an octave above everything else on the water. *Why:* it's the bike class's water cousin — small, twitchy, skill-launch character nothing else in the eight has.
4. **Airboat (fanboat).** *Motion:* driven by air, not water — big rear cage fan, the hull *slides* rather than grips: slowest plane-up, visible lateral drift in-lane, keeps sliding in the shutdown area longer than anything else. *Voice:* aircraft-prop fan roar + the `ENG_AIR` treatment — the only vehicle whose thrust sound is pure air. *Why:* it reuses the hover/fan sound family in a completely different fiction, and its slide is a motion model no other slot has. (Deliberately the only fan-driven slot — "airboat" and "fanboat" are the same machine and must not take two slots.)
5. **Hydrofoil runner.** *Motion:* two-phase — hull in the water at launch (draggy, spray-heavy), then rises onto foils at speed: wake nearly vanishes, hull lifts clear, motion goes eerily smooth. The water venue's version of the hover car's lift moment. *Voice:* turbine whine that cleans up as it foils (spray noise falls away with the wake). *Why:* the only vehicle whose *relationship to the surface changes* mid-race — a visible transformation run.
6. **Sub-surface runner.** *Motion:* semi-submerged torpedo hull — only a periscope fin and a spray plume above the waterline; minimal wake, lowest silhouette in the game, eerily constant speed curve (no porpoise, no bounce). *Voice:* muted electric turbine, felt more than heard, with the water layer louder than the engine — the inverse mix of every other slot. *Why:* the stealth slot; wins on weirdness and silhouette alone, and it's the strongest stranger-test vehicle in the eight.
7. **Jet sprint boat.** *Motion:* enclosed jet-pump boat — instant squat at launch, a single huge roostertail, zero plane-up delay, done. The drag racer of the water world. *Voice:* supercharged V8 + jet-pump scream. *Why:* it's the purest translation of the existing drag format to water — the slot that proves the venue *is* Spool Club, not a boat game bolted on.
8. **Paddlewheel river racer.** *Motion:* stern paddlewheel churn — massive foam, slow rhythmic surge (each wheel revolution is a visible pulse in its acceleration), the slowest launch and a stately, unstoppable top end. *Voice:* chuffing steam-era pulse under a modern engine note; the wheel sets an audible rhythm no other vehicle has. *Why:* the character slot — the water venue's equivalent of the absurd-class joke cars, except its joke is being a 19th-century machine that refuses to lose gracefully. It is also the most visually distinct silhouette in the eight.

*Considered and rejected as near-duplicates:* a second hydroplane (duplicates slot 1), a separate "fanboat" (same machine as slot 4), a generic speedboat (a worse version of slots 2/7), a sailboat (no engine voice, breaks the sound law of the roster).

### The track itself — build scope
- **Surface art:** water plane replacing asphalt inside the venue variant only; lane definition by buoy lines / lane ropes that preserve the two-lane read at speed; start at a dock/tree position, finish gate, shutdown stretch of calming water. Reflections and spray stay subordinate to the cars (signature style: effects at the surface, not painted on hulls).
- **Motion model:** wake (V-wake behind each hull, width/life scaled by speed), roostertail for jet-driven slots, bow spray scaled by speed and planing state, hull pitch (bow-down → rise → settle, per-slot curves from the roster above), chop bounce (small, seeded identically for both lanes so it can never decide a race cosmetically).
- **Sound:** each slot's engine voice (above) + a **separate water layer** (hiss/spray) whose gain follows speed and planing state, mixable independently of the engine loop — the sub-surface runner's inverted mix depends on this separation.
- **Eligibility:** only the 8 water vehicles race the water venue. Asphalt cars never enter it; water vehicles' asphalt behavior is untouched.
- **Format:** identical race loop — tree, launch, shifts (per-slot gear counts follow their physics profiles), nitrous where the slot's fiction allows, photo finish, results. Player-2: venue state must be host-authoritative like the rest of the race state.

### What it reuses
Boat physics profile and sway launch (slots 1–2 directly; the profile pattern for all eight), planing meter/burn language, jet sound family + `ENG_AIR`, the two-lane race loop, result/photo-finish flow, the roll's shadow/lift language (inverted: hull pitch and foil lift), the four controls unchanged.

### What it could break — honest risks
- **Grounding law:** wheeled cars ground via engine-drawn contact shadow; hulls ground via waterline + reflection. Getting this wrong makes boats float above or sink into the surface — the water equivalent of the wheel-law defect class.
- **Finish readability:** spray and wake must never obscure the stripe, the plates, or the photo finish.
- **Shared track logic:** if venue state leaks into the asphalt strip's conditions, the main game regresses — the venue must be a clean variant, not a flag smeared across the shared track code.
- **P2 sync:** venue/wake state that isn't host-authoritative will desync.
- **Art prerequisite:** slots 1–2 need to read as boats before the venue proves anything (see D8.4). Slots 3–8 are six new sprites in signature style — the largest single cost in this section.
- **Identity:** scoped as a venue variant, it stays Spool Club. Allowed to grow into a separate mode, it becomes a second game competing with the Christmas finish charter.

### Smallest version that proves it
One venue skin of the existing strip; **boat-vs-boat exhibition only** (Hydro Fang vs. Wavefang, post-art-fix); cosmetic wake/spray/hull-pitch only; **no balance change, no new vehicles, no records split.** If that race reads as "drag racing, on water" to a first-time viewer, the venue is proven and the six new vehicles become an art+data exercise. If it reads as "cars on blue asphalt," the idea dies at proof cost.

### Decisions the owner would need to make (D8)
1. Venue variant of the same strip (this plan's scoped shape) — confirm, since the alternative (separate mode) is a different project.
2. Eligibility: the 8 water vehicles only — confirm, or name who else belongs and why.
3. Cosmetic surface/motion only, or different water physics **and** separate water records?
4. Does water wait until Hydro Fang / Wavefang art is remade to read as hydroplanes? (This plan's read: yes — the venue proof is meaningless under hover-ship art.)
5. Approve the roster differentiation: Wavefang re-fictioned as the offshore cat, and the six proposed slots (jet ski, airboat, hydrofoil, sub-surface, jet sprint, paddlewheel) as the path to 8.

---

## 19. Build order — ranked by player visibility × risk

Visibility = how much a player notices it in normal play. Risk = chance of breaking a standing law or a working system. Higher visibility and lower risk build first. **This order is a recommendation inside the plan; executing any row still requires the normal ship approvals, and row 1 rides on D5.**

| Order | Work | Visibility | Risk | Why here |
|-------|------|-----------|------|----------|
| 1 | Sound authority pass: ship v9843 families + 4 residuals + legacy-layer cleanup (Sec. 14) | High — every race, every Monster | Low — specified, oscillator-verified | Biggest player-facing gap in the shipped game; work is done and waiting |
| 2 | Exhaust anchor corrections ×4 + sync + `m720`/`fordgt` documentation (Sec. 13) | Medium — visible on 4 named cars | Very low — data values, already specified | Rides in the same ship as row 1 at near-zero marginal risk |
| 3 | Formula AWD → RWD data fix (Sec. 11) | Low — launch feel only | Very low — specified | Same ship; closes a data-truth bug |
| 4 | Hazard consolidation to `hazardfx.js` only (Sec. 1, D1) | High — HAZARD is a headline car | Medium — two systems to merge without losing palette/timing | Kills the roster's only duplicated FX system before it drifts further |
| 5 | Roadster garage cleanup: one red card, re-keyed achievement (Sec. 2, D3) | Medium — every Roadster hunter sees it | Low — copy/key changes | Removes an active player-facing confusion |
| 6 | Roadster roll trigger reconciliation (Sec. 2, D2) | High — the game's signature egg | Medium — touches nitrous code path | Ranked below 4–5 only because it waits on the owner's D2 call |
| 7 | Legend jump lift/shadow tightening (Sec. 8) | Medium — two cars, one moment | Low — reuses proven roll shadow code | Completes recorded intent; cheap |
| 8 | Chariot needle teaching cue (Sec. 5) | Medium — every sway launch | Low — tree-phase visual only | Turns an invisible mechanic into a readable one |
| 9 | Fiction builds: `lumentrail` trail, `crxdrag` jets (Secs. 7/12, D4) | Low-Medium — two cars | Low — anchored, behind-sprite, capped | Honesty fixes; small scope; wait on D4 |
| 10 | Skyline 6MT bonus surfacing line (Sec. 13) | Low | Very low | Polish; bundle with any results-screen touch |
| — | FLIGHT proof (attract-only or hover lift) (Sec. 17, D7) | — | — | **Not ranked: undecided exploration.** If approved, enters below row 9 (cosmetic proofs only) |
| — | WATER proof (venue skin, 2 boats) (Sec. 18, D8) | — | — | **Not ranked: undecided exploration.** If approved, the 2-boat proof enters below row 9; the full 8-vehicle roster is a separate, larger commitment gated on the proof and the boat art remake |

**Explicitly not in this order:** the Monster physics tuning (owner-ruled Dec 18, queued separately — it changes the substrate under every row, so rows 4–9 re-verify after it lands); the `crxdrag` card-badge repaint and the 12-car paint-split recolors (perfection lane); the absurd-trio art remakes (perfection lane).

---

## 20. Decisions — owner's vs. already decided

### Genuinely the owner's (intent not recorded)
- **D1 — Hazard:** consolidate to `hazardfx.js` only, or keep both flame systems with a documented boundary? (Sec. 1)
- **D2 — Roadster roll trigger:** owner's stated final spec (final gear + SHIFT+NITROUS chord + WIN) vs. shipped behavior (any clean nitrous fire). One must be chosen; the other formally retired. (Sec. 2)
- **D3 — Roadster garage cleanup:** approve merging the duplicate red show-only cards and re-keying the white-roadster achievement. (Sec. 2)
- **D4 — Fiction-vs-build:** `lumentrail` glowing trail and `crxdrag` twin jets — build each, or trim the fiction? (Secs. 7, 12)
- **D5 — v9843 ship go:** already pending as its own ask; listed because the sound pass, voice residuals, formula fix, and anchor corrections all ride on it. (Secs. 11, 13, 14)
- **D6 — Priority confirmation:** confirm the marquee order — this plan ranks Hazard and the Orbital Roadster as the top two special features; if the owner's visibility ranking differs, the build order in Section 19 re-sorts.
- **D7 — Flight (musing):** cosmetic-only or outcome-affecting; which cars; in-race / finish-only / attract-only; replace the roll or follow the D2 trigger. (Sec. 17)
- **D8 — Water (musing, scoped):** venue variant confirmed?; 8-vehicle eligibility confirmed?; cosmetic only or water physics + records?; wait for boat art remake?; roster differentiation (Wavefang as offshore cat + the six proposed slots) approved? (Sec. 18)

### Already decided (not open — do not re-ask)
- Wheel law, parked law, signature style incl. §2.7, no badges, four controls, one screen / both lanes. (Standing laws)
- Showroom never has cards. (Dec 18, 2026)
- Cars stay 2D; the in-game 3D car lane is closed. (Dec 18, 2026)
- Monster physics tune **to** the cards; cards are truth. (Dec 18, 2026)
- Red Roadster: show-only, never drivable, never a prize; white Roadster: drivable, winnable, ground lanes only. Mistimed thruster fire bites. (Recorded fiction)
- HAZARD's anchors, boost model, backfire and livery-pulse behavior as built in `hazardfx.js`. (Dec 17, 2026, owner-directed)
- The four voice residuals, the formula AWD fix, and the four exhaust-anchor corrections — values already specified; only the ship go (D5) is pending.
- Flight and water are **musings, not features** — no build is authorized by their presence in this plan.

---

*End of plan. Planning document only — no game code or art was changed, and no builds, tests, or git operations were run in its preparation.*
