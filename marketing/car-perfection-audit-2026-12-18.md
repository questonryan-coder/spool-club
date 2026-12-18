# Spool Club — Full-Roster 2D Car Perfection Audit

**Date:** Dec 18, 2026 · **Scope:** shipped game at v9842 (commit c321221b) — analyze only, no fixes.
**Roster audited:** 96 cars total — 50 real cars in 5 sets (Pioneers / Legends / Modern Muscle / Poster Cars / JDM Royalty, 10 each) + 46 Monster-class machines **including** the secret Orbital Roadster (roadster2). Note: the brief's "96 + Roadster" double-counts — cars.js, the rankings doc, and the art folders all agree on 96 total.
**Method:** scripted inventory (sprite geometry/alpha stats for all 4 views × 96 cars, voice-family extraction from sfx.js, wheel/exhaust anchor extraction from wheels.js, doc-vs-data diff against `quarter-mile-rankings-all-cars.md`) **plus eyeball passes over 12 generated contact sheets** (side/front/rear/cut/card × real/monster + monster-car cards), all saved in `marketing/car-perfection-audit/`.
**Tree caveat:** the working tree carries uncommitted, unshipped WIP on top of v9842 (a "v9843" signature-sound pass in sfx.js). Sound findings are scored against the **shipped** behavior, with the WIP state noted where it changes the answer.

---

## Scorecard (96 cars per dimension)

| # | Dimension | PASS | WEAK | FAIL | Basis |
|---|---|---|---|---|---|
| 1 | Sprite fidelity (primary side/front/rear art) | 86 | 5 | 5 | Sheets side/front/rear real+monster, alpha stats |
| 2 | Style unity | 91 | 5 | 0 | All 12 sheets |
| 3 | Wheels & stance | 94 | 2 | 0 | wheels.js DATA (all 96 cars), code path + sheet eyeball |
| 4 | Motion life | 90 | 6 | 0 | wheels.js drawCar + EXH anchors (code-verified; not re-driven per car) |
| 5 | Sound character (shipped v9842) | 51 | 45 | 0 | familyOf mapping vs every car's engine/cls |
| 6 | Data truth | 50 | 0 | 46 | Doc diff (0 mismatches) + stated-vs-solver physics diff (46 divergences) |
| 7 | Presentation | 83 | 13 | 0 | Garage/showroom/attract wiring + card sheets |

**Headline:** the real-car half of the roster is genuinely strong — one studio art language, correct paints, correct engine voices, doc-accurate numbers. The defects concentrate in four places: (1) card art that disagrees with sprite paint on ~12 real cars, (2) the rough, oversized `cut/` fallback set, (3) Monster-class figures that the physics doesn't back up, and (4) a handful of Monster machines whose art doesn't depict the machine they're named as.

---

## Dimension findings

### 1. Sprite fidelity — PASS 86 / WEAK 5 / FAIL 5
The 50 real cars are the best art in the game. Every side sprite is a clean transparent cutout (all 1400px wide, ground line 0.97–1.00, car fills ~99% of frame), silhouettes are true, and paints match the cars' real finishes: R34 in Bayside Blue, R33 in Midnight Purple, M4 in São Paulo Green, P1 in Papaya, Cosmo in dark red, Alpina wearing correct Alpina multi-spoke wheels. No legible manufacturer badges on any real-car sprite (rights rule holds). Front and rear ¾ sets match the side set car-for-car in color and treatment.
- WEAK: `gto288` (side silhouette reads closer to a 308/328 than a 288 GTO), `chromerig` (sprite reads green, not chrome), `dawnscanner` (side sprite barely differentiated from nightscanner — the green light bar only reads in rear/card views), `voltkart`, `blendzall` (vintage-roadster art for kart-class machines).
- FAIL — the art does not depict the named machine in **any** of the four views: `snowkart` (a green/white formula wedge — no snowmobile), `mowmonster` (a green teardrop streamliner with a rider — no lawnmower), `stoolracer` (a purple streamliner — no bar stool), `hydrofang` + `wavefang` ("Fastest Boat" hydroplanes drawn as purple/green hover ships). These classes exist for the gag; the gag never lands visually.
- Edge quality on primary sprites is clean throughout. Edge quality on the `cut/` fallback set is a different story — see Defect Class 3.

