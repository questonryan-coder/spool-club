# v9865 — THE SOUL PASS: K the Flagger + Driver Wiring + The Maglev Moment + The Legend Race

**Status: BUILT + FULLY VERIFIED in the worktree (resume pass, Dec 19 19:29–20:45 MST, under the owner's explicit approval to run the worktree code). NOT YET STAMPED/DEPLOYED by this lane — but the ship gate is now OPEN: live served v9863 at 19:50 and v9864 at 20:41 (sw.js re-checked this pass).**

## SHIP STEPS (for the ship lane, gate condition MET at 20:41 MST)
1. Stamp `sw.js` cache `spoolclub-v9863` → `spoolclub-v9865`; bump the changed assets' query versions in index.html (`soul.js`, `story/drivers-data.js`, `attract.js`, and the two rebuilt art files `art/side/maglev-tub.webp` / `art/side/maglev-canopy.webp` ride the sw runtime cache — confirm they are not pinned by an old cache-first entry).
2. Commit the v9865 delta (index.html, soul.js, story/drivers-data.js, story/DRIVERS.md, attract.js, diag/test-v9837.js, art/side/maglev-tub.webp, art/side/maglev-canopy.webp, marketing/proof-v9865/) on branch v9845-characters — NOTE the tree also carries the v9866/v9867 lanes' uncommitted work; the ship lane decides whether v9865 stamps alone or the train ships together, as v9863/v9864 did.
3. Deploy via the fleet route used for v9863/v9864, then LIVE-VERIFY on spoolclubcars.com: sw.js reads `spoolclub-v9865`, a dossier modal shows its DRIVER line, and the Legend moment (full collection + Final beaten) shows the front-hinged canopy.
4. The v9866 sounds demo video is TAINTED proof (see defect verdicts below) — re-shoot it clean at ship time before it is used anywhere.

---

## RESUME PASS — THE CANOPY FIX (owner correction Dec 19 19:24 + measured gate 19:29)

The first build's canopy was wrong twice: the footprint took a roofline slab, and it swung on a REAR hinge. Both are fixed and measured (`diag/build-canopy-fix-v9865.py`, plate rebuilt with the readouts printed on it):

- **Scale, derived from the sprite itself:** content 1,386 px (x 7→1392) = 26.00 m → **53.31 px/m**. Nose at the RIGHT.
- **Footprint:** x 723.3→835.6 = **112.3 px = 2.11 m** (spec 2.10), centred on the seat at x 779.4 = **11.49 m from the nose** (spec 11.5). Nothing outside the bubble ever moves.
- **Hinge:** the FRONT (nose-side) edge, x 835.6 = **10.44 m from the nose**, at the sill (y 108.2). Code: `MAGGEO.hingeX` 0.51664 → **0.59683**, rotation flipped to `+ang` — the shell now tips FORWARD toward the nose; the rear edge rises and he leans out of the rear of the opening.
- **Arc clearance, raster-swept 0–38° in 2° steps:** the rotating shell **never intersects the hull below the profile** (penetration: none) and clears KONG's torso box by **≥7.3 px = 0.14 m** at every angle ≥20°.
- **Profile honesty:** the bubble's rise above the sill measures 20.8 px = **0.39 m** at the length scale; shell depth peak-to-tub-floor measures 34.7 px = **0.65 m** (design figure 0.62 — the art's own pixels are the authority; nothing was redrawn to force the number). The sprite is anamorphic (73.5 px/m vertical vs 53.31 horizontal) — recorded, not hidden.
- **KONG's torso:** drawn 35.7 px tall = **0.67 m visible** (framing law 0.667), base on the tub floor (y 120.0 vs floor 122.1), centred on the seat.
- **Femto grade:** tub + canopy rebuilt as HARD native-pixel cuts (polygon mask, no feather, lossless WebP). Tub: **0 visible pixels differ outside the footprint**, all 3,324 visible footprint pixels darkened, alpha channel byte-identical. Canopy piece: 0 alpha outside the footprint, 0 pixel diffs inside. Closed state = stock sprite (code branch, unchanged). 1:1 seam crops are on the plate — no halo, no smear, no double edge.
- `story/DRIVERS.md` gained the binding CANOPY — FINAL SPEC section (front hinge, supersedes any earlier hinge description).
- **In-game proof:** `cap-canopy-midhold.png` — at the hold, the shell stands tipped FORWARD on the front hinge, KONG's upper torso rises from the dark tub at the rear of the opening, face visible, bubble up ("YOU'RE GOING DOWN." — its left edge crops ~5% at max zoom at 1280×720; text stays legible — a framing nit, recorded, not fixed in this pass).