### 2. Style unity — PASS 91 / WEAK 5 / FAIL 0
Real cars: one studio, one light direction, one shadow language across side/front/rear/card — no car looks pasted from another source. Monsters are more varied by design (bikes carry baked-in riders on 6 of 8 bike sprites, consistently) but stay inside one rendered look. WEAK spots are all in the fallback/card layer, not the primary sprites: three bike `cut/` sprites (bandit1216, salvanoscbx, hassserafini) use a neon x-ray treatment unlike any other art in the game; the two streamliners' card art swaps their sprite colors (lightningbolt card = green, sprite = silver/blue; ackattack card = orange, sprite = black/teal).

### 3. Wheels & stance — PASS 94 / WEAK 2 / FAIL 0
wheels.js carries per-car wheel anchors + drivetrain for all 96 cars. The motion path is shared and verified in code: parked (<1.5 MPH, incl. burnout/staging) = untouched factory sprite; in motion, driven-wheel wakes/plumes/speed bands cover the wheels per drivetrain (RWD rear, AWD twin, FWD front) — the wheel law holds by construction, and 0-MPH sprites eyeballed factory-correct across both side sheets (stance and arch fit included; Raptor beadlocks and Alpina spokes are highlights).
- WEAK: `apexformula` and `indyapex` carry drivetrain `awd` in the wheel data — real formula/indy cars are RWD; their driven-wheel FX will fire on the wrong axle.
- UNVERIFIED sub-item: in-motion coverage was verified via the shared code path and prior owner sign-offs, not re-driven car-by-car in this pass.

### 4. Motion life — PASS 90 / WEAK 6 / FAIL 0
One shared chassis engine (wheels.js drawCar): launch pitch 1.5° + squat, perfect/good-shift pitch pop, finish-decel dive, tailpipe backfire burst, tapered tire wakes above 40 MPH on driven wheels only, manga speed bands at 75+. Exhaust tip anchors are **custom for all 46 Monsters** and for supra/r35 — but **46 of 50 real cars share one default anchor** [0.005, 0.84]. For most coupes/sedans that lands plausibly at the rear pipe; it floats wrong on the high-exit and tall cars — WEAK: `raptor`, `wagoneer`, `f40`, `p959`, `m720`, `fordgt`.
- By owner law, not defects: no burnout smoke on the car at standstill (feedback lives in meter/popups/sound), and no visual idle shake (parked = untouched sprite; idle character is carried by the per-family idle sound layer).

### 5. Sound character — shipped: PASS 51 / WEAK 45 / FAIL 0
Real cars are **perfect at family level**: all 50 engine strings map through familyOf to the correct synth family (rotary ×2 incl. the triple-rotor Cosmo, flat-6 ×5, flat-4 Legacy, W12 Bentley, V12 SL65/DBS, i6/flat/i4/v6/v8/v10 all correct). Within a family, cars differ only by an hp-scaled pitch — acceptable, noted.
- The Roadster's authored EV-thruster voice (v9842) is the roster's one bespoke voice and the standard the rest is judged by.
- **Shipped v9842 gives all 45 other Monsters a single shared 49 Hz "monster" stack** — a CBX inline-six bike, a maglev train, a jet hydroplane and a Top Fueler all wear the same voice. WEAK ×45 (a voice exists for every car; none is missing).
- The unshipped v9843 pass already in the tree re-voices Monsters by physics class (fan/jet/rocket/maglev/topfuel/bike/kart/rig/formula) and fixes most of this. Residual mismatches in that WIP: `jetkart` (jet machine → piston-kart putter), `voltkart` (electric → piston-kart putter), `railneedle` (diesel-electric → maglev hum); streamliner/wedge classes still fall through to the shared monster stack.

### 6. Data truth — PASS 50 / FAIL 46 (internal), doc consistency 96/96
- **The rankings doc is perfectly faithful to the game data**: 96/96 names, ETs and traps match cars.js (stated figures for Monsters, solver figures for real cars), 0 mismatches. Set membership is exactly 5×10. Story/quiz text spot-checks are honest — fantasy is labeled fantasy, and the HAZARD story even corrects itself with the real CR-X's ~150 hp.
- Real-car solver figures are plausible throughout (slight trap-speed generosity on `raptor` 112 vs ~97 real, `wagoneer` 114 vs ~96, `biturbo` 104 — game license, not errors). The JDM 112 MPH top speeds are the real 180 km/h limiter — correct.
- **FAIL — stated vs raced pace on all 46 Monsters.** Cards and the rankings doc advertise the *stated* figures; races run the physics solver, and the two diverge on every Monster, wildly on the fantasy classes: Nitro Queen **5.85s @ 304 → races 7.41s @ 180**; Nitro Monster 5.9 @ 300 → 7.41 @ 181; Sonic Needle trap **420 → 127**; Mach Needle 435 → 125; Dune Reins 240 → 133; Salt Reins 248 → 130; Hydrofang 230 → 136. Solver ranking order differs from the published order in 27 of 96 slots, and the solver makes the secret Roadster (7.41) co-fastest in the game, tied with the Top Fuel pair its card ranks #7. Either the physics inputs or the published figures need to move — right now the cards promise pace the strip doesn't deliver.

### 7. Presentation — PASS 83 / WEAK 13 / FAIL 0
Card art exists for all 96 cars (real = art/\<id\>.jpg, monsters = cars.js `art:` field / art/bikes/), the showroom turntable runs side/front/rear stops with the v9842 landscape-contain fix, garage cards render name/hp/years from the same data the doc was verified against, and no car is cropped in any sheet.
- WEAK ×12 — **card art paint ≠ sprite paint** (garage shows one car, the strip races another): clear cases `supra` (card orange / sprite red), `rx7` (yellow / red), `gto3000` (black / white), `r35` (grey / blue), `raptor` (orange / blue), `m5g90` (black / grey), `dbs` (silver / green), `p997` (black / silver), `cosmo` (dark green / maroon); borderline `s8`, `legacyb4`, `fordgt` (card adds white stripes), `skyline2027` (shade). The `cut/` fallback inherits the card colors, so the load-swap flashes the wrong color too.
- WEAK ×1 — `crxdrag`'s card art (art/monster-crx.jpg) shows a **legible Honda badge and CRX lettering** — the one clear manufacturer-badge exposure in the game, against the rights rule. (Its sprite set is badge-clean.)
- Minor: roadster2's `cut/` art (1461×365, from the 3D program) shows a driver in the canopy that the side sprite doesn't; monster rear sprites use mixed canvas widths (~1026–1280px) where the front set is uniformly 1280px — invisible in play, noted for hygiene.
- UNVERIFIED: live in-page presentation at phone size was not re-driven in this pass (the v9842 player audit covered the journey end-to-end the same day).

---

## Defect classes, ranked by (cars affected × player visibility)