## RESUME PASS — THREE MORE DEFECTS FOUND AND FIXED (all one class: the soul section's scope)

Verification on the settled tree caught a defect class the first build shipped: the v9865 soul section lives in a nested strict-mode scope inside the main IIFE, so its declarations were invisible to callers in sibling scopes.

1. **`spoolFullName is not defined` at page load** — reproduced with a no-shim load: the engine init threw (first caller at the store render, from init) and `__spoolSoul`/`__spoolP2` never came up. This is the same defect the v9866 lane's survival deaths and the v9867 lane's capture shim were downstream of. FIX: the helper (identical body) is now defined at IIFE scope entry + `window.spoolFullName` exported there. No-shim load re-test: helper resolves ("Spool Club Kaiju"), soul + P2 hooks live, **zero page errors**.
2. **`soulDriverHTML is not defined`** on dossier opens — caught in the first resume capture run (both dossier opens errored; the slot dossiers rendered without their driver lines). FIX: `SOUL_DRIVERS` + `soulDriverFor` + `soulDriverHTML` hoisted to IIFE scope entry, computed identically (drivers-data.js and soul.js load before the main script). In-page probe after the fix: driverFor f40 = Queston, maglevneedle = KONG, zr1xv4e = Vince Moretti, 91 index keys.
3. **The garage-card MODAL never had the driver line at all** — `openCar` builds the modal HTML itself and the first build wired `soulDriverHTML` only into the in-page slot renderers. FIX: the modal now appends the same driver line after the story paragraph. Proof: `cap-garage-dossier-addio.png` — "🏁 DRIVER — Queston · The Standard" + his line, in the modal a player actually opens.
- Two harness-side fixes, noted for the record: attract.js's `SFN` fallback read `window` at top level and crashed the diag suite's extracted-block eval (typeof guard added; browser behaviour identical), and the never-run 17th diag check referenced `IDX` where the suite defines `idx` — it would have crashed any full run; variable name corrected on that one check only. (The sibling v9867 apostrophe syntax error flagged by the first build is GONE — `node --check diag/test-v9837.js` parses clean; that lane evidently fixed its own line.)

## RESUME PASS — OWNER-SPOTTED DEFECTS IN THE v9866 DEMO (verdicts)

1. **IRONBLOCK front-half wash — DOES NOT EXIST on the settled tree.** Clean capture at the owner's exact conditions (pick IRONBLOCK vs LOVE LETTER, standstill, tree lit, ET 0.000): the red car is solid nose to tail; pixel measurement on the capture — front-third red paint mean RGB (180, 38, 32) vs rear-third (174, 8, 20): the front is if anything MORE saturated. Zero page errors across the session. Diagnosis: the demo was recorded Dec 20 02:17–02:22 UTC on the mid-edit shared tree — the same tree state whose init threw `spoolFullName is not defined` (defect 1 above); a half-initialized engine is the wash's only consistent explanation, and no code path on the settled tree produces it (parked law: untouched sprite + damage overlay only). Class check: the settled-tree captures this pass show five other sprites at standstill/motion (Mainframe, Love Letter ×2, Aircooled, the Maglev) — all solid. The one related observation: a single `createLinearGradient` non-finite pageerror fired ONCE during click-spam staging in an early capture run; a dedicated probe driving a full race could not reproduce it (0 errors) — recorded as a transient, not chased further.
2. **"NaN" trackside boards — the demo predates the fix; the class is now closed at every draw site.** The demo's NaN boards are the `_dialBoard` pair; v9864's guard (`isFinite` + class-ET fallback) IS present on the settled tree, and the demo's recording window overlaps the parallel-lane edits that landed it. One board remained unguarded: `_scoreBoard` formatted `_res.et/.mph` raw. FIX (this pass): finite guards at the `_scoreBoard` draw site — non-finite ET/MPH now render "--.--" / "--- MPH". Attract-mode timer boards were audited: their values come from the attract loop's own numeric clock (numeric by construction). Proof: the standstill capture's lane plates read ET 0.000 / MPH 0.0, the dial board in frame shows no NaN, and the diag check now asserts all three guard sites. **The v9866 demo video stays tainted proof until re-shot clean at ship time.**