1. **Card/cut paint split on real cars** — 9 clear + 3 borderline cars. Seen on every garage visit and every showroom stop; the race sprite is a different-colored car. Highest-frequency visible defect in the game.
2. **Monster stated-vs-solver pace gap** — all 46 Monsters. Card/doc figures (incl. the #1/#2 headline records) are not the pace the physics delivers; published ranking order ≠ raced order in 27 slots.
3. **The `cut/` fallback set** — 96 files, **53 MB (the largest art folder in a ~70 MB package)**, used as the load/failure fallback in race + attract: jagged cutout edges on many real cars, baked studio backdrops/floor reflections still inside ~12 cutouts (gto288, f40, r34, z32, m720, zr1, sf90, legacyb4, vector, giulia…), ground lines wandering 0.75–1.00, a few cars tiny in frame (zr1xv4e w=0.67, turbos992 0.69, dbs 0.68), colors following the mismatched card art. Mostly a transient flash — but it's the game's first impression on slow loads and its permanent face if a side sprite ever fails.
4. **Concept-illegible machines** — 5 FAIL (snowkart, mowmonster, stoolracer, hydrofang, wavefang) + 2 WEAK (voltkart, blendzall). In the joke classes, legibility *is* the content.
5. **One shared Monster voice (shipped)** — 45 cars. Largely fixed by the unshipped v9843 pass in the tree; 3 residual mismatches ride along with it (jetkart, voltkart, railneedle).
6. **Generic exhaust anchor on real cars** — 46 cars share one tip point; visibly wrong on ~6 (tall/high-exit cars).
7. **Package hygiene** — duplicate PNG twins beside the WebPs (93 in art/side/, 94 in art/cut/) and staging/proof leftovers inside art/cut/ (staging/, staging-max/, zr1xv4e-v2-proof.*). Pure weight; no player ever sees them.
8. **Single badge exposure** — Honda badge + CRX lettering in monster-crx.jpg. One car, but it's the rights rule.

## The 5 worst cars

1. **stoolracer (Stool Racer)** — fails its own premise in all four views: a purple streamliner with a rider, no stool anywhere; also the game's slowest car (16.5s stated / 17.61 solver). The joke car that doesn't read as the joke.
2. **mowmonster (Mow Monster)** — green teardrop streamliner + rider in every view; nothing about it says lawnmower. Same class failure as stoolracer, at a more collectible tier.
3. **snowkart (Snow Monster)** — a formula-style wedge with a rear wing in all four views; zero snowmobile cues (no track, no skis, no sled silhouette).
4. **hydrofang (Hydrofang)** — "Fastest Boat" hydroplane drawn as a purple hover ship in every view, *and* a stated 230 MPH trap the solver cuts to 136. Concept and data fail on the same car. (wavefang is its twin in both failures.)
5. **nitroqueen (Nitro Queen)** — the #1-ranked car in the game advertises 5.85s @ 304 MPH and races at 7.41s @ 180; its `cut/` fallback is a 142px-tall sliver floating at ground 0.78. The flagship record is the single largest card-vs-strip gap in the roster.

## Proposed fix queue (megapass order — class fixes first)

1. **Unify paint truth on the 12 split real cars.** Treat the sprite set as truth (it's what races); recolor/regenerate the card art and re-cut the fallbacks to match. Cars: supra, rx7, gto3000, r35, raptor, m5g90, dbs, p997, cosmo, then review s8, legacyb4, fordgt, skyline2027.
2. **Rebuild the `cut/` set from the side sprites** (clean edges, true colors, consistent ground line) and shrink it — one generation pass kills Defect Class 3's quality half and most of Class 1's flash. In the same pass, list the PNG twins + staging leftovers for the owner's deletion call.
3. **Close the Monster pace gap** (owner design call): either tune physics inputs so solver ≈ stated on the fantasy classes (Top Fuel, needles, chariots, boats first), or restate card/doc figures to solver outputs and re-issue the rankings from solver order. Don't ship another season with both numbers live.
4. **Re-art the 5 concept-illegible machines** (snowkart, mowmonster, stoolracer, hydrofang, wavefang) so the named machine reads at arm's length; voltkart/blendzall in the second wave.
5. **Ship the v9843 class-voice pass** with its 3 residual fixes (jetkart → jet family, voltkart → EV whine, railneedle → diesel/rig family) and a deliberate voice for the streamliner/wedge classes instead of the shared-stack fallthrough.
6. **Per-car exhaust anchors for the remaining real cars** — one data pass over EXH in wheels.js, priority raptor/wagoneer/f40/p959/m720/fordgt.
7. **Badge-clean the crxdrag card art** (repaint monster-crx.jpg without the Honda badge/CRX lettering).
8. **Data nits:** apexformula/indyapex drivetrain → rwd in wheels.js; chromerig paint toward chrome (or lean into the green and adjust the name treatment); dawnscanner side-sprite light-bar differentiation; lightningbolt/ackattack card-art colors back to sprite colors.

## Evidence
Contact sheets (12 + monster-car cards) in `marketing/car-perfection-audit/`: sheet-side-real-a/b, sheet-side-monster-a/b, sheet-front-real, sheet-front-monster, sheet-rear-real, sheet-rear-monster, sheet-cut-real, sheet-cut-monster, sheet-card-real, sheet-card-monster, sheet-card-monstercars. Sprite geometry/alpha stats, the family-mapping table, and the doc-vs-data diff were produced script-side for this audit; every FAIL above is visible on the named sheet.