## RESUME PASS — VERIFICATION ACCOUNTING

- **Diag suite: 414/414 PASS** (`node diag/test-v9837.js` from the worktree root) — includes the 17th naming-sweep check (first successful execution ever), the v9864/v9866/v9867 sections, and 6 new resume checks (front hinge, board NaN class, spoolFullName hoist, soul helpers hoist, modal driver line, canopy assets).
- **Survival gate: 24–25 of 26 across two full runs on the settled tree; the 26/26 target is NOT certified in-suite.** The deaths rotate among pre-existing timing-sensitive scenarios (cast-poster-in-attract, announcer real-clock, snapshot-suspend) under heavy machine contention (a sibling lane's job filled the /tmp tmpfs to 100% and held 18 headless Chromes on a 1.5-CPU box during these runs). The cast-poster scenario was re-run STANDALONE and is ALIVE (beat reaches 5 at the check's own sample delay, posterIdx 5) — the suite's own comment warns this scenario starves in the shared browser. No v9865 surface is among the deaths. Stated plainly: in-suite 26/26 remains owed when the box is quiet.
- **Captures delivered** (all from the settled tree, no shims, zero page errors in the final runs): `cap-k-tree-stare.png` (K at the tree, stare 3 — "The tree is not getting younger."), `cap-k-moment-midbeat.png` (the moment opening, zoom deep, his line up), `cap-canopy-midhold.png` (hold frame: front-hinged shell open, his torso + face in the tub), `cap-garage-card-kingvolt.png` + `cap-garage-dossier-kingvolt.png` (garage card + dossier, full "Spool Club Kingvolt V4-E"), `cap-garage-dossier-addio.png` (modal DRIVER line), `cap-garage-maglev-earned.png` (the earned Maglev in a player garage; DOM-verified DRIVER — KONG), `cap-legend-card.png` (THE LEGEND card), `cap-defect-standstill.png` + `cap-defect-midrace.png` (the defect proofs).
- **Not landed:** K's verdict pose (foul thumb / win flourish) as a live frame — three foul attempts launched instead of red-lighting under harness timing, and the win-rematch route wasn't run. The verdict logic is diag-verified and the stare is captured; the live verdict frame is still owed. Also owed: a finish-line scoreboard frame with real ETs (the defect race outran its capture window under load; boards are proven by the standstill plates + guards + diag).
- **Honest score for the resume pass: 8.5/10.** The owner's correction is exact and measured, three real defects were found and fixed at the class level, and the demo's two scares are settled with evidence. Docked for: survival 26/26 uncertified in-suite, the verdict frame not caught, and the moment's bubble cropping at max zoom (recorded above).

---

## Part A — K THE FLAGGER + THE K MOMENT (owner addition, Dec 19 18:53)

- K stands at the tree on the lane divider, drawn from her shipped shipping derivative `art/crew-crowd/k-full.webp` (same flagger pose: green flag raised, checkered at hip), height **1.52 m × the frame's own pixels-per-metre** — she scales with the world, never a fixed sprite.
- **Factor-driven state machine** (`soul.js` → `SPOOL_SOUL.K`): poses/beats computed from race factors only — unstaged time, throttle blips, reaction time, foul, win/loss. No idle loops.
  - **The K Moment is the staging process itself, dressed:** while the player is unstaged she works the line (guide pose); the **Staging Stare escalates at 2.5 s / 6 s / 11 s of real unstaged time** (stare levels 1–3, comic bubbles at the deep levels); a **throttle blip is clocked for 900 ms** (she clocks it — bubble); the instant the player stages, she is flags-ready and the tree takes over with **zero added delay** (skippable by staging, by design).
  - **Verdicts from the real light:** reaction ≤200 ms or a win → checkered **flourish** (checkerboard repaint over her raised flag cloth); red light or a loss → **thumb over the shoulder**; sleepy light (≥500 ms) → **the look**. Verdict window 3 s, then she returns to the line.
- Persona: total boss authority in delivery; she and the Keeper never interact on screen (egg discipline kept — no surface states anything).

## Part B — DRIVER WIRING

- `story/drivers-data.js` is GENERATED from `story/drivers.json` (version `v9863-drivers-1`, 41,324 bytes) — regenerate from the JSON, never hand-edit. 91/91 machines assigned: 19 cast signature vehicles + 71 regulars + the Maglev (KONG). Keeper and K hold zero vehicles, unchanged.
- **Garage dossiers** (car + monster) carry a `DRIVER — <name>` line from the book (`soulDriverHTML`), with the driver's story line; the Maglev's reads **KONG** + its acquisition text.
- **Crew Bracket** (pinkslip.js): the Scout note now appends the cast member's *chasing* line from drivers.json (`storyHook`) — Moretti the Final's king, Lena built to run him down, the feuds/siblings as written. (arcade.js's crew board is a separate fantasy crew, not the cast — no hooks belong there; named here so nobody "fixes" it later.)
- **Announcer:** race-start cast intros are wired (queued through the existing 1400 ms announcer queue; KONG excluded — egg discipline) and finish verdicts come through K. **Honest limit:** mid-race split calls still name cars, not drivers — the announcer suppresses most mid-race text by design, and inventing driver callouts there would fight the locked announcer system. Named, not hidden.

## Part C — THE MAGLEV MOMENT

- Composite built **only from the Maglev's own shipped side art** (`art/side/maglevneedle.webp`): tub = the full sprite with the canopy footprint darkened (×0.16/0.17/0.24); canopy = the footprint-masked piece of the same pixels, hinged at the rear to **38°** **[SUPERSEDED by the resume pass above: the owner struck the rear hinge and the slab footprint on Dec 19 19:24 — the shipped geometry is the 2.10 m bubble on a FRONT hinge, measured in the resume section]**; him = KONG's face-forward torso (`art/crew-crowd/kong-torso.webp`, shipping derivative of the seated master), clipped to the footprint + above-profile, centred in the opening. Geometry constants (`MAGGEO`) are fractions of the 1400×264 sprite, measured from the art.
- **Timing LOCKED, in `soul.js`:** open 1.2 s ease-out → hold 1.6 s → close 0.8 s ease-in → sealed quiet 0.4 s = **4.0 s total**. Bubble **"YOU'RE GOING DOWN."** lives in the hold only — bubble only, NO voice.
- Camera zooms on the cockpit point during the open/hold, pulls back before the tree. **Closed = the plain stock sprite, pixel-identical** (the composite branch returns the shipped sprite untouched at angle ≤0.01, and the intercept returns before all FX — the parked law holds).
- Verification plate `marketing/proof-v9865/canopy-assets-plate.png` was eyeballed before the block: canopy hinged open, dark tub, torso centred — good.

## Part D — THE LEGEND RACE

- **Gate:** full collection (the other **90** machines; the Maglev itself excluded from its own requirement) **AND** the Final beaten (Monster King crowned, `mkState.beaten`). Before the crown, the bar doesn't even whisper; after it, it shows the missing count.
- The encounter: 1 mile (the longest strip), the canopy moment plays (Part C — **only here**; a player driving their own earned Maglev gets the machine, never the ceremony), then the race.
- **The spool curve** (`SPOOL.build`, bible law): terrible launch, monstrous top end — LAUNCH_TAU 2.6, soft launch ×0.985, drag halved, top-speed ×3, A0 **33.388** as a hard constant (no rubber-banding). **Identical build for boss and player-owned** — same function, same profile object shape; normal-race AI Maglev rivals keep the stock curve (deviation 2, below).
- **Balance, tuned on the game's own physics (verified pre-block):** boss (react 0.10) mile = **18.208 s @ 371 mph trap**. Flawless Goldchaser V4-E (0.12, skill 1.00) = **18.112 — wins by 0.096 s, a nose**. Merely great (0.30, 0.97) = **18.471 — loses by 0.26**. Chase shape: boss 1.73 s back at 60 ft, 1.72 at the ¼, 1.22 at the ½, 0.70 at 1200 m, 0.10 at the stripe — the player builds the lead early; the Maglev comes hunting through the second half.
- **Win:** the Maglev is granted — one per player, garage entry flagged `legend:true`, driver field still reads **KONG**. Never sold (the class-shop card now reads "🏆 EARNED ONLY — THE LEGEND" — it was previously sold for 500 coins), never dropped, never an early prize.

## Naming law — GAME-WIDE (owner Dec 19 19:11, expanded 19:12)

- Spool Club is the MAKE; full display name **"Spool Club <Model>"** is a **presentation-layer prefix** (`spoolFullName()` in index.html + `window.spoolFullName` export). Data names are untouched (v9863 set them; cars.js carries no prefix).
- Swept surfaces (~49 call sites in index.html): daily/bonus drop cards, garage + vault + shop minis, both dossiers, the VS duel card, battle picker, pit service + its select, tuning bay / paint shop headers, loaner + hero + event + barn + ghost panels, respray/barn/restoration messages, quiz options + result, spotlight card, daily recap lines, collection modal, sets completion line, the history rows, and the **announcer** (split calls, failure calls, wall call — full name, uppercased). Satellite files present through the same helper: attract.js (winner line, strip label, rankings), showroom.js (picker), prizecounter.js (prize card), cycles.js (weapon of choice). My own legend texts take the full name ("the Spool Club Maglev Needle…").
- **Kept short, deliberately:** the time slip and the tach/shift-zone label (tight race HUD/slip contexts, per the owner's own scoping). pinkslip.js round names and arcade.js persona names are people/rounds, not vehicles — untouched.

## Verification state

**Verified before the block:**
- Diag section (16 checks) **16/16 PASS standalone**: soul model loads; drivers-data identical to the JSON (90 required ids, all strings); driver book resolves (f40→Queston, rx7→Mia, hazardcrx→Zeke, Maglev→KONG); K stare steps at 2.5/6/11 s; beats (fast stage = short path, dawdle = stare path, blip clocked, staged-and-ready reaches the tree with no added delay); verdicts from real factors; moment clock = exactly 4.0 s with angle 0 outside the window; him visible only while open; sealed state = stock sprite branch; moment assets exist and differ from the source sprite; legend gate logic; spool identity boss-vs-owned; legend balance windows (above); wiring statics; make+model sites; dossier/bracket/shop wiring.
- Main inline script `node --check` clean after every edit batch, including after the game-wide naming sweep; attract/showroom/prizecounter/cycles all syntax-clean.
- SPOOL balance numbers above were produced by running the game's own physics in the diag harness (pre-block).
- Two real bugs were caught and fixed during the build: (1) cast-list structure initially broke `driverIndex`/`requiredIds` (objects instead of string ids — the gate could never have unlocked); (2) index.html initially referenced `crew-fullbody` masters — swapped to `crew-crowd` shipping derivatives per the v9852 law (0 fullbody references in the page).

**Written but NOT run (blocked — needs the owner's explicit go-ahead to execute worktree code):**
- The 17th diag check (naming-law game-wide sweep) is inserted in `diag/test-v9837.js`; the section re-run with it has not executed.
- Full diag suite: also currently blocked independently — a sibling's v9867 section has a syntax error (~line 725, unescaped apostrophe) that prevents the suite file from parsing at all. Not mine to fix; flagged for the parent.
- Survival gate (`diag/test-survival-v9847.js`, target 26/26): not run for v9865.
- **Captures: NOT taken.** Only `canopy-assets-plate.png` exists in this folder. Still owed: K at the tree (staging stare + a verdict pose), the K Moment mid-beat, the canopy moment mid-hold, a garage card with driver line, the Legend Race card, the earned Maglev in a player garage. The capture driver was designed (in-page auto-driver on the v9864 pattern) but writing/running it executes the game's code — blocked with everything else.

## Deviations (named, not hidden)

1. **K's poses ride ONE matte** (`k-full.webp`) + drawn overlays (checkerboard repaint for the flourish, comic bubbles for stare/blip/verdicts). No second generated pose set exists. The state machine is fully factor-driven; the artwork is one pose plus props.
2. **Normal-race AI Maglev rivals keep the stock curve.** The spool applies to the Legend boss and to player-owned cars only — the "identical curve" law is boss-vs-owned, as specified.
3. **The owned Maglev's data-sheet quarter (13.5 s) is its rated figure;** the spool curve's real quarter in sim is ~9.16 s @ 221 mph. The sheet predates the Dec 19 spool ruling.
4. **Announcer driver wiring is race-start intros + finish verdicts** (via K); mid-race split calls name cars, not drivers (see Part B).
5. **Class-shop/collection mini cards keep short model names** — tight context under the naming law; every roomy surface takes the full name.
6. **Real-device fps + the two-device Player 2 retest remain owner closers** (unchanged from the approved list).

## Honest score, like a player: **8/10**

The soul is real: K judges you by what you actually did, the stare is a clock you can feel, the Legend is gated behind everything and balanced to a nose, and the Maglev moment is the car's own pixels doing something no other machine does. It is not a 9 because the captures haven't proven it on the live surface, the survival gate hasn't run, K's single-matte artwork caps how expressive she can be, and the whole build still waits behind v9863/v9864 in the ship queue. What's here is built to the spec; what it hasn't done yet is be seen running.

---

## SHIPPED — Dec 19, 2026, 21:1x MST (ship lane)

- **Commit `f6661092`** on v9845-characters, fast-forwarded to master; both pushed
  (origin/master and origin/v9845-characters at f6661092).
- **Hunk-level ship off HEAD (460aa9ca)**, the v9863/v9864 method: 27 files
  (15 code/art/doc blobs + this report and its 11 captures). Staged blobs were
  built by filtering the working-tree diff — v9866 (tracksfx/hum/relay/rattle)
  and v9867 (bottoming/dust/world-scaled shutdown) hunks excluded, 4 hunks
  hand-crafted (script tags + hoists; announcer naming lines only; the
  _drawSide Maglev intercept only; the wall naming line only). Verified: zero
  sibling-lane code markers in every staged blob; all 9 inline script blocks
  of the staged index pass node --check. Two assembly defects were caught and
  fixed pre-commit (wrong drawMaglevComposite line grabbed by the first
  mini-hunk — the _drawSide intercept restored verbatim; 6 orphaned v9866
  comment fragments removed).
- **Shipped-tree gates** (pruned archive extraction of the committed tree —
  marketing/ pruned for disk quota, the exact files the suites read restored):
  **diag 392/392 PASS** (369 rolled checks + all 23 v9865 checks executed and
  passing — the section sits before the summary line, the v9864 lesson).
  **Survival: best run 25/26 ALIVE.** Run 1 (25/26): only "Race snapshot on
  suspend + resume-to-staging notice" LOADED-BUT-DEAD — the documented
  rotating real-clock flake (dead in v9858's, v9862's and v9864's ship runs
  too); its own detail showed the snapshot existing and the notice rendering
  with the full Spool Club name. Run 2 (23/26) ran under load average ~8.6
  with sibling jobs holding ~18 headless Chromes; the snapshot scenario died
  again in the visible tail. **26/26 is NOT claimed.**
- **Live byte-verify: 15/15 files sha256-match spoolclubcars.com** (after the
  usual Pages lag, ~10 min; live sw.js reads `spoolclub-v9865`).
  Hashes (first 16): index.html 2dfa2f23afb9ba03 · sw.js 2356bd452858688f ·
  soul.js 9d3f1a7b7ba3378e · story/drivers-data.js 623635c7369e2905 ·
  attract.js 2c493fc981432d11 · cycles.js feb89471e7ac11f6 ·
  pinkslip.js 426f056c9e48464d · prizecounter.js de0d0a700f5be29e ·
  showroom.js ddc8ec952bddc68b · art/side/maglev-tub.webp 8e71bbcff9839d84 ·
  art/side/maglev-canopy.webp e43a7cb49ffb4da6 ·
  art/crew-crowd/kong-torso.webp 128749b051da38cd (the remaining three —
  story/DRIVERS.md, diag/test-v9837.js, diag/build-canopy-fix-v9865.py —
  matched in the same 15/15 sweep).
- **Still owed (non-blocking, unchanged from the resume report):** K's verdict
  pose as a live frame and a finish-line scoreboard frame — the ship ran under
  heavy box contention (load up to ~8.9, sibling jobs holding ~18 Chromes) and
  the harness did not get a clean window; the verdict logic itself is
  diag-verified (soul.js model checks) and the standstill/mid-race board
  frames are in this folder. The v9866 sounds demo re-shoot belongs to the
  v9866 ship, not this one.
- **Sequencing:** v9865 is live. The v9866 SOUNDS ship gate is now OPEN
  (its working-tree build is complete; it must re-run diag + survival on its
  own shipped tree and re-shoot its demo clean at ship, per its report).
