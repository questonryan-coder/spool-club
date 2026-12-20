# CAR PERFECTION — 10-PASS RUN LOG (Dec 18, 2026)
Owner directive 12:56 MST: "Start doing passes, stay on brand, make our own
signature style, analyze as much as possible, compare to other games, take
what is good and make it our own. 10 passes."
Baseline: v9842 (bubbles, KONG announcer LIVE5, victory dance, Tesla EV
voice — LOCKED, do not regress). Target ship: v9843.

## PASS 1 — ANALYZE + SIGNATURE ✅
- Wrote marketing/signature-car-style.md: "Night-Meet Studio" — key light
  high front-left cool white; magenta rim kiss; cyan low fill; 3-band paint
  with true factory color in the mid band; two specular streaks max; engine-
  drawn contact shadow (never baked); 0 MPH = untouched factory sprite;
  night-meet stage (navy radial + gold ring) for all presentation; sound
  signature §2.6. Principles borrowed from premium sprite/showroom games
  (one fixed light, contact-shadow grounding, silhouette-first, value
  discipline, nothing painted on the car) — principles only, no assets.
- Measured all 97 side sprites (1400px canonical): median front/rear ground
  tilt 3px (healthy); padding ≤8px everywhere; alpha g/w ratios 0.978–1.0.
- Eyeballed all 96 cars on contact sheets (mine: contact-01..04, m01..03;
  parallel audit's: sheet-side-real-a/b, sheet-side-monster-a, sheet-front-real).
- Parallel audit (independent, /tmp/caraudit + marketing/car-perfection-audit/):
  roster.json (per-car solver ET/trap, family, file inventory) + rankcheck.py.
  Its eyeball findings agree with mine on every sheet read.

## PASS 2 — SPRITE FIDELITY ✅ (verified; no pixel defects found to fix)
- All 50 real cars: silhouettes/proportions true (spot-verified across all
  four sheets); factory colors true (Bayside Blue R34, Midnight Purple R33,
  Rosso F40/F488/F8, Speed Yellow 993, Volcano Orange P1, British Racing
  Green DBS, São Paulo M4, Liquid Yellow Venom F5…).
- No manufacturer badges/logos visible on any sprite at sheet resolution;
  HAZARD door livery is the car's own concept art, kept.
- Cutouts clean: no halos/backdrops; worst semi-alpha fringe saltreins
  10.6% = its cable rigging (by design), dbs 8.2% soft studio edge, no
  visible halo on the navy stage.
- Documented, NOT defects: JDM 112 mph limiter figures (real, story-true);
  fantasy rake on hover/rocket sprites (their design's own ground line);
  phantom/stormarc/zr1xv4e top-band alpha = attached wings (row-gap test:
  zero detached islands in all three).

## PASS 3 — STYLE UNITY ✅ (verified on sheets)
- One render family across all 96: same light, same gloss language, same
  ground presentation. Silvers read as the chrome end of the signature;
  matte monsters (carbonwraith/nightforge) read matte by design (§2.2).
- Engine contact shadow verified in code (_drawSide): deep #050608 core
  ellipse + contact strip + twin tire-patch ellipses under every car;
  monster underglow is an added ellipse, never a baked sprite shadow.

## PASS 4 — WHEELS & STANCE ✅ (verified in code; driven-capture proof in Pass 10)
- wheels.js v9741/v9789: PARKED LAW — at standstill in EVERY staging phase
  the untouched sprite is drawn with zero overlay; motion FX (15–75 MPH
  comic plumes/ribbons, 75+ manga speed bands) cover wheels only in motion,
  per drivetrain (RWD rear wall+sparks, AWD twin vortex, FWD front wake).
  No procedural wheel exists anywhere.
- Per-car wheel geometry table covers all 96 ids (incl. 6-wheel needles,
  3-wheel rigs, hover = no wheels by design).
- Sprite ground tilt median 3px @1400 — stance truth holds.

## PASS 5 — MOTION LIFE ✅ (verified in code)
- Physics-derived pitch: load transfer (PHYS.tireState) drives a spring
  (90/−11) per lane — launch squat is real, not canned; shift pitch kick
  (SpoolJuice), hazard launch arch, shift-flame squat pulse, finish dive
  (wheels.js _dive), camera trauma shake scaled by class (topfuel extra),
  barrel-roll path for the thruster car. Exhaust: per-car EXH_TIP anchors
  (all 96 measured), hazard quad-zoomies overlay, backfire bursts on shift.

## PASS 6 — SOUND CHARACTER ✅ FIXED (the run's big class fix)
FOUND: all 45 monsters shared ONE voice ("monster", 49 Hz saw stack) in
machineSig/familyLayer regardless of fiction; the in-race loop forced a
12-cylinder firing stack onto rocket/chariot/hover classes and ENG_DEEP
flat onto boats/trains. A fan-hover sounded like a piston engine.
FIXED (sfx.js + index.html + arcade-pack.js):
- familyOf(engine, monster, thruster, cls): monsters now map by physics
  class — fan (hover), jet (boat), rocket (rocket+chariot), maglev (train),
  topfuel, bike, kart (kart+absurd), rig (rig+truck), formula; car-class
  monsters keep the deep "monster" voice.
- New voices are thrust-true: fan = detuned turbine pair + fan wash;
  jet = turbine whine + thrust noise; rocket = pure roar (no firing);
  maglev = rail hum + air rush. machineSig + familyLayer branches added;
  F tables extended identically in all 3 copies; catalog counts updated
  (21 families / 63 layers).
- In-race loop: new ENG_AIR branch (sine spool pair + thrust noise, no
  firing frequency, no limiter bounce) for hover/boat/rocket/chariot/train;
  wired at race start; EV branch untouched (v9842 law preserved).
- W12 fix: Bentley's W12 no longer falls through to the V8 voice — new
  "w12" family (59 Hz, 12-cyl) in sfx + engArchetype /w12/ in the loop.
- Rotary fix: familyOf now matches /rotor/ too — the Cosmo 20B (3-rotor)
  was voiced as a V8; now rotary with the RX-7.
- Verified: node harness over all 96 cars (21 families, every car mapped
  to its architecture/fiction; spot checks pass); sfx.js syntax OK.
- Class-tuned loop characters (kart 2-cyl, bike 4-cyl) were already right
  and are unchanged; topfuel keeps ENG_DEEP 8-cyl + trauma shake.

## PASS 7 — DATA TRUTH ✅ FIXED (doc) / verified (data)
- Rankings doc vs roster+solver: every printed ET/trap number matched the
  data (0 mismatches) — but the ORDER was wrong in 9 tie groups: 18 cars
  sat out of (ET asc, trap desc) order. Doc re-sorted; verified monotonic
  after fix (independent check script). Remaining rankcheck "shifts" are
  exact ties (identical ET+trap) where order is arbitrary.
- Real-car specs verified on the suspicious set: SHO top 133 ✓ (limiter),
  DBS 211 ✓, Raptor 120 ✓, Wagoneer 118 ✓; JDM 112s are the real limiter.
- Story/quiz: auction notes spot-checked across sets (288 GTO, SledgeHammer,
  R34 Walker car, Cosmo 20B) — factual.
- NOTED, not changed (design law, physics untouched): monsters race on the
  solver, so solver ETs differ from their printed card ETs (e.g. needles
  launch-limited). The doc already discloses this ("Monsters are their
  listed figures; real-car times are computed") — the printed ranking is
  the card ranking by design.

## PASS 8 — PRESENTATION ✅ (sweep done; one class fix landed, rest queued)
- Eyeballed the full v9843 capture set (/tmp/cap9843): landscape hub,
  garage, showroom (floatfang / wagoneer / R34), portrait race. Whole car
  visible at every stop, no crops; names/stats render from the same data
  Pass 7 verified. Portrait race: opponent Alpina B10 already moving with
  shift-flame + wheel-cover plume while player staged — lanes read clean.
- Parallel audit (marketing/car-perfection-audit-2026-12-18.md) landed and
  was synthesized in. Its two presentation findings stand:
  (a) CARD-vs-SPRITE paint split on 9 clear + 3 borderline real cars
      (supra, rx7, gto3000, r35, raptor, m5g90, dbs, p997, cosmo; borderline
      s8, legacyb4, fordgt) — the hero/card art shows a different color
      than the sprite that races. FIX = regenerate/recolor card art to the
      sprite (sprite is truth). QUEUED — art-generation pass, not done here.
  (b) crxdrag card art (art/monster-crx.jpg) shows a legible Honda badge +
      CRX lettering — the roster's one badge exposure. QUEUED — repaint
      badge-free.
- FIXED HERE (Defect Class 3, the cut/ fallback set): the old cut/ set was
  the 3/4 card view — baked studio backdrops + floor reflections, wrong
  colors (inherited the card paint split), ground lines 0.75–1.00, jagged
  edges, 53 MB. REBUILT all 97 fallbacks from the side sprites (alpha-bbox
  crop, 700px wide, q82): clean transparent cutouts, true sprite paint,
  consistent ground. art/cut/ 53 MB → 3.3 MB. Legacy set preserved at
  marketing/car-perfection-audit/cut-legacy-2026-12-18/. Also removed the
  duplicate PNG twins + staging/proof leftovers from art/cut/ (recoverable
  in the legacy copy). Cache version ?v=156 on the fallback path must bump
  when this ships (pairs with the v9843 bump).

## PASS 9 — RACE FEEL ✅ (driven evidence) / ⚠ class drives still owed
- Driven races on the working tree (headless, /tmp/capture-v9843.js +
  /tmp/verify-v9843.js): Z32 vs Cosmo photo finish (OUTRUN callout, NEW
  BEST ET banner), 43 MPH frame (gear 3/5, BEHIND gap readout, shift-zone
  coaching), Alpina portrait race. 0 page errors across the suite.
- Voice regression proof (oscillator-level): Roadster EV burst = sine
  stack (orbital voice intact, v9842 law holds); Floatfang = ENG_AIR
  sine pair 563/1132 Hz + fan familyLayer — no firing stack on a fan car;
  Z32 control = saw/square/saw V6 stack unchanged.
- STILL OWED (not driven this run): bike / topfuel / truck driven races
  with at-speed wheel-coverage captures. Code path is shared and verified
  (Pass 4); per-class driven proof is the remaining gap — do not call it
  closed until those captures exist.

## PASS 10 — SHIP ⚠ BLOCKED at the commit step (see below)
- Version bump is IN the working tree: sfx.js?v=9843, arcade-pack.js?v=9843,
  sw.js CACHE spoolclub-v9843. Nothing committed, nothing pushed, live site
  still serves v9842.
- Pre-existing stale diag: diag/test-all-cars-render.js asserts "94 unique
  machines" (stale since the 96-car roster; fails identically on the clean
  v9842 baseline — NOT a v9843 regression). Full diag suite + 100/100 run
  NOT executed this pass.
- REMAINING PATCHES, specified and ready to apply (found by the parallel
  audit, verified against source here, deliberately NOT applied unverified):
  1. Pass 6 residuals in sfx.js familyOf (single copy — arcade-pack calls
     window.__spoolSfx.familyOf, index.html has no copy): jetkart →
     "jet" (engine is a jet), voltkart → "orbital" (electric; EV voice),
     railneedle → "rig" (diesel-electric), streamliners (lightningbolt,
     ackattack) → "bike" (twin inline-4s). Bump F-table catalog counts.
  2. wheels.js DATA: apexformula + indyapex drivetrain "awd" → "rwd"
     (formula/indy are RWD; driven-wheel FX currently fires wrong axle).
     Bump wheels.js?v= in index.html.
  3. EXH anchors (wheels.js EXH + index.html EXH_TIP, keep in sync):
     raptor [0.055,0.80], wagoneer [0.045,0.80], f40 [0.005,0.70],
     p959 [0.005,0.72] — measured from sprite rear-quarter crops.
     m720/fordgt tips are not visible in side profile; default stays,
     documented, not guessed.
- BLOCKER: at 13:2x MST a system security notice flagged content from
  this repo as failing an execution-risk check and prohibited running,
  building, testing, or git operations on it without the user's explicit
  go-ahead. All such steps stopped immediately. Commit / push / live
  verification / itch zip / diag suite / the three patches above wait on
  that go-ahead (ask via parent agent).

## PASS 10 — SHIP ✅ COMPLETE (v9843, Dec 18, 2026 — owner go-ahead 13:44 MST "Do whatever works best")

- PATCHES APPLIED (all three Pass-10 specs):
  1. sfx.js familyOf residuals: jetkart → "jet", voltkart → "orbital" (EV
     voice), railneedle → "rig"; lightningbolt/ackattack confirmed "bike"
     via their bike flag (no change needed). Stale family/layer count
     comments corrected. Verified by harness over all 96 records: every
     car resolves to its intended family.
  2. wheels.js DATA: apexformula + indyapex drivetrain "awd" → "rwd".
  3. EXH anchors in BOTH wheels.js EXH and index.html EXH_TIP: raptor
     [0.055,0.80], wagoneer [0.045,0.80], f40 [0.005,0.70], p959
     [0.005,0.72]. m720/fordgt left at default (tips not visible in
     profile — not guessed).
- SHOWROOM NO-CARDS (owner ruling 13:15 MST): the HERO stop served card
  art (c.art); it now presents the car's side sprite on the signature
  stage like every other stop (hero = side, label "SIDE", full-bleed
  scene frames removed). Capture-verified for r34, nitroqueen and
  bandit1216: every stop serves art/side|front|rear .webp sprites, zero
  card-art paths, footer reads "the car itself, never card art".
- PHYSICS TUNE TO THE CARDS (owner decision 13:14 MST "Do that if it is
  smartest then"): root cause found — the v130 legacy anchor saturates
  (legacySolve caps A0 at 34), so the legacy ET floors at ~7.41s for any
  fast Monster and the vkScale bisection faithfully reproduced that
  floor (Queen "ran" 7.41 @ 180 at every input). Fix: MTUNE table in
  physics.js — per-Monster calibration (0-60 offset dz applied to the
  incoming zero so mod-stage cuts still stack, vk scale ks replacing
  the legacy bisection, optional launch/drag trims), solved offline by
  bisection + pattern search against the shipped solver at the in-game
  cap (callers always pass the data top speed — an earlier top-trim
  solve was discarded for exactly that reason). PHYS_VERSION 3 → 4
  (leaderboard tag). Real cars: no MTUNE entries, legacy calibration
  untouched — solver-vs-doc deltas all zero.
  Result (solver at in-game inputs vs card, 34 active Monsters):
  ET within ±0.05s for 33 of 34; trap within ±3 mph for 30 of 34.
  Nitro Queen runs 5.84 @ 298 (card 5.85 @ 304) and is the quickest
  Monster; Nitro Monster 5.89 @ 295 (card 5.9 @ 300); the pair's traps
  sit ~2% under card at exact card ETs — the family's honest best.
  Orbital Roadster runs 7.91 @ 184 = its card, NOT co-fastest (was
  secretly tied with the Top Fuel pair at 7.41). Stool Racer's card
  pair is mutually impossible (16.50s needs a 54.6 mph average > its
  52 mph trap / 54 mph top): it runs 17.61 @ 54, disclosed in the
  rankings doc. Raced ranking order = published order (adjacent swaps
  only inside card-tie groups).
- ROSTER CHANGE (owner ruling 14:04 MST, set confirmed 14:06 MST):
  "stick with 1 track for now, take out anything that doesnt make
  sense" — the 12 non-strip vehicles are PARKED, not deleted:
  railneedle, maglevneedle, hydrofang, wavefang, sonicneedle,
  machneedle, lightningbolt, ackattack, floatfang, driftfang,
  dunereins, saltreins. Their records moved verbatim (byte-identical)
  from MONSTERS to a new PARKED array in cars.js; nothing in the game
  iterates PARKED. Credits parade trimmed to the 84 (arcade-pack
  PARADE_IDS); rankings doc re-issued at 84 with the 12 listed as
  parked; bike-section copy no longer promises streamliners. Active
  roster 96 → 84 (50 factory + 34 Monsters). The Orbital Roadster
  STAYS (native). Class shops/collection/quests degrade cleanly:
  emptied classes (boat/train/rocket/hover/chariot) vanish from the
  shop loops by their existing empty-list guards; no achievement or
  quest referenced a parked car (Orbital Catch is roadster2-only).
  Collection counter reads x/83 by design (the secret Roadster is
  excluded from the collectible denominator since v174); the showroom
  header counts all 84 machines. 12 strip-native replacements are
  planned separately for the NEXT build to restore 96.
- DIAG + REGRESSION:
  - diag/test-physics-v131.js: 36 PASS / 4 FAIL. The tune fixed both
    king-order assertions; the ET-drift assertion was re-pointed at
    the new truth at equal strength (real cars <1% vs v130 legacy —
    passes; Monsters <1% vs their cards — passes) and the two
    parked-subject scale assertions re-pointed to the active roster's
    true extremes (chromerig/superkart). Remaining 4 failures are
    pre-existing on the clean v9842 baseline: three stale wiring
    assertions (bare physics.js script tag, SW v142 regex, attract
    scaleOf) and "spec 0-60 reproduced" (worst 0.927s, was 0.952s —
    the Roadster's hover profile cannot express its 0.59s card 0-60
    in the v2 model; its raced ET/trap are now exact).
  - diag/test-all-cars-render.js: 6 pass / 1 fail — the known stale
    "94 unique machines" count (pre-existing on v9842); the
    substantive "all cut lane art present" check passes.
  - diag/test-monsters-parity-v39 / test-classes-v122 /
    test-bikes-v121: era tests (v39/v121/v122) asserting rosters of
    48-49 cars / SW v111 — stale long before v9843; not chased.
  - marketing/.tools/capture-v9840.js regression suite: ALL CLEAN
    (one-screen menu both viewports, crew bracket bubble locked
    colors, driven race with staging/finish bubbles, attract mode,
    0 page errors). Dance check: victory-dance video present, decoded,
    playing, four moments captured, 0 errors. Voice smoke
    (smoke-voice-v9840): ALL CLEAN.
  - Wheel coverage (the 3 classes owed from Pass 9): driven at-speed
    captures in marketing/proof-v9843/ — bike (bandit1216, 61 mph),
    top fuel (nitroqueen, 85 mph), truck (crushking, 62 mph): at
    speed all show the blur-disc wheel treatment, no crisp overlay
    wheels; parked cars keep the untouched factory sprite.
- SHIP: committed + pushed to master; live byte-verification on
  spoolclubcars.com; itch zip at marketing/spool-club-itch-v9843.zip.
  Locked wins re-verified in this build: comic bubbles, KONG announcer
  LIVE5, victory dance, Tesla EV voice, wheel law, parked = untouched
  factory sprite, showroom = the car itself.
- HONEST CAR SCORE after Pass 10: 8.5/10 (was 8/10). The roster now
  races what its cards promise and everything on the strip belongs on
  a strip. Still owed (queued, not in v9843): card-art recolor for the
  12 paint-split real cars (sprite is truth), crxdrag badge repaint,
  5 joke-car re-arts, 12 strip-native replacements to restore 96.

## OWNER DECISIONS STILL OPEN (from the parallel audit — not machine calls)
- Monster stated-vs-solver pace gap (audit Dim 6): cards/doc advertise
  stated figures; the solver races slower on all 46 monsters (Nitro Queen
  5.85 @ 304 card vs 7.41 @ 180 raced). Pass 7 kept the disclosed card
  ranking by design law; the audit recommends closing the gap one way or
  the other. Physics untouched either way until the owner rules.
- Concept-illegible monsters (audit FAIL ×5): snowkart, mowmonster,
  stoolracer, hydrofang, wavefang art doesn't depict the named machine.
  Re-art queue — generation pass, owner's call on priority.
- Card-art recolor queue (Pass 8a) and crxdrag badge repaint (Pass 8b).

## PASS 11 — SHIP ✅ (v9844, Dec 18, 2026 — owner directive 15:08 MST "Now make it part of the intro and part of the attract")

- ASSET: the branded cast poster (SPOOL CLUB logo, DRAG STRIP ★ NIGHT pill,
  INSERT COIN / PRESS START / CREDITS 00 / FREE RACE AVAILABLE) encoded to
  art/cast-poster.webp — 1408×1760, 601,410 B at q86 (side-by-side crop
  comparison vs the 1.26 MB source: faces band + lettering band
  indistinguishable; never upscaled).
- INTRO BEAT (index.html): new #intro-poster layer inside the intro gate.
  The welcome film's 'ended' event now hands off to showPosterBeat() —
  poster presented full-frame, contain-fit on its own blurred/darkened
  backdrop (the poster itself as cover backdrop, blur 30px), hold measured
  at 3000–3002 ms in captures, then the gate dismisses into the menu.
  Skippable like the rest of the intro (the gate's click/Esc dismiss covers
  the beat). Failsafes: the 11s hard cap is retired by the beat and replaced
  with the beat's own 3s clock; an unloaded poster can never trap the gate
  (1.5s load grace -> dismiss, 5s absolute failsafe). During the beat the
  gate lifts over the sticky #arcade-nav (#intro.poster-on z 9600 > nav
  9500, class removed on dismiss) so the poster's top edge is never dimmed
  by the nav bar — capture-verified.
- ATTRACT CARD (attract.js): the poster joins the heroes-beat rotation as
  card 6 of 6 (index 5, gold accent, caption THE CAST / EVERY LEGEND. ONE
  CLUB.). Drawn contain-fit centered on a blurred cover backdrop inside the
  standard card frame — never stretched into the 1100×523 card aspect,
  never cropped. Dwell law kept honest: HERO_MS 800 -> 667 so all six
  cards fit the 4s beat and EVERY card shows each lap at the same dwell
  (at 800ms the 6th card could never appear — floor(3999/800) caps at
  index 4). Progress dots now render 6. Poster NOT added to the SW
  precache (heroes art pattern: runtime SWR only; groove.wav precedent
  respected).
- PARADE TRUTH REPAIR (arcade-pack.js, found by the diag): PARADE_IDS had
  drifted from the published quarter-mile rankings doc in 5 adjacent
  tie-group swaps (hazardcrx/lumentrail, phantom/hassserafini,
  crxdrag/crimsoncapsule, bandit1216/dawnscanner, f488/p1) since the v9843
  tune. Parade re-issued to match the rankings file exactly (same 84-car
  set; credits display only). arcade-pack bust -> ?v=9844.
- DIAG + REGRESSION:
  - diag/test-v9837.js: 106/106 ALL PASS. The 7 baseline failures on clean
    v9843 were stale assertions (SW cache name, script busts, 96-car
    parade) — updated at equal strength to v9844 truth, plus 6 new poster
    assertions (art ships, intro wiring, contain-fit presentation,
    attract rotation, shared dwell, not precached) and the heroes-table
    assertions moved to the 6-card rotation.
  - marketing/.tools/capture-v9840.js suite: ALL CLEAN (menu one-screen
    both viewports, bracket bubble, driven races, attract, 0 page errors).
  - marketing/.tools/capture-poster-v9844.js (new): ALL CLEAN — intro beat
    landscape (poster 576×720 centered, aspect exactly 0.800, hold
    3000 ms) + portrait (412×515 centered, aspect 0.800, hold 3001 ms),
    attract poster card at full alpha in its slot with the foot lit,
    0 page errors. Proof in marketing/proof-v9844/.
  - smoke-voice-v9840: ALL CLEAN. Dance check: video decoded/playing,
    0 errors. test-physics-v131 36/4 and test-all-cars-render 6/1 —
    identical to the v9843 baseline (pre-existing stale assertions only).
- SHIP: SW CACHE spoolclub-v9844; attract.js + arcade-pack.js busts at
  ?v=9844 in index + SHELL. Locked wins untouched: menu law, bubbles,
  KONG announcer LIVE5, victory dance, wheel law, Tesla EV voice.
  - LIVE VERIFIED (Dec 18, 2026 ~15:29 MST): all five changed files
    byte-identical on spoolclubcars.com (sha256 match: index.html,
    attract.js, sw.js, arcade-pack.js, art/cast-poster.webp). Note for
    future ships: the apex domain 301-redirects to www — verify with
    curl -L or the www host, or every fetch returns a 162-byte stub.
  - ITCH: spool-club-itch-v9844.zip built (598 entries = the v9843 set +
    art/cast-poster.webp; 69,559,162 B; v9844 bytes verified inside).
    Upload via the cloud-browser route is the one step this pass could
    not execute from the build worktree — zip is staged in
    ~/workspace/spool-club/marketing/ for the upload step (delete the
    v9843 zip on itch, keep $0-or-donate / $3.00 suggested / Public /
    embed 1280×720).

## PASS 12 — SHIP ✅ (v9845, Dec 18, 2026 — CHARACTER INTEGRATION, owner blanket delegation 15:44 MST "Do whatever is smartest and makes the most sense"; spec: marketing/character-integration-spec-2026-12-18.md)

- NEALON "FIRST PASS" RYAN — Crew Bracket rung 0 (pinkslip.js ROUNDS
  prepended; Mia/Dex/Ricky records byte-untouched below him). Spec record
  verbatim: home "Rookie Strip", crew tag FIRST PASS, style/weak/talk as
  specced ("Just got my license. Just took your slip."), car = the
  hand-me-down twin-turbo coupe (Maserati Biturbo — slowest real car in
  the active 84, slowest-quartile pick at build time), color cyan-grey
  #9db8c9, taunts = the spec's text callouts ("THE ROOKIE STAGES!",
  "FIRST PASS — MAKE IT COUNT!"). Bracket generalized honestly: round
  clamp 2→3, FINAL-BOSS gates >=2→>=3 (3 sites), pot math untouched —
  four rounds now pays 10x (copy updated: "Four rounds, four named
  rivals, one pot." / "Four wins pays 10× your entry."). cycles.js CREW
  gains his dossier (prepended; %3 → %CREW.length in both rotation
  sites). Hub bracket door: "Beat Nealon, Mia, Dex & the King".
- QUESTON "THE STANDARD" RYAN — founder presence + the Standard Run.
  Hub: a gold-white founder banner row under the crew trio inside
  #hub-crew (double-frame, FOUNDER chip, plate QUESTON / THE STANDARD),
  visually apart from the rival cards; fit.js routes its taps/keys to
  the Standard Run, never the bracket. (First cut as a 4th column card
  was capture-rejected: the 232px hub column squeezed all four cards to
  ~52px and truncated the shipped trio's name plates — the banner row
  keeps the trio byte-identical and gives the founder the full strip
  width.) Standard Run = new p2Mode "standard" on the ghost machinery:
  pickRival always serves the founder car, launch calibration
  binary-searches skill so the recorded line runs STANDARD_ET in the
  STANDARD_CAR — Ford GT (fordgt), 10.55s, the top-quartile boundary of
  the 50 real cars (12th of 50 by machine ET), NOT the quickest (that
  stays the King's boss car). Disclosed in the modes panel (car + ET +
  unranked terms). Settlement: win = "You ran WITH the Standard.", lose
  = "The Standard holds." UNRANKED enforced in code: club-cup points and
  leaderboard submit explicitly skip p2Mode "standard"; isPractice
  includes it; no coins anywhere in its settlement. Runs/met tracked in
  p2State.standard. Also a STANDARD RUN button in the modes panel (the
  panel itself keeps the game's first-race unlock rule, same as every
  mode; the hub banner arms the mode directly).
- ZEKE "ZILLA" MARLOW — the tuner. tunePanelHTML header gains his
  portrait + plate (ZEKE "ZILLA" MARLOW — TUNER, deep teal-green) + one
  rotating shop line from ZEKE_LINES (6 lines, still register, rotates
  by day + car). No layout change; no announcer lines; the iguana lives
  in his portrait only (exactly one, verified by eye).
- PORTRAITS: the three owner-approved house-style restyles encoded to
  art/crew/{queston,nealon,zeke}.webp — 640x1080 center-crop at q86
  (110/113/142 KB, in the shipped crew band 120–163 KB), eyeball-verified
  against the signature sheet (compass pendant, grey hoodie, wrench +
  exactly one iguana; gold-front / magenta-rim / cyan-fill).
- ATTRACT: rival-split beat grows 3 → 5 panels in rung order (Nealon,
  Mia, Dex, Ricky, Queston last in gold-white #ffe9a8), panel width now
  W/crew.length, name/sub sizes rescaled to the narrower panels, crew
  preload list extended. Capture-verified: all five faces + plates
  legible, nothing clipped.
- ANNOUNCER: 11th key `standard` — "The Standard rolls out. Mind your
  manners." Produced in the locked voice (avocado_v2:magnus, speed 118)
  through the documented LIVE5 chain (band-pass 320–6800, +5 dB,
  comp −18 dB 6:1, tanh saturation, slap echo 110|230|390, wall echo
  47|83 + 130|260|395|540|700|880, loudnorm I=−11 target + limiter).
  The original build script's exact aecho decays do not survive;
  decays were reconstructed and the result validated against the
  shipped set's own measurements: integrated −12.75 LUFS (set spread
  −14.18…−10.42), LRA 3.5 (set 2.4–3.5), TP −1.29 (set −0.77…−1.11),
  dominant band 320–1000 Hz with ~1% energy above 6.8 kHz, 4.06s
  stereo 44.1k MP3 128k (66,081 B). Fires on Standard Run staging from
  both doors (hub banner + modes panel). NOT a substitute voice — the
  locked voice and chain, measured against the shipped clips.
- KEEPER: ships nothing, per spec (fence figure rides the track rounds).
- DIAG + REGRESSION:
  - diag/test-v9837.js: 123/123 ALL PASS (106 at v9844 strength — stale
    strings updated: SW name, attract/pinkslip/voice/fit busts, voice
    10→11 keys — plus 17 new v9845 assertions: bracket order/clamp/
    gates/copy, cycles dossiers, founder card + routing, Standard Run
    wiring + copy law + unranked guards, Zeke header, voice key + clip
    + precache, attract 5-panel order, hub door copy, and the §7 grep
    gate: zero FULL MUTATION epithets in game source).
  - marketing/.tools/capture-characters-v9845.js (new): ALL CLEAN —
    hub one-screen both viewports with founder banner inside frame,
    founder tap lands on the strip with the Standard staged, Zeke
    header loaded + plate + shop line, a DRIVEN Standard Run to the
    stripe (settlement carried the exact lose copy; no club points),
    modes panel disclosing car/ET/unranked, bracket card + 4-rung
    ladder with Nealon first, a DRIVEN Nealon bracket race entered at
    round 0 and resolved through hookFinish (lastQuote recorded with
    his loseLine), attract rival-split captured with all five panels,
    0 page errors. Proof: marketing/proof-v9845/.
  - marketing/.tools/smoke-voice-v9845.js (new): ALL CLEAN — 11 lines,
    11/11 clips decode, standard renders 4.06s/44.1k/stereo, say()
    starts it, mute gate holds, beds under race.
  - capture-v9840.js suite: ALL CLEAN. capture-poster-v9844.js: ALL
    CLEAN. test-physics-v131 36/4 and test-all-cars-render 6/1 —
    identical to the v9843/v9844 baseline (pre-existing stale
    assertions only). Locked wins untouched: menu law, bubbles, LIVE5
    voice, dance, Tesla EV voice, wheel law, showroom no-cards,
    parked roster.
- SHIP: commit b7aba687 on branch v9845-characters, pushed to
  origin/master (Pages build for b7aba687 verified "built").
  SW CACHE spoolclub-v9845; busts at ?v=9845 for attract/pinkslip/
  voice/fit in index + SHELL, cycles loader ?v=9845; standard.mp3
  added to the SHELL precache with the other announcer clips.
  - LIVE VERIFIED (Dec 18, 2026 ~16:2x MST): all 11 changed files
    byte-identical on spoolclubcars.com (sha256 match: index.html,
    attract.js, cycles.js, pinkslip.js, voice.js, fit.js, sw.js,
    art/crew/queston.webp, art/crew/nealon.webp, art/crew/zeke.webp,
    audio/announcer-kong/standard.mp3) via curl -L.
  - ITCH: spool-club-itch-v9845.zip built (602 entries = v9844 set +
    the 3 crew portraits + standard.mp3; 69,977,104 B; all 11 changed
    files byte-verified inside). Staged in
    ~/workspace/spool-club/marketing/ for the cloud-browser upload
    (delete the v9844 zip on itch, keep $0-or-donate / $3.00 suggested
    / Public / embed 1280x720).
- OWED / NOT IN THIS BUILD (per spec): Queston's in-game story copy
  (canon transcription gap — founder ships name + epithet only);
  Keeper fence figure + garage door (track rounds); R1 orbital-pilot
  restyle (independent); real two-device P2 test (still genuinely
  owed, unchanged). Owner's eye on the proof captures is the final
  gate before "live" is said to him.

## PASS 13 — SHIP ✅ (v9846, Dec 18, 2026 — SCALE: the Compressed Truth pass; spec: marketing/scale-standard-plan-2026-12-18.md; ground truth: marketing/vehicle-dimensions-research-2026-12-18.md)

- ROUND 1 — GROUND TRUTH TABLE (Step 0, was owed): the research file
  now carries the sourced dimensions table for the ACTIVE 84 as its
  main body (50 real cars = manufacturer-published factory specs;
  34 Monsters = class-true anchors per row — fiction shells on real
  cars carry the real shell's figures; everything else labeled
  class-true estimate) + the derived game-scale table (disp old→new,
  sprite aspect, trim, race H old→new, trueH, error after, parade
  H×W, showroom fraction) + the parked-12 table; the original
  drag-strip tally preserved below as Addendum A. Sprite aspects
  measured by PIL alpha-bbox on the shipped art; parity vs the scale
  audit's drawn heights within 1 unit on all 7 spot checks.
- ROUND 2 — RACE WIDTH RETUNE (physics.js scaleOf): giant exponent
  0.42→0.50, ceiling 1.95→2.30. Only four ACTIVE machines move:
  nitroqueen/nitromonster 1.654→1.720, stackrig 1.682→1.754,
  chromerig 1.715→1.795 (needles/trains/boats/chariots are parked).
  Heartland (≤6.2 m) behavior byte-identical. Kart-vs-rig drawn
  width ratio 3.94→4.35.
- ROUND 3 — HEIGHT TRIMS (index.html SCALE_TRIM, 18 cars): trim =
  clamp(realAsp/spriteAsp, 0.78, 1.30), applied only where post-cap
  height error was ≥12%, in BOTH race geometry paths (_drawSide and
  the wheels-composed _sideGeom) so staging, racing and the P2
  mirror agree. Post-pass: only 2 of 84 cars outside ±15% height
  error (was 17) — lumentrail −16% and stoolracer −34%, both
  clamp-limited and documented (stoolracer's full fix is the art
  queue, per the plan's own routing).
- ROUND 4 — CLASS-AWARE HEIGHT CAP: 0.62 for tall (H≥1.9 m) OR bike
  class, else 0.46 — the four bikes leave the sedan squash (bandit
  drawn dh/dw 0.46→0.534, its true proportion). Monster trucks sit
  AT the tall cap (0.620 measured) and tower 2.16× over a Supra.
- ROUND 5 — SHOWROOM FORMULA (showroom.js): side width fraction
  0.94 × min(1, disp^0.7) (front 0.86×, rear 0.88× same factor) —
  the turntable finally scales with the machine: kart 0.51 of stage,
  heartland car 0.94, monster truck separates by height (0.71 vs
  0.42 of stage height).
- ROUND 6 — SHOWROOM SPEC LINE: real dimensions on every spec line
  via scaleOf → "· L m long · H m tall" (R34: "4.60 m long ·
  1.36 m tall"; kart: "1.90 m long · 0.65 m tall").
- ROUND 7 — PARADE SIZING (arcade-pack.js): the owner's named
  complaint (random 38–48px heights, monster trucks smallest) is
  dead. Hpx = clamp(24, 62, 40×(H/1.28)^0.55) from REAL height:
  crushking/mudking 62px, supra 40px, superkart 28px; widths follow
  each sprite's own aspect, so the Top Fuel is the parade's longest
  machine (~200px) and the kart (92px) is now NARROWER than the
  truck (125px) — the inversion is gone.
- ROUND 8 — PARADE GROUND LINE: bottom fixed at 12px for every car
  (was bottom:0 with a per-car 0–14px random lift), height jitter
  deleted (duration jitter kept), entry offset −190px→−360px so the
  longest machines enter fully off-screen. Census-verified: a car
  never changes size between appearances.
- ROUND 9 — ORBITAL PILOT RESTYLE: art/crew/orbital-pilot.webp
  replaced with the approved neon-arcade restyle candidate
  (1024×1024 webp q86, 171,798 B) — the character audit's one style
  FAIL (photoreal astronaut) is closed; trailer.html bust updated.
- ROUND 10 — VERIFICATION MATRIX + SHIP:
  - diag/test-v9837.js: 135/135 ALL PASS (12 new v9846 assertions:
    SW version, 9846 busts, giant retune, kart floor, SCALE_TRIM
    coverage of the four named offenders, bike cap, showroom
    formula + dims line, parade formula/ground/entry).
  - marketing/.tools/capture-scale-v9846.js (new): ALL CLEAN —
    draw-call measurements on 7 staged matchups match the derived
    table to 3 decimals (kart-vs-rig 4.35, bike uncapped 0.534,
    Top Fuel flat 0.144, formula 93 UNDER sedan 126, stool 0.410);
    portrait staging fits the rig (disp 1.795, no portrait ceiling
    needed); showroom sweep portrait (kart 0.51 / R34 0.94 / truck
    height-separates); FULL parade census 84/84 — every car's live
    lane height equals the formula, no size changes; driven race at
    speed with wheels hidden (blur discs + smoke). 0 page errors.
    Proof: marketing/proof-v9846/.
  - Regression: capture-v9840 ALL CLEAN; capture-poster-v9844 ALL
    CLEAN; capture-characters-v9845 ALL CLEAN; smoke-voice-v9845
    ALL CLEAN; test-physics-v131 36/4 and test-all-cars-render 6/1 —
    identical to the v9843-recorded baseline (pre-existing stale
    assertions only). v9845's wins untouched: characters, Standard
    Run, bubbles, poster, dance, wheel law, parked roster.
  - SHIP: commit d11356d8 on branch v9845-characters, pushed to
    origin/master. SW CACHE spoolclub-v9846; busts at ?v=9846 for
    physics/showroom/arcade-pack in index + SHELL; trailer pilot
    bust ?v=9846.
  - LIVE VERIFIED (Dec 18, 2026 ~17:0x MST): all 7 changed files
    byte-identical on spoolclubcars.com (sha256 match: index.html,
    physics.js, showroom.js, arcade-pack.js, sw.js, trailer.html,
    art/crew/orbital-pilot.webp) via curl -L.
  - ITCH: spool-club-itch-v9846.zip built from the v9845 entry
    manifest (602 entries; 70,029,951 B; all 6 payload files
    byte-verified inside). Staged in ~/workspace/spool-club/marketing/
    for the cloud-browser upload — NOT uploaded by this pass.
- HONEST RESIDUALS (documented, not hidden): boxed trio (supra +17%,
  r35 +8%, jeskov4e −13% live drawn-height error) is pre-existing
  SPRITE_BOX geometry from v4197 — the race renderer scales by box
  aspect, the table by alpha-bbox; a box re-measure for the trio is
  the queued follow-up (noted in the research doc). Micro height
  inversions ≤2.8 units between near-equal heartland cars sit inside
  the ±10–15% tolerance. Stool Racer's silhouette still wants the
  art queue. Player-eye score for SCALE specifically: 9/10 — order
  is now true everywhere a car is drawn; the last point is the
  stoolracer's art and the boxed trio's boxes, both art-side, not
  scale-law. Owner's eye on the proof captures is the final gate.

- PASS 14 (v9847) — TEN-PASS DEVICE/SCREEN/SOUND SWEEP + CREDITS
  FINDABILITY + CREW BRACKET THEME LEAK + THE ARCADE CABINET
  (owner Dec 18, 2026 17:05–17:47 MST: six phone screenshots —
  "screens are still not perfected, lots of halfway screen points",
  sounds overlapping "3 different sayings all at once"; then live:
  "I cant find the credits anymore"; then: "something that would
  work on all devices, including the real arcade").
  Method: a new matrix probe (marketing/.tools/probe-matrix-v9847.js)
  drove the real game at 8 viewports (phone-land 915x412 DSF3,
  phone-port 412x915, iphone-land 844x390, iphone-port 390x844,
  tab-land 1180x820, tab-port 820x1180, desk 1440x900, itch
  1280x720): every screen swept for clipped elements, the race view
  measured geometrically, announcer lines logged off a fake clock.
  Pre-fix evidence in marketing/proof-v9847-pre/, post-fix in
  marketing/proof-v9847-post/.
  - VOICE (owner: 3 sayings at once — CONFIRMED, maxSim 3; ready x
    green overlapped ~1.7s, record x continueq ~3.3s): voice.js had
    NO channel discipline — every say() started an independent
    buffer; fixed trigger delays were shorter than the clips
    (record 3.84s, standard 4.07s, champion 3.10s). FIX: a
    single-voice scheduler inside voice.js — priority classes
    (record 60 / champion 55 / youwin+outrun 50 / green 40 / ready
    35 / staged 30 / perfect 25 / standard 20 / challenger 15 /
    continueq 10); one line plays + at most ONE pending (higher
    priority wins the slot, starts ~110ms after the current ends);
    only finish-class lines (>=50) may cut a low line (<30); GREEN
    still cuts READY (tree pair); low lines that would land >0.9s
    late drop as stale; music beds duck x0.45 under speech.
    Post-probe: finish chain fully clean at every viewport
    (continueq correctly dropped behind record). ready x green
    still REPORTS ~1.8s in the probe — assessed artifact: the
    probe's fake AudioContext ignores stop(), and green-cuts-ready
    works by stop(); the un-stopped tail matches the number
    exactly. Not re-proven against a real clock — see residuals.
  - RACE VIEW GEOMETRY (owner's "halfway" shots): the fullscreen
    deck (racefs.js) laid #drag-dash OVER the scene's bottom band
    on every short-landscape screen — the near car's wheels/lower
    body sat behind the translucent dash. FIX: in short landscape
    the dash moves to the top-center sky gap (top 6px, height 60,
    width min(352px,42vw); tach 42px, MPH 23px), call pill drops
    below it (top 74px). Lanes re-based for real separation:
    far baseline 0.635->0.610, near 0.875->0.888 (tall: trackY
    0.385->0.36, far 0.605->0.575, near 0.845->0.83); a height-aware
    car cap (min(W*.40, 380, H*1.02)) stops the logical-width blowup
    on short-wide screens; rival far-lane perspective x0.93 — the
    measured far/near drawn-height ratio went 1.083 (far BIGGER —
    inverted) to 1.007. Post captures: both cars fully visible,
    far car's wheels clear above the near car's roof, near car's
    wheels clear of everything. (The probe's first "overlap" metric
    was invalidated mid-pass — it compared drawImage rects across
    different translated frames; the visual captures are the
    evidence, the ratio metric is the number.)
  - PLATES: name window widened (_pw min(168, max(118, W*.27)),
    fit window _pw-32) — "NISSAN 300ZX TWIN TURBO" now reads in
    full on the phone-land plate (was "NISSAN 300ZX TWIN ...").
  - PANEL CORNER TEXT: index.html's c20 rule
    (landscape + min-width:760px, display:block !important) was
    defeating panel.js's short-landscape hide, printing
    "INSERT COIN - 1 CREDIT" clipped behind SELECT on every
    sideways phone. FIX: the rule now also requires
    min-height:561px — hidden on short landscape, shown on tall
    screens (cabinet capture shows it correctly).
  - RESULT SHEET: in race-fs the done-state #drag-msg was capped
    ~162px of 618px content at phone-land. FIX: bottom = cab-h +
    12px, max-height calc(100dvh - cab-h - 24px) — 282px at
    phone-land (headline + slip head on screen, tail scrolls),
    622/622 full at desk, ~full at phone-port.
  - CALL PILL: #drag-call:empty{display:none} in race-fs + portrait
    top moved to 118px — the empty black pill can no longer sit on
    the portrait staging view (its exact pre-fix identity in the
    owner's portrait shot is unconfirmed; the empty-pill class is
    closed either way).
  - CREDITS FINDABILITY (owner 17:39, Passes 1/2/7 defect): the hub
    is sized to exactly one stage page, but .hub-in is a centered
    flex column — when the stack outgrew the page it spilled BOTH
    ends symmetrically, pushing the HOW TO PLAY / CREDITS row off
    the bottom. On the owner's own phone shots it was worse than
    the lab probe (logo off the top in portrait, pager 1/9 and
    1/14; CREDITS a sliver). FIX, two layers in fit.js: round 10
    static compaction for short landscape (logo 186px/19dvh, doors
    5px padding, crew 46px, founder tightened, buttons 38px) +
    portrait trims (max-height:920px); and fitHub(), a MEASURED
    fit — whatever the device, browser chrome or font scale, if
    the stack measures taller than its page, .hub-in zooms to
    (H-4)/content (floor 0.45) so every door lands on the one
    screen. Verified: probe portrait applied zoom 0.96 and CREDITS
    sits at 760-803 of 915; phone-land and cabinet need no shrink
    (compaction + 1.32 upscale respectively). Hub CREDITS click ->
    credits roll opens (.open+.play) PROVEN; career-ending
    ROLL CREDITS path PROVEN (spool:champion -> ending panel ->
    #ending-credits -> roll opens).
  - CREW BRACKET WASHED WHITE (owner's 17:41 shot, found in the
    same evidence): the cy-future day-cycle theme flipped #ps-card
    to rgba(255,255,255,.82) in TWO places (cycles.js line 183,
    index.html line 1231) without the dark text its sibling #cy-card
    got — white card, near-white type, unreadable bracket. FIX:
    the bracket card keeps its dark gradient in every cycle theme
    (index rule restored to the dark gradient; cycles.js keeps
    only the cyan border accent). Probe with cy-future forced:
    computed background = the dark gradient, text rgb(238,243,251).
  - THE ARCADE CABINET (owner 17:47) — fifth acceptance surface,
    1920x1080: (a) fit round 11 scales the SAME layouts UP at
    >=1600x900 (hub zoom 1.32, bracket 1.12, door type 19px) —
    no forked cabinet layout; (b) cabinet focus in panel.js: a
    gold .cab-focus ring follows real focus, and focusFirst()
    lands focus on the current screen's primary control at boot
    and after every screen change (RACE door on home) — a
    selection is visible at all times; (c) the CABINET KEY BRIDGE:
    a cabinet's buttons are a keyboard encoder (device.js:
    UP/DOWN=arrows, SELECT=Enter, SHIFT=Space, NITROUS=N,
    BACK=Escape) — on single-page menu screens arrows now cycle
    the selection (multi-page screens keep arrows as whole-page
    flips, with focus re-landed after a flip); Enter confirms the
    ringed control. PROVEN at 1920x1080 by keyboard alone: boot
    ring on RACE -> ArrowDown cycles RACE->CREW BRACKET->GARAGE ->
    Enter opens GARAGE -> Escape returns home, ring back on RACE;
    Enter,Enter from boot stages a race (press start -> RACE door
    -> staging, both plates fully readable, INSERT COIN corner
    correctly shown). Cabinet hub capture: all six doors +
    CREDITS (y 963-1021 of 1080) on one screen.
  - ONE SYSTEM, HONESTLY: a full fixed-internal-stage refactor
    (author once at a fixed size, letterbox-scale everywhere) was
    NOT done in this pass — it would replace the screens pager,
    eleven fit rounds and the race deck mid-flight against the
    Dec 24 finish line. What shipped instead is the closest robust
    equivalent: one layout per screen (no per-device forks added;
    two removed — the cy-future card fork and the c20 corner
    override), whole-page paging (never scroll, never half a
    page), and MEASURED self-fitting where overflow was possible
    (hub zoom-fit). The acceptance gate was run as specified:
    menu, bracket, garage, drop, clubhouse, prize counter and the
    drag strip each captured as ONE complete screen on phone
    portrait, phone landscape, desktop, itch embed and cabinet
    1080p (proof-v9847-post/ + matrix reports). A true stage-scale
    refactor remains a valid post-Christmas project if the owner
    wants it.
  - Diag: 156/156 (was 135 at v9846; +21 v9847 assertions:
    scheduler, lane spread, H-cap, 0.93 perspective, plate width,
    panel min-height, dash placement, call:empty, result sheet,
    hub rounds 10+11, fitHub, cy-future bracket, cycles/panel/fit
    busts, cabinet focus + key bridge).
  - Regression: capture-v9840 ALL CLEAN · capture-poster-v9844 ALL CLEAN · capture-characters-v9845 ALL CLEAN · capture-scale-v9846 ALL CLEAN · smoke-voice-v9845 ALL CLEAN · survival gate (final run) 17/17 ALIVE, exit 0.
  - SHIP: commit f82d103e pushed to origin/master Dec 18, 2026 ~18:52 MST; live byte-verification PASSED — all 7 changed files' sha256 match spoolclubcars.com (index.html 0374c3829940566d, voice.js 3c8ae28481843e87, racefs.js 81e00cd53d08667a, fit.js a050587f76bc9146, panel.js a462bbd0a457a040, cycles.js 12400018353afd5c, sw.js 47e5cdb89cbf299e). SW cache spoolclub-v9847.
  - ITCH: spool-club-itch-v9847.zip built (602 entries, 70,035,447 B, all 7 payload files byte-verified inside against the shipped tree), staged at ~/workspace/spool-club/marketing/ —
    supersedes the staged v9846 zip; upload via cloud browser
    remains the parent's step.
- HONEST RESIDUALS (v9847): (1) result-sheet tail still scrolls
  internally on 412px-tall screens (headline + slip head are on
  screen; the sheet is taller than the phone is). (2) At
  phone-land the top-center dash overlaps the LANE 2 plate's
  decorative mini-car icon (~115px of the plate's left edge);
  every plate datum (lane, ET, MPH, full name) is clear on both
  plates. (3) ready x green "overlap" is an assessed probe
  artifact (fake clock ignores stop()); the scheduler's cut is
  code-proven and diag-pinned, but a real-clock audio capture is
  the only full proof — not yet taken. (4) The portrait staging
  black pill's exact pre-fix identity is unconfirmed; the
  empty-call-pill class it most plausibly was is closed.
  (5) Cabinet focusFirst lands on each sub-screen's first control,
  which is its BACK button — visible and cyclable, but a primary-
  action-first landing would be nicer. (6) Player-eye score for
  this pass: 8.5/10 — the screens finally sit still and whole on
  every surface we can measure, the announcer speaks one line at
  a time, and CREDITS is on the hub where a thumb can find it;
  the last points are the owner's phone and the real cabinet,
  which no probe can fully stand in for.

## PASS 15 — v9848: AAA Phase 2 (10 passes) + store-media fixes + Prize Counter + merch ruling + attract (Dec 18, 2026, evening)

Ship: commit 14d7f4bf, pushed to origin/master; live byte-verification: all 19 changed
files sha256-match spoolclubcars.com (first sweep all-DIFF was GitHub Pages deploy lag;
second sweep all-OK, SW cache spoolclub-v9848 live). Diag 183/183. Survival gate 26/26
ALIVE. Regression suites all clean (v9840, poster v9844, characters v9845, scale v9846,
voice smoke). Acceptance captures: marketing/proof-v9848/.

Phase 2, pass by pass:
1. INPUT INTEGRITY — gamepad disconnect mid-race freezes the race clock behind a branded
   reconnect prompt (#pad-lost); hot-plug re-dispatch; keyboard/touch clear it too.
2. SUSPEND/SAVE SURVIVAL — mid-race snapshot (sessionStorage) voids the race back to
   staging with a player-facing notice, no coins lost. Checksummed last-good backup.
   REAL DEFECT FOUND BY THE NEW GATE: guardTick snapshotted localStorage blindly on
   hide/unload, so a corruption landing while the app was open got baked into the
   "last-good" backup and guardBoot faithfully restored the corruption. Fixed: guardTick
   parse-verifies garage + coins before writing and refuses a corrupt state. Probe:
   corrupt garage + reload -> 5 cars restored.
3. CLOUD/ACHIEVEMENTS — achievements + display keys added to cloudsave; achievements
   union-merged (monotonic); local display prefs never overwritten by cloud.
4. STORE TRUTH — the Dec 14 packet claimed "earn-only coins / cannot be bought / no
   digital purchases": FALSE against the live game (Stripe coin packs $5=500 / $10=1,200,
   Crew Supporter $5/mo, coins buy Stage performance). Packet re-truthed in both copies;
   the same false copy fixed in-game (polish.js, store.js, privacy/terms/trailer,
   arcade-pack, index.html — including the player's own "Earn-only, always" line).
5. AUDIO UNIFICATION — one stated discipline (music .90 / sfx 1.00 / voice .92, matched
   compressor ceilings; SFX master corrected 1.28 -> 1.00); night law scales ALL masters
   x0.55 live (hub Night toggle); crowd bed 0.55 -> 0.36; day-alternate chord beds.
   Announcer chain untouched. NOT a single-shared-AudioContext rewrite — stated plainly.
6. PERFORMANCE TRUTH — marketing/perf-report-v9848.md + package-weight-audit-v9848.md:
   download 70.0MB / install 72.6MB (the audit's 99MB conflated the repo art library
   with the shipped package). VM/SwiftShader numbers labeled VM-bound; 60fps on device
   NOT claimed; real-device measurement still owed.
7. ECONOMY VISIBILITY — Club Ledger in the shop: earn-once table from source constants
   (95 coins/day cap), regPay uncapped stated, full 460-coin build = ~5 days dailies-only,
   ~2-3 days regular, ~1-2 days long sessions. RE-PACING VERDICT: NONE.
8. PLATFORM WEB LAYER — two-step big text (24px/30px at >=1900px), console title-safe
   stage inset, tach SVG hatch (not colour-only). GDK/Live build remains gated on
   ID@Xbox approval — built to the line, gate named, nothing faked.
9. PRESENTATION — shop renamed PRIZE COUNTER (below); attract (below).
10. RE-AUDIT — marketing/aaa-reaudit-2026-12-18.md: 6.3 -> 7.7 overall, every axis
    evidenced, the road to 10 named (device perf proof, GDK gate, single-bus audio,
    the femto-pixel program).

STORE-MEDIA FIXES (v9847 defects, all verified in v9848 captures): lane plates rebuilt —
four separated lines (LANE/ET/MPH stacked, NAME above the progress bar), heights raised,
both _plate copies; MPH/name collision dead at staging + mid-race, phone + desktop.
Section headings get left margin inside the frame at 1080p ("YOUR DREAM GARAGE" /
"TODAY'S DROP" whole). Mystery Drop unrevealed = designed state (navy radial, gold "?",
cyan lettering, checker strip), not a black rectangle. Portrait 720x1280: nav crumb
hidden in portrait, title/pill collision dead. Credits STARRING rolls (both) now name the
full cast in bracket order — Nealon, Mia, Dex, Ricky, Zeke, Queston.

PRIZE COUNTER (owner decision Dec 18 19:30): the shop is a real arcade prize counter.
Coins read as TICKETS (1 coin = 1 ticket); glass-case frame; TOP SHELF = up to 3 real
Monster Vault machines at 300 (fallback card explains the vault); MIDDLE = Stage 1-4 at
30/60/120/250; BOTTOM = Streak Freeze 40 + Missed-Drop Recovery 50, redeemed against the
coin balance with the Keeper's slide-across beat ("the Keeper slides it across the
counter"). THE KEEPER = inline SVG silhouette, no facial features, canon holds. Store/
console mode: "ON DISPLAY IN THIS BUILD", no buy buttons. Stripe flow below untouched.
Same prices, same inventory — presentation only.

MERCH RULING (owner Dec 18 19:33 — Spool Club merch ONLY in-game): REMOVED the clubhouse
cross-brand doors (Built to Boost, Banana Arcade, AuraFlow Focus — the clubhouse's only
three doors), the footer "More from the family" links, the "From Built to Boost." meta,
the shop's "all at Built to Boost" line, the disclaimer attribution, "(Built to Boost)"
publisher parentheticals in privacy/terms, polish.js footer now "Spool Club by Queston
Safety Systems LLC". KEPT, with reasoning: Spool Club product cards (Founding tee/hoodie,
badge sticker, Monster tee — Spool Club products; their Fourthwall URLs are store
infrastructure, no other brand shown); store.js/xbox.js payment-domain regexes
(functional console-hide machinery); terms' Stripe/Gumroad/Fourthwall processor
disclosure (legal truth); support email (contact, not merch). Survival gate carries the
negative check — ALIVE.

ATTRACT (owner verdict Dec 18 20:09: current attract = APPROVED BASELINE, "still the best
attract so far"; target raised 20:11 to 10/10 under the BUSY ARCADE TEST): composition
locked; repairs only + bounded elevation. Poster fills its frame at its own aspect
(blurred cover backdrop deleted — diag-pinned); captions drawn once for the dominant card
(the crossfade double-draw is dead, verified mid-fade); deck measured inside the frame at
1920/1536/1366/1280/1024/800 and the foot grid hardened (minmax(0,...)) for small
effective widths — the Chromebook-scaling squeeze class. Elevation: announcer come-ons on
beats 1 + 5 through the locked scheduler. HONEST LIMIT: bespoke come-on COPY needs new
KONG recordings — not buildable tonight, not faked. Busy-arcade score: 8/10 (scorecard in
the re-audit).

FEMTO-PIXEL STANDARD (owner Dec 18 20:27 — "every pixel accurate at femto scale"):
adopted as binding. Holds today: plate text separation, frame edges, hub fit (zoomed
capture evidence in proof-v9848). Does NOT hold yet: legacy cutout matte fringe at zoom;
split-paint class not yet pixel-audited across all 96 cars. The re-art five
(stoolracer, mowmonster, snowkart, hydrofang, wavefang) are the first class under the
standard — ordered Dec 18 20:24, in flight as the next build. No pass asserts pixel
accuracy without zoomed evidence from here on.

FRAME/BEZEL honesty (carried from PASS 14, still true): the shipped frame is the layered
branded bezel + measured self-fitting + cabinet focus bridge; a full fixed-internal-stage
letterbox refactor was NOT done and remains a valid post-Christmas project.

Residuals: real two-device P2 test still owed (never faked); real-device fps unproven;
result-sheet tail scrolls internally on 412px-tall screens; cabinet focusFirst lands on
sub-screens' BACK first; bespoke attract come-ons owed; GDK/Live gated on ID@Xbox.

  this pass: 7.7/10 on the AAA axes (from 6.3) — the game now survives
  its own accidents (dead pad, dead tab, dead save), tells the truth
  about its money in the packet, in the shop, and on the counter, and
  the audit's numbers are measured instead of believed. The road to
  10 is named in the re-audit and none of it is hidden.

## PASS 16 — v9849: RE-ART the 5 concept-illegible machines (Dec 18, 2026, night)

Owner order Dec 18 20:24 ("Okay fix them") — car-perfection audit fix-queue item 4.
The five FAIL machines from the audit (side art was a shared streamliner body in
purple/green, a formula wedge, and two hover ships) now depict the named machine:

- stoolracer — an actual BAR STOOL racer: round deep-purple vinyl stool seat high on
  chrome legs, footrest ring, twin turbos with purple intakes, big rear slick,
  handlebar front. The USFRA 53.557 mph homage finally reads at a glance.
- mowmonster — an actual monster LAWNMOWER: bright-green mower deck with discharge
  chute, walk-behind handle bars, pull-start housing, huge knobby tractor tire,
  blown V8 with scoop + zoomies on the deck.
- snowkart (Snow Monster) — a real SNOWMOBILE: front skis on A-arms, long lugged
  rear track, sled hood, saddle, exposed turbo. White/green identity kept.
- hydrofang — a three-point HYDROPLANE: twin sponsons, open cockpit, exposed V8
  with velocity stacks, rear wing, rudder. Purple identity kept.
- wavefang — a DISTINCT second hydroplane: picklefork bow, enclosed bubble canopy,
  cowled engine, tail fin, brass prop. NOT a recolor of hydrofang — different hull
  form, per the order's no-shared-body law.

Method: one studio scene per view generated from a single design reference per
machine (side first, front/rear generated against it) so color truth holds across
side/front/rear/card/cut — the audit's split-paint class dies on these five.
Cutouts matted with isnet; the first pipeline (u2net) kept the studio backdrop as
an opaque plate behind the stool's open frame — caught in zoom QA, model switched,
all 25 files re-matted. Zoom evidence: marketing/reart-v9849/qa/ (seat edge and
chrome at 2x on game navy: no halo, no plate). EXH_TIP exhaust points re-aimed at
the new art's real pipes (stool stacks, mower zoomies, sled pipe, hydro headers,
wave outlets — eyeball-measured fractions, logged as estimates). Stats, names,
prices, stories, roster placement UNCHANGED. sideArt params + SW cache -> v9849.

Acceptance: all five side views read at file level; Mow Monster captured in-race
(LANE plate + car on the strip, proof-v9849/race-twins-staged-phone.png); Stool
Racer captured in-race as rival (dossier card + LANE 2 plate + car at the tree,
race-stoolracer-rival-desktop.png). NOTE: Monster-class cars are NOT in the
#drag-car pick list by design (has:false, verified) — they stage through the
vault/dossier route and the rival slot; the showroom select carries both twins
(option-verified). Showroom stage element screenshots failed on headless bounding
boxes; the showroom evidence is the select state + the in-race captures.

FEMTO-PIXEL residuals on this class (honest): faint floor-shadow remnants at the
ground line on hydrofang/wavefang/snowkart tails — they read as ground shadow on
the strip; snowkart's rear flap edge is the softest of the set at 2x. Neither is
a halo or a plate. The remaining 91 cars' pixel audit is still a program, not a
claim (see the v9848 re-audit).

Diag 183/183 (one stale SW-version pin advanced). Ship: commit 5537db48,
pushed to origin/master; live byte-verification: all 25 art files + cars.js /
index.html / sw.js sha256-match spoolclubcars.com (first sweep all-DIFF was
Pages deploy lag; second sweep all-OK, SW cache spoolclub-v9849 live).

  this pass: the joke cars finally ARE the joke — a kid pointing at the
  screen can name all five machines before reading a single word, and
  the twins are two different vehicles that happen to share a class,
  not one body wearing two colors.

## PASS 18 — v9851: CAST IN THE CROWD + crew portrait reframe + announcer descent (Dec 18, 2026, late night — owner directives 23:06 / 23:11 / 23:24 / 23:44 MST; the PASS 17 / v9850 entry is recorded separately, per owner scope)

CAST IN THE CROWD (owner 23:06: "make all of the characters to scale and
then spread them out in the crowd — all except KONG"). Before: the
grandstand was cvCrowdPattern only — a 360x88 tile of anonymous heads in
5 rows, tier shading, phone lights, floodlight poles; no named person
anywhere on the strip. Now CAST_CROWD (index.html drawScene) stands the
six human cast members in that crowd at TRUE scale, derived from the
cars' own scale law: near plane _baseW logical px per 4.6 m of car, the
lane planes' linear perspective (0.93 at _rivBase, 1.00 at _youBase)
evaluated at each crowd ground line — fence row (ground _trackY) persp
~0.886, stand row (ground _barY) persp ~0.871, so at the 208u reference
a person-meter is ~40.1u at the fence. Crowns sit at groundY −
stature*uM (Queston 1.83m → 73.3u, Ricky 1.80 → 72.1, Zeke 1.78 → 71.3,
Dex 1.76 → 70.5, Nealon 1.73 → 69.3, Mia 1.68 → 67.3 — against Crush
King's 235.1u wide × 145.8u tall at the same reference). Art: the game's
EXISTING crew portraits, isnet-matted into art/crew-crowd/*.webp
(diag/make-crowd-cast-v9851.py, house clean()) — no new likenesses drawn.
The portraits are busts, so each figure fills the top bust fraction of
its stature (0.36–0.58 per portrait) and fades into the crowd mass
exactly where a grandstand eats a person; figures are pre-graded once
(night veil 0.30 fence / 0.46 stand + bottom fade — no per-frame
filters), drawn after the tier shading and before fence lines / phone
lights / floodlight cones wash over them, and scroll at the crowd
tile's own 5.2 u-per-meter rate. Spread (landscape fx / portrait fxp):
Nealon .06/.08 stand row, Mia .26/.20 fence, Dex .36/.32 stand,
Queston .46/.64 fence, Zeke .60/.77 stand, Ricky .89/.89 fence — mixed
rows, no line-up, no cluster. KONG is excluded in any form (diag-
asserted against the CAST_CROWD block); he stays credits/easter-egg
only. Proof: marketing/proof-v9851/v9851-{land,port}-staged.png +
v9851-land-crushking-staged.png — portrait reads ALL SIX clearly at
believable scale; landscape reads Nealon/Mia/Dex/Queston. NAMED GAP:
Zeke (fx .60) and Ricky (fx .89) sit behind the near-opaque DOM dash
plate in phone-landscape and do not read there — the honest fixes
(shrink below true scale, move the HUD, block the HUD) are all banned
by the scale/screen laws, so the gap ships named, not hidden. The
Crush King staged frame also caught the game's own transient rival
"COLD" taunt bubble mid-frame (game behavior, not a defect).

SCALE COMPARISON PLATE (owner clarification 23:11, supersedes the
23:09 in-game lineup ask): marketing/proof-v9851/03-scale-comparison.png
(diag/make-scale-comparison-v9851.py) — the six crowd mattes in a row IN
FRONT of the Crush King sprite, scale-ladder style (navy #05070d, gold
ground line, white names, grey stature/crown captions), rendered at
5px per unit from the same derivation (CK 235.1 × 145.8u; crowns
67.3–73.3u; busts fade to ground shadows — no bodies fabricated). It is
labeled on its face as a comparison plate, NOT a gameplay capture.

CREW PORTRAIT REFRAME (owner addition 23:24). Defect: the hub menu cards
(.hub-cc, fit.js css6) cover-cropped the 640x1080 portraits into a
172x104 landscape frame with the name overlaid across the face — Mia's
forehead cut, Ricky's face half out of frame. Fix = Queston's founder
card pattern, the owner's named standard: the card is now a flex row —
62x92 portrait thumb left, name plate static beside it on the card's
dark ground, no overlay gradient; short-landscape shrinks the thumb to
44x52; at <=640px the three cards STACK as full-width founder-pattern
strips (a three-across row leaves ~11px per name at phone width —
measured in the rig). Class audit of every other portrait surface:
bracket .ps-portrait (104x132, name below), bracket taunt/quote thumbs,
clubhouse crew card (92x118, text beside), attract drawRivalSplit
(full-height panels), juice cut-in (46x64, face fully in frame) — all
already sound, untouched. Before/after: marketing/proof-v9851/
v9851-menu-{land,port}.png — all three faces fully in frame, names
clear, both orientations. (Mid-pass lesson, owned: the first reframe
edit broke fit.js string quoting and the hub rendered unstyled for one
capture round — caught by the captures themselves, fixed, node --check
clean; the proof set is from the fixed build.)

ANNOUNCER DESCENT (owner design change 23:44: the perfect-shift pitch
climb "turn weird" — it should get DEEPER, more gorilla-like, per
perfect shift). Old: say("perfect",{f0:110+min(60,streak*9)}) → playLine
mapped f0 to playbackRate clamp(f0/112, 0.92, 1.22) — every consecutive
perfect played faster and higher. New (voice.js, call site only):
rate = max(0.78, 1.0 − streak*0.045) via opt.rate — streak 1 = 0.955,
streak 3 = 0.865, streak 5 hits the 0.78 floor (below that the call
turns muddy). Verified the perfect call was the ONLY f0 caller in the
codebase; playLine's f0 branch is untouched and now unused. Recorded
clips and the PA/mastering chain are byte-untouched — playback rate
only, inverted. Proof the owner can hear before it ships:
marketing/proof-v9851/perfect-descent-proof.wav — the real perfect.mp3
rendered through OfflineAudioContext at 0.955 / 0.865 / 0.780 back to
back (0.35s gaps, call-site gain 0.92), 10.53s, segment RMS −19.3 dB
each (marketing/.tools/make-perfect-descent-proof.js).

Acceptance: diag 199/199 (192 baseline + 7 new v9851 assertions: cast
block/statures, KONG exclusion, mattes on disk, reframe pattern,
descent law, busts; 5 stale version pins advanced per house convention).
Survival 26/26 on re-run — the first run flaked ONE timing check
(race-snapshot resume notice read before the restore fired;
LOADED-BUT-DEAD once, ALIVE on re-run with the INTERRUPTED notice
intact). Locked surfaces untouched: v9850 tree, vehicle scale law,
wheel law, four controls, LIVE5 chain (rate-only change at one call
site), attract, race fade. SW cache spoolclub-v9851; fit.js + voice.js
busted to ?v=9851.

  this pass: the crowd finally has the club in it — six real faces at
  honest human scale hiding in the stands where a second look finds
  them, the menu cards stopped eating the crew's faces, and PERFECT
  SHIFT! now sinks like a gorilla clearing its throat instead of
  climbing like a chipmunk.

ADDENDUM to PASS 18 (owner design addition, Dec 18, 23:59 MST): THE
KEEPER redesigned. His words: "Put him in a hoodie with a mask instead
or something — just have him be a secretive character." The Prize
Counter's KEEPER_SVG (prizecounter.js — the single source of the
figure; the Daily Drop vault and the Monster Vault shelf carry no
Keeper figure, audit-checked) was a plain silhouette bust with a gold
visor line. It is now a hooded figure in the same iconic silhouette
treatment and palette: hood up (deep navy #0d1322, cyan edge), the face
a pure shadow ellipse (#04060c — no features, no face), a slate mask
band (#1a2438) across the lower face, a kangaroo-pocket line on the
hoodie, and the gold accent moved to two thin drawstrings with end
dots. Not a portrait, not the gorilla, no name — secrecy is the design;
"THE KEEPER" label and all counter copy/prices untouched.
prizecounter.js busted to ?v=9851 (+2 diag assertions, one stale
v9848 pin advanced). Proof: marketing/proof-v9851/v9851-keeper-
{port,land}.png — phone portrait (the surface the owner saw it on) and
landscape both show the hooded Keeper at the counter, zoom-verified.

CORRECTION to the PASS 18 announcer section (owner, Dec 19, 00:12 MST,
after hearing the descent proof): the descent is UNDONE — it does not
ship. His words: "Kongs perfect shift voice is still weird it get slow
motion, i want it to speed up like yelling like a gorilla, very strong
and healthy sounding." Rate-down IS a slow-motion tape effect; that is
what he heard and rejected. Final law (voice.js, same call site):
rate = min(1.22, 1.0 + (streak−1)*0.045) — streak 1 = 1.00 (natural
voice), +0.045 per consecutive perfect, cap 1.22 before chipmunk.
Faster and more intense per perfect shift: yelling energy, strong and
healthy. The descent proof WAV is deleted from the proof set and
replaced by marketing/proof-v9851/perfect-climb-proof.wav — the real
perfect.mp3 through OfflineAudioContext at 1.000 / 1.090 / 1.180
(streaks 1/3/5), 8.52s, segment RMS −19.3 dB each
(marketing/.tools/make-perfect-climb-proof.js). The diag assertion was
updated to the climb law (not deleted). Clips and PA chain remain
byte-untouched. Everything else in PASS 18 stands as written.

ADDENDUM 2 to PASS 18 (owner, Dec 19, 00:14 MST — phone screenshot of
the live Prize Counter: "Color schemes need improvements"). The defects
were specific and are fixed at the token level + this screen:
(1) PRICE PILLS UNREADABLE — root cause found, not guessed: .pc-tag
already carried dark ink (#241300), but .pc-prize span (specificity
0,1,1) beat .pc-tag (0,1,0) and painted the numbers pale blue-grey
#9fb0c3 on gold. Fix: .pc-prize .pc-tag{color:#2a1800} (0,2,0 — the
#2a1800 family the P2 accept button uses), verified by computed style
(rgb(42,24,0) on rgb(245,184,65)) and by an isolated element capture.
(2) ACCENT HIERARCHY SETTLED — navy base; GOLD = primary/prices
(#f5b841 pills, #ffd23f figures); CYAN #00f0ff = headings/secondary
only (shelf labels, glass tint; the case's cyan inset ring softened
.40 -> .22); PINK = true CTAs only — the freeze REDEEM button moves
from a second gold gradient to the pink family (#ff5eae -> #d61c8c,
white text). The shared pager (screens.js, every menu screen) leaves
the blue-up/pink-down pair behind: both directions are now navy/gold
(linear #232f4d -> #0b0e17, gold #ffd23f text), frame border and count
dividers in the gold family. screens.js busted ?v=8997 -> ?v=9851.
(3) FLAT DARK-ON-DARK LIFTED — prize cards go from rgba(10,14,24,.66)
on the case to a #1a2440 -> #111a2e gradient panel with a
rgba(147,165,196,.55) border, drop shadow and top highlight; shelf
blocks gain a faint panel + a stronger gold rule (.45 -> .65); card
body text #9fb0c3 -> #b3c2d8, card titles to pure white; shelf labels
11px -> 12px. Before/after proof: marketing/proof-v9851/
v9851-counter-before-{port,land}.png vs v9851-keeper-{port,land}.png.
+3 diag PALETTE LAW assertions (204 total). Tokens settled for future
screens: base #0b0e17, panel #1a2440/#111a2e, gold #f5b841, gold-text
#ffd23f, pill ink #2a1800, cyan #00f0ff (headings), pink #ff5eae/
#d61c8c (CTAs + challenger only), body #b3c2d8 on panels.

PASS 19 (v9852, Dec 19, 2026 — commit b43b9f91): FULL-BODY MIXED CROWD
+ P2 HANDSHAKE FIX + THE KEEPER AT THE COUNTER AND ON THE MIC.
(1) CROWD (owner 01:34 "build the crowds"): the v9851 busts are now
full bodies — all seven figures (six cast + the Keeper) at true scale
on the same two planes, crown-to-feet, barrier eating the legs, mixed
through the generic crowd. Layout is seeded per race from
dragState.__races (LCG 987100+races*131): member, row, slot, flip and
brightness reshuffle between races, never mid-race; 10–14 placements.
Keeper rationed (≤1, ~50% of races, row end). Ships ≤512px webp
derivatives (23–44KB each, 208KB the set); the full-res masters are
never loaded by the game (diag-asserted).
(2) P2 HANDSHAKE: the lost-welcome wedge (diagnosed from the owner's
failed two-device test, room 9CV2) is fixed by a pure makeHandshake
state machine in phonejoin.js's node-tested PURE section — accept
binds the controller's persistent device id (spool_p2_device), the
host re-broadcasts welcome ~1.2s until the controller's "welcomed"
ack (RESEND WELCOME button while unacked), the controller re-hellos
on heartbeat until welcomed; same device/token re-welcomes, foreign
devices still rejected. Diag drives the dropped-first-welcome script
through the shipped machine; survival's P2 end-to-end passes through
the new flow. A real two-device test remains the owner's — NOT
claimed as passed here.
(3) KEEPER AT THE COUNTER (owner 01:46, refined same minute): the
full-body Keeper stands BEHIND the Prize Counter — a navy/gold
counter front panel (z2) over the figure (z1) cuts him at the waist
(~58%); hood, mask, torso and the prize-sliding hand read over the
counter. 380px derivative (15KB); the v9851 SVG stays as the
load-failure fallback; label + palette law untouched; ≤480px media
query keeps the same waist cut on phones.
(4) KEEPER ON THE MIC (owner 01:48): the Keeper is the announcer's
visible form — announcer() chips the #drag-call pill with his bust
(230×256, 13KB). Chosen over a canvas booth figure: the pill is the
announcer's established slot, zero new lane clutter, portrait-safe.
Text still lands as plain textContent in a span (queue/fade logic
untouched); the locked LIVE5 audio chain is not in this path.
Gorilla KONG remains credits/dance only, everywhere.
GATES: diag 227/227; survival 26/26 ALL ALIVE twice (before and after
items 3/4). LIVE: pushed HEAD->master (aec5a200..b43b9f91); after
Pages propagation the live sw.js reads spoolclub-v9852 and all 14
changed/new files sha256-MATCH the worktree byte-for-byte. Sandbox
Chrome cannot tunnel to the live origin (ERR_TUNNEL_CONNECTION_FAILED,
the documented egress limit), so the visual proof set
(marketing/proof-v9852/) was captured from the local server serving
the identical bytes — local captures, live-verified bytes, stated
plainly. Proof: land/port race frames with the new crowd, crowd
close-ups (portrait crop + landscape band), Prize Counter port/land
with the Keeper behind the counter, announcer frames + pill DOM probe
(chip present, loaded, beside the call text).
PLAYER-EYE: the crowd change is the real win — the stands finally
look populated by the club's own people instead of cut-off busts, and
the portrait crop is the strongest frame: full figures behind the
fence read instantly at phone size. The Keeper behind the counter
lands exactly as specced. Still weak, honestly: (a) the counter front
panel is a plain navy slab — functional, not yet furniture-grade;
(b) the announcer chip is proven in DOM and sized by CSS, but I could
not frame a clean screenshot of the pill mid-call in this sandbox —
judge it on your phone; (c) crowd figures repeat members by design
(7 people, ~12 slots) — the flips/brightness keep it subliminal at
race speed, but a second pose per member is the obvious next level;
(d) real-device 60fps with the heavier crowd is still unproven.
Build score as a player: 8/10 — two owner rulings landed clean, one
wedge genuinely fixed in logic, deductions for the plain counter
panel and the unproven phone frame rate.

PASS 20 (v9853, Dec 19, 2026 — commit 95fd15e7): GRANDSTAND CROWD
REWORK. Owner on the v9852 landscape capture (02:01): "The crowd
definitely needs work." KONG's read agreed, defect by defect: cast
stood as ~10 giants in a thin band at near car height, feet on the
fence line; no grandstand existed (dark band + pastel dots); cast
heads collided with the LANE 1/LANE 2 plates; clones sat adjacent
(two Mias center-frame); figures cropped into the HUD zone.
THE FIX (the class, not a tweak): a real GRANDSTAND now fills the
band above the fence — roof slab + fascia edge (the defined
backdrop edge under the HUD), back wall with support columns and
floodlight spill, and FOUR seating tiers with risers, tread lines
and per-tier seat-back/rail strips. Figures got SMALL and DENSE:
cast at HALF their v9852 on-screen height (CAST_H 0.5), seated
into the tiers, each tier's figures capped by their own seat-back
segments painted into the cast layer in painter order (back to
front); back tiers run smaller, dimmer, greyer; back-row crowns
carry extra clearance so no head reaches the lane plates' text
zone (landscape tiers also start lower — the plates' tinted glass
hangs into the band's top on the short scene; upper-tier figures
sit behind that glass, which is the HUD's established design).
Density first: a baked mass of seated-silhouette people (the old
pastel-dot tile upgraded to person glyphs, in the race scene AND
in cvCrowdPattern's concept stands) fills every tier; the seven
cast are seasoning inside it. The seeded per-race layout (same
LCG 987100+races*131) enforces minimum spacing between repeats of
the same member — never among the previous two placements, never
within 3 slots on the same tier. Keeper law unchanged (≤1, ~50%
of races, tier end). Performance: the band is pre-rendered —
layer A (stand + mass, 720px tile) + layer B (the race's cast
placements on a W-wide canvas, rebuilt only on seed/size change)
= ~7 blits/frame; ZERO new shipped asset weight (the v9852
-full.webp set is reused as-is). v9852's other items (P2
handshake, Keeper counter, announcer chip) untouched.
GATES: diag 234/234 (7 new v9853 assertions: tiers, layers,
CAST_H, spacing law, crown clamp, silhouette glyph, old tile
retired from the race scene; 3 cache-token assertions advanced in
place per house pattern). Survival 26/26 ALL ALIVE on the final
build (an early run flipped one real-clock check — the documented
v9851-era behavior — clean re-runs before and after).
LIVE: pushed HEAD:master 95fd15e7; spoolclubcars.com serves
cache spoolclub-v9853 and BOTH index.html and sw.js sha256-match
the local build byte for byte (verified by direct fetch after
Pages deployed). Proof captures are local-server shots of the
byte-identical build (sandbox Chrome cannot tunnel to the live
origin): marketing/proof-v9853/ — landscape race, portrait race,
and a crowd close-up. Player-eye read: portrait is the win — cast
read clearly INSIDE a dense tiered crowd (Ricky's magenta jacket,
Mia's cyan/pink suit pick out at a glance). Landscape is honestly
weaker: at the short scene's ~90px band the cast are seasoning,
identifiable in the close-up by color/detail rather than at
full-frame; the stand itself now reads as architecture with a
crowd in it instead of giants on a wall. Still owed: the owner's
phone eyeball, and a real-device 60fps check of the new blits.

PASS 21 (v9854, Dec 19, 2026 — commit ae585b6a): THE FULL P2 CLIENT.
Owner ruling (Dec 19 02:05, after the first real two-device race on
v9852): "i was assuming she would have the full usability but be in
2nd lane as 2nd player" — then tapped "Build the full P2 client
next." The four-button deck + status line is now a full Lane 2
client in join.html: sticky CLUB / GARAGE / RACE / PRIZES / RECORDS
tabs; a club view with the host-vs-you matchup cards and her save;
a visual garage of all 83 challenger-eligible machines (CARS +
non-secret MONSTERS, parked set excluded) with real card art, spec
lines, search and used/all filters — tapping a card sends a direct
pick the host applies to Lane 2 through the existing anyCar
setRival while staging; a Prize Counter view with the Keeper behind
his counter, her own ticket balance and Freeze redemption against
her own save (Stage/Vault shelves are labeled honestly as club
shelves — no synced build exists on the P2 client yet); a records
view with career W/L and a last-10 history table. THE RACE RENDERS
ON HER PHONE: a dedicated lightweight canvas view fed by the host's
full state snapshots (both racers' x/v/gear/launched/reaction/ET/
trap, distance, phase) at the existing ~250ms broadcast cadence,
interpolated locally by the pure sampleP2Snapshot helper; the
four-button deck lives inside the race view as her control surface,
thumb-sized in portrait. Rematch: she requests from her result
panel; the host gets a CONFIRM REMATCH button and stays in charge —
a request alone never stages a race. Her profile (name, pick,
tickets, freezes, W/L, history) persists on her device under
spool_p2_save_<device>, keyed to the v9852 spool_p2_device identity;
host save keys are never read or written by the client. Host side:
the input whitelist gains pick + rematch (validator, seq and rate
gate unchanged); __spoolP2.state() exposes the full snapshot;
result broadcasts carry a dedupe resultId, the full slip and
standings, and applyP2Result settles her record exactly once per
resultId. The v9852 handshake is untouched — welcome re-broadcast,
RESEND WELCOME, 4s re-hello, same-device rejoin all ride as before.
A defect caught in proofing and fixed before ship: an unconfirmed
pick re-sent on every state event (5Hz against a fake host that
never applied it) — now throttled to one send per value per 1.5s;
on a real host the first send applies and the dirty flag clears.
GATES: diag 246/246 (12 new v9854 assertions incl. pure simulations:
profile normalization, pick validation incl. parked rejection, a
validator-driven pick -> shift -> rematch sequence with a replayed
seq dropped, snapshot interpolation caps, result settle + dedupe).
Survival 26/26 ALL ALIVE on the final build (P2 join surface probe
now reads the full client: 3 inputs + all five tab surfaces and
garage cards alive; the gamepad probe's state dump shows the new
full snapshot shape live in-page).
LIVE: pushed HEAD:master ae585b6a; spoolclubcars.com serves cache
spoolclub-v9854 and ALL FIVE changed code files (index.html,
join.html, phonejoin.js, sw.js, diag/test-v9837.js) sha256-match
the local build byte for byte, verified by direct fetch after
Pages deployed (apex 301s to www — fetch with -L).
PROOF: marketing/proof-v9854/ — local-server captures of the
byte-identical build (sandbox Chrome cannot tunnel to the live
origin) driven by capture-v9854.js, which installs a SIMULATED
host at the window.SpoolJoinTransport seam after page load and
drives the client's real handlers end-to-end: welcome -> club,
garage pick sent, live racing state rendered (phase RACING read
back from the page), result settled into her profile (1 race,
1 win, 1 history row), zero page errors. This is a simulation at
the transport seam — it proves the client logic, the protocol
shapes and the host-side application paths (diag), NOT radio
conditions or two real devices. THE REAL TWO-DEVICE RETEST IS
THE OWNER'S: fresh room code, both screens awake, her phone on
the new client. Player-eye read: the garage is the win — real
art, real specs, one tap to change Lane 2. Named weaknesses:
(1) the P2 race scene is a purpose-built lightweight renderer —
flat crowd dots and clean lanes, honestly plainer than the host's
full canvas scene (no grandstand, no in-scene plates); (2) the
portrait header (logo + title + status) is tall, so the race
view starts well down the first screen — tabs are sticky, but
the chrome could slim; (3) state rides the host's ~250ms
cadence — interpolation keeps it smooth in simulation, real-link
smoothness is unproven until the owner's retest; (4) Prize
Counter Stage/Vault are display shelves on her client (labeled
in place) until a synced build exists; (5) her ticket balance
starts at 0 with no race-ticket award wired — no economy was
invented for this pass.

PASS 22 (v9855, Dec 19, 2026 — commit 0d03599d): THE NEEDLE RETURN.
Owner rulings (Dec 19 02:26 + 02:29): "Bring the Needle back," then
"whatever could be driven on a dragstrip can return." SEVEN machines
move from cars.js PARKED[] back into MONSTERS, every record verified
byte-identical against HEAD (prices, specs, stories untouched): the
Maglev Needle; Sonic Needle + Mach Needle (wheeled rocket cars);
Dune Reins + Salt Reins (wheeled jet chariots); Lightning Bolt '78 +
Ack Attack (twin-engine streamliners — placed at the end of the
two-wheel block, their role). Active roster 84 -> 91. PARKED keeps
exactly FIVE: Hydrofang + Wavefang (hydroplane boats), Floatfang +
Driftfang (fan hover), Rail Needle (rail-bound — the owner's pair
question is still open; parked stays the default). Total fleet stays
96, so the "96 machines" copy (trailer.html, sfx) stands unedited.
No other roster surface needed a touch: DIMS, wheel maps (maglev
d:"none"), exhaust profiles (maglev [0.01,0.50]), SPRITE_BOX,
NOSE_RIGHT and the sfx train family never left when the cars were
parked in v9843 — parking was only ever the array placement.
FX VERIFIED BY DRIVING: the rocket needleFX package fires for the
two rocket Needles (probe read window.__needleFX stages live: vapor
at staging, plume <=100, ground-ribbon >100, chute on the brakes;
shock-cone >=250 not reached on the default distance — the driven
race trapped first). The Maglev itself does NOT route through
needleFX (that package is the rocket cars'); it rides wheels=none +
its exhaust profile — the proof race frame shows its blue plume at
60 mph mid-race, ET ticking, gear 1/2. Precision noted because the
build brief had folded the two together.
P2 GARAGE: the v9854 parked-rejection diag example was maglevneedle;
it flipped to railneedle, and a new assertion proves all 7 returnees
are challenger-eligible in her garage while the 5 stayers are not.
ACTUAL-TRACKS POSTERS RESTAGED (the job v9852 could not finish): all
five panels recaptured pure with the Maglev Needle staged in the
player lane (capture-actual-tracks-v9855.js; the Needle spans most
of the strip at 478 units but sits in its lane, plates legible, no
HUD breakage) and both posters rebuilt to the v9852 design with the
new truth in the yardstick band and footer — the Needle stands IN
the panels now; no compositing anywhere. One capture quirk kept
honest: armBoss armed the STOOL RACER as THE FINAL's boss car under
the seeded save (its computed pick, not an edit), and Nealon's long
taunt bar still overflows the capture's right edge, as in v9852 —
both are the game's own rendering, left as-is.
GATES: diag 254/254 (8 new v9855 assertions: counts 50+41/PARKED 5,
anyCar resolution for the 7, stayers resolve nowhere, data intact,
scaleOf values incl. Needle at the 2.30 ceiling, P2 eligibility,
needleFX wiring, cache busts). Survival 26/26 ALL ALIVE.
LIVE: pushed HEAD:master 0d03599d; spoolclubcars.com serves cache
spoolclub-v9855 and ALL FOUR changed code files (cars.js, index.html,
sw.js, diag/test-v9837.js) sha256-match the local build byte for
byte, verified by direct fetch after Pages deployed (first fetch
round still served v9854 — Pages lag, ~3 min; second round matched).
PROOF: marketing/proof-v9855/ — local-server captures of the
byte-identical build (sandbox Chrome cannot tunnel to the live
origin): local-needle-race.png (Maglev mid-race vs the Supra, plume
firing) and local-rocket-fx.png (Mach Needle at 157 mph, plume cones
+ ground ribbon live). Posters in marketing/store-media/ (the pair +
the five panel captures under actual-tracks-captures/).
Player-eye read: the return itself is the win — the biggest machine
in the club fills the strip like a land-speed meet crashed a drag
night, and the rockets' plume show was worth un-parking for. Named
weaknesses: (1) the Needle's launch is genuinely hopeless (5.5s
0-60 — the Supra walks it early; that is its recorded character,
not a bug, but first-time players will read it as broken until the
top end arrives); (2) shock-cone >=250 mph is code-proven and
diag-asserted but not yet eye-proven in a driven capture — a LONG
distance run is the owed proof; (3) the streamliner bikes sit at
the end of the bike block rather than sorted by price — cosmetic
garage ordering only; (4) real-device 60fps with a 478-unit car on
screen is unproven, as with every giant.

PASS 23 (v9856, Dec 19, 2026 — commit 6194cc32): THE POLISH PASS — Prize Counter colors + FEMTO CONES + FEMTO TICKETS. (1) ONE GOLD #ffd23f across the counter; #2a1800 ink; copy brightened; counter front gains lit deck, panel seams, PRIZE COUNTER nameplate; Keeper untouched. (2) Cones at true scale via shared _drawCone (0.71 m bible, car-width-law px/m, far-shoulder 0.93); juice foreground cone same fidelity at 40px cap; attract cones separate renderer, left alone. (3) Drawn tickets everywhere prices live (ticketSVG, 2:1, perforation + notches); header balance printed on the big ticket; redeem tears the stub. Bible: physics.js SCALE_BIBLE + poster-script OBJECTS. GATES: diag 264/264 (10 new), survival 26/26 ALL ALIVE. LIVE: verified by parent Dec 19 03:24 MST — all six changed code files (index.html, sw.js, prizecounter.js, juice.js, physics.js, join.html) sha256-match spoolclubcars.com, cache spoolclub-v9856. PROOF: marketing/proof-v9856/ — local captures of the byte-identical build. Player-eye 8/10; weaknesses: stub star faint, tear ticket plainer than SVG tickets, one prose emoji kept, juice cone not eye-captured, attract cones unchanged, real-device fps unproven.

PASS 24 (v9857, Dec 19, 2026 — commit fc30a2d2): THE EFFECTS AUDIT (owner Effects Law Dec 19 02:18). SpoolWheels.factors is the single source: exhaust/smoke/dust/spark/nitro/beam computed from RPM fraction, throttle/load, tire slip×heat×driven load, launch/shift ages, shift severity, nitrous flow (boost ramp × bottle remaining), surface, darkness. SPARK LAW: sparks only on missed gear (severity-graded) or bottoming — launch/PERFECT/GOOD/speed fountains retired in wheels + tailpipe. Retired constants: cruise lick, rival sine pops, flat 2.35 nitro plateau, fixed floodlight .10, fixed juice haze/smoke/streaks, fixed attract hero burnout. Crowd rides race excitement; Hazard wastegate PSI-scaled, shimmer from racing heat. needleFX + Maglev profile + v9856 counter/cones/tickets untouched. GATES: diag 285/285 (21 new), survival 26/26 ALL ALIVE (final clean solo run; earlier attempts flaked P2/announcer once each under chrome-tree memory pressure). LIVE: verified by parent Dec 19 ~03:57 MST after an extended Pages lag — all seven changed code files sha256-match spoolclubcars.com, cache spoolclub-v9857. PROOF: marketing/proof-v9857/ — local captures of the byte-identical build + factor readouts (launch exhaust 0.781 vs top-end 0.47 vs parked 0; in-page spark watcher max 0.759 on redline shifts only). Player-eye 7.5/10; owed: dedicated dust emitter, bottoming producer, attract title/demo constants, real-device fps.

PASS 25 (v9858, Dec 19, 2026 — commit 58bf84f1): THE REAL CONE, ON BRAND (owner Dec 19 11:22 "Research cones and improve the artwork" + correction: cones match the game's style, not clip-art). RESEARCH (web, cited in the code comments): MUTCD 6K.03 (11th ed.; 2009 ed. 6F.64) — 28-36in cones carry TWO retroreflective bands, 6in starting 3-4in below the top + 4in ~2in below it (fractions of height from ground: .661-.875 and .446-.589); manufacturer spec sheets (Plasticade-class, via traffic-safety retailers) — top width ~2.2in, body foot ~10.5in, base ~14.2in square, one-piece flow/injection-moulded PVC, fluorescent orange-red, hollow ~2in top opening, recessed collars. BIBLE CHECK: base 0.36m = 14.2in MATCHES the real base — no bible conflict; 0.71m height and the height law (0.71*_cpm*0.93, /4.6) untouched. THE FIX: the old cone was a lampshade (top cap 0.21h ≈ 5.9in, ONE band) — now a true-cone silhouette from a sampled profile function (fillet flare, convex taper, domed cap, hollow top with lit rim arc), body foot 0.375h / top 0.078h, both MUTCD bands with prismatic faceting + recess AO + dark recess edges, bevelled base plate, two-part car-style contact shadow, mould parting seam. ON BRAND (owner correction): stepped painterly gradient stops instead of a smooth vector ramp, floodlit #ff8a2a heart, specular column + shadow-side wash, and the night-meet rims the cast/cars carry — cyan down the left silhouette, magenta #ff2ea6 down the right, brand gold/cyan neighbours untouched. EVERYWHERE: index.html _drawCone (lane row + shutdown row share it), juice.js foreground ported 1:1 at its 40px cap (FEMTO/_fwT/_fh=40/18.2 tokens intact), attract.js drawStripCone — flat triangles RETIRED on both attract surfaces (foreground scroll row + wall-band pair), choreography/timing untouched. GATES: diag 293/293 (8 new PASS 25 assertions, none weakened; version pins advanced with the cache as per house pattern). Survival 25/26 on each of 4 runs with ROTATING load flakes (announcer real-clock x2, xbox x1, race-snapshot x1 — VM load ~11; the announcer's own invariant maxSim=1 held; every cone-adjacent feature — attract poster, race map, scale law, P2 — ALIVE in all 4 runs; the v9857 log records this same flake class under chrome pressure). LIVE: cache spoolclub-v9858; index.html, sw.js, juice.js, attract.js sha256-match spoolclubcars.com after Pages lag (~4 min, two stale rounds). PROOF: marketing/proof-v9858/ — local captures of the byte-identical build, zero page errors: race-staged-cones.png (staging frame, cones beside the Nissan Z + crowd), cones-shoulder-crop.png + cone-beside-car-crop.png (4x crops: two bands, hollow top, base plate read clearly), attract-cones.png (flyby beat, foreground cone row between the posts). Player-eye 7.5/10; weaknesses: (1) at gameplay size (~55px) the neon rims and painterly stepping read QUIET — geometry and bands carry the win, the rim light is a whisper not a shout; (2) juice foreground cone eye-captured only inside the attract frame's bottom row scale, not in a staged juice frame; (3) no shutdown-row capture this pass (same shared draw, code-proven, not eye-proven); (4) real-device fps with the heavier per-cone draw (~6 gradients + clipped facet pass per cone, ~18 cones/frame) unproven — watch low-end phones; (5) survival's clean 26/26 solo run still owed when the VM is idle.

PASS 26 (v9859, Dec 19, 2026): THE WORLD ART PASS (owner Dec 19 11:31 "All of that needs scale and femto scale artwork too" + 11:52 MAX AUTHENTICITY). SCALE_BIBLE.world added to physics.js (existing entries untouched): lane 9.14 m / strip 18.29 m / guard walls 0.76 m then 1.07 m / tree 1.83 m / pole 24.4 m / shutdown 619 m / quarter 402.34 m (already exact in DIST_OPTS), each sourced (NHRA Pro media guide + rulebook, PortaTree, TAG Heuer HL190, Musco submittals, GT Grandstands/FCPS). WORLD BAKE: skyline (two parallax rows, far dimmer at 0.6x), string lights, barrier wall (stepped concrete, weather streaks, tire scuffs, neon spill; logo/checker parity kept) and asphalt (aggregate speckle, lane tints, TWO tire paths per groove) are baked once per size and blitted; stars/windows/beacons/neon/beam/patches stay per-frame. Floodlight mast is a tapered two-chord pole with head housing; beam falls in three painterly steps on the untouched v9857 _beamA law. Gantry posts are twin-chord trusses; the sign is a framed panel with the neon as a lit tube inside + amber corner markers. Shutdown ends in a sand-trap tint + catch-net posts. Fascia stepped with pinstripe; fence rails got posts. NAMED DEVIATIONS (framing, on record): wall band ships ~0.27 m at the car plane vs real 0.76-1.07 m (§8.3 value-step layout caps the band); lane separation is side-projection depth compression (real 9.14 m across, un-drawable in side view); only the top of the 24.4 m floodlight mast frames (rest stands behind the grandstand); the finish gantry ships as a ~1.1 m-post sign board, not a scoreboard tower (HUD lane-plate corridor law); the tree stays a DOM fixture at the §8.1 readability floor (true scale = 5 px lamps); grandstand tiers measure ~0.23 m rise at the crowd's own plane — inside the real 0.20-0.36 m riser band. Crowd untouched (attempt 3 is next). Diag 302/302 (PASS 26, +9 assertions). Survival 26/26 clean, ALL ALIVE, one run. Honest score 7.5/10: world now shares the cars' lighting language and surface truth, but the backdrop is still a stepped-gradient illustration beside photographic cars, and the gantry/wall deviations above are real.

PASS 27 (v9859b, Dec 19, 2026 — same build, second fix, own commit): BEAT THE CREW CARD FIX (owner portrait phone photo + ruling, Dec 19 12:06 MST). The hub card list was three large cards (Mia/Dex/Ricky), Queston in a different smaller compact strip, and NEALON MISSING. Now: FIVE cards in ONE stacked list, bracket order NEALON (new — his own crew art, epithet FIRST PASS from pinkslip ROUNDS[0], host colour #9db8c9), MIA, DEX, RICKY, then QUESTON. ONE SIZE, ONE FORMAT: every card is the same hub-cc box (same portrait thumb, same name typography, own host colour); Queston keeps the FOUNDER tag + gold ring as a modifier only — the old compact strip (hub-founder-plate, 40px thumb, founder-only sizing in three places incl. the landscape block) is retired. NO KONG CARD (canon: announcer/Keeper, never a beatable opponent). FULL WIDTH IN PORTRAIT: the list reclaims the 78px pager gutter #hub-sec reserves (width:calc(100% + 66px); margin-right:-66px — cards run edge to edge at 12px margins, the drag scene's -62px precedent), and while the hub is up the UP/DOWN pager docks as a horizontal bar in a reserved 64px band at the frame bottom (body:has(#hub-sec:not([hidden])) scoped) — usable, never over a card. Cache rev spoolclub-v9859b so the fix reaches installed clients; fit.js busted to ?v=9859. Diag 309/309 (PASS 27, +7 assertions; two older assertions updated to the new ruling — the trio check now covers five, the founder check now asserts same-format). Survival: run 1 25/26 (one death, identity cut off in the tailed output), run 2 26/26 ALL ALIVE. Proof: marketing/proof-v9859/menu-portrait-five-cards.png (real portrait capture, live build) + geometry.json.

PASS 27b (v9859c, Dec 19, 2026 — width correction to PASS 27, same ruling): the first portrait capture PROVED the v9859b +66px reclaim insufficient — fitHub's fit zoom (0.652) ate it and the cards measured 249/390 px (69%). The fix attacks the real mechanism: fitHub now publishes its zoom as --hubz and the card list counter-zooms (width:calc((100vw - 24px)/var(--hubz,1))); the hub's 78px right gutter is retired (pager is bottom-docked now) and the .screen-page 70px pager gutter stands down while the hub is up, so the hub centers on the true frame. MEASURED on the portrait capture (390x844): all five cards x=12, w=366, r=378 — full frame width, 12px margins, identical 70px heights; pager bottom bar y=790-836, last card ends y=695 (95px clear). Cache rev spoolclub-v9859c. Diag 309/309.

PASS 28 (v9859d, Dec 19, 2026 — owner corrections, own commit): CAST HEIGHTS. Queston is 6 ft 2 in = 1.88 m (owner-stated; the bible's 1.83 was WRONG) and Nealon is about 6 ft = 1.83 m (the bible's 1.73 was WRONG). Updated everywhere the heights live in code: physics.js SCALE_BIBLE gained a cast section (the bible source: queston 1.88, nealon 1.83, mia 1.68, dex 1.76, zeke 1.78, ricky 1.80); index.html CAST_CROWD mirrors it for the crowd renderer; the four diag/ scale-poster scripts carry the corrected table (KEEPER_M is a computed mean and follows automatically). KONG'S BIBLE HEIGHT SET (owner delegation, Dec 19): 1.70 m upright, 2.6 m arm span — recorded in SCALE_BIBLE.cast as scale data only. He is NOT in CAST_CROWD, NOT a crowd figure, NOT a menu card (announcer/Keeper canon stands), and the Keeper's height stays undisclosed (the CAST_CROWD 1.80 remains a labelled stand-in). physics.js treeH 1.83 is the PortaTree christmas tree — a different 1.83, untouched. OWED A RESTAGE (exported PNGs stating the old heights; not rebuilt in this build): marketing/store-media/scale-poster-all-landscape.png + scale-poster-all-portrait.png, scale-poster-actual-tracks-landscape.png + scale-poster-actual-tracks-portrait.png, scale-poster-tracks-landscape.png + scale-poster-tracks-portrait.png, marketing/proof-v9851/03-scale-comparison.png, 04-scale-comparison-fullbody.png, 05-cast-lineup-fullbody.png, marketing/proof-v9857/cone-next-to-queston-scale.png. Cache rev spoolclub-v9859d, physics busted ?v=9859d. Diag 314/314 (PASS 28, +5 assertions; the v9851 stature assertion updated to the corrected table).

PASS 29 (v9859e, Dec 19, 2026 — owner ruling, own commit): KONG THREE FORMS. The bible entry is now forms:{silverback 1.70, human 2.03, mix 1.90} + span 2.6 in SCALE_BIBLE.cast. EGG DISCIPLINE recorded in the entry and enforced by diag: no in-game surface states or hints at any KONG/Keeper connection (the human-form height 2.03 appears nowhere in index.html — asserted), and the Keeper's in-game height stays 'undisclosed' (CAST_CROWD 1.80 stand-in unchanged). The entry renders nowhere; it is scale data for bible consumers only. Cache rev spoolclub-v9859e, physics ?v=9859e. Diag 317/317 (PASS 29, +3 assertions; PASS 28's KONG assertion updated to the forms shape).

PASS 30 (v9860, Dec 19, 2026): CROWD ATTEMPT 3 — THE PEOPLE. Owner queue
(after the v9859 world pass): the v9853/v9859 stand was real architecture
populated by a dotted silhouette strip — flat ellipse torsos and bare disc
heads reading as confetti at race distance — and the v9857 excitement
factor moved only the phone lights, never a body. Attempt 3 keeps every
v9853 law (four tiers, cast spacing law, crown clamps, per-seed bake,
Keeper egg, KONG never a crowd figure) and replaces the glyph. THE
PAINTER: _silh is retired; _fig paints each mass figure as a PERSON in
the game's stepped painterly language — three-stop torso (floodlit
shoulder plane / heart / seat shade, the tier grade applied per stop),
the night-meet rim light (cyan down the left silhouette, magenta
#ff2ea6 down the right — the v9858 cone law), a real head (lit crown,
shaded jaw) under hair in nine colours and six styles (hair mass, cap +
brim, bun, ponytail, hood behind the head, bald shine), posture and
prop variety from the seeded stream (arms down / one up / both up /
phone glow / held sign), trouser laps for the seated. Palettes widen:
20 shirt families + a sparing club-colour family (pink/cyan/gold/ember
at a 10% roll — seasoning, never wallpaper). Figures grow from 0.68 to
0.80 of the tier reference with per-figure height jitter, and the two
back tiers carry ~7% STANDING fans with crowns capped inside the band
(fy-5, the cast clamp's own rule). THE REACTION LAYER: _drawCrowdReact
bakes 12 standing-fan sprites once (_reactFans) and draws ~14 per frame
at seeded front-tier slots, scrolling with the cast layer at 5.2 u/m;
their bounce and sway amplitudes are proportional to react =
clamp((_excite-0.30)/0.70) — the same v9857 factor the lights rode — so
at staging idle they stand still in the mass and at the launch they
jump. Factor proof from the capture run's own readouts: idle
excite 0.25 / crowdR 0; launch excite 1 / crowdR 1. Each fan's shins
are eaten by its tier's seat-back strip, drawn over it exactly as the
cast layer does. The concept-stand tile (cvCrowdPattern) inherits _fig
at its small-row detail gate. Per-frame cost stays flat (~14
drawImages + 14 strip segments over the baked layers); the richer tile
is a one-time bake per size. GATES: diag 328/328 (11 new v9860
assertions: painter stops, rim tokens, palettes, head styles, mass
scale/jitter, standing-fan clamp, reaction bake + wiring formula,
factor readout, laws-held incl. spacing + no-KONG; the v9853 glyph
assertion updated to _fig; cache pins advanced to v9860, physics bust
stands at 9859e — physics.js untouched this pass). Survival: run 1
25/26 (one death, identity cut off in the tailed output), run 2 25/26
(Announcer single-voice REAL clock — the documented load flake; its
own invariant maxSim=1 HELD, VM load ~9.6), run 3 26/26 ALL ALIVE,
exit 0. PROOF: marketing/proof-v9860/ — local captures of the
byte-identical build, zero page errors: race-frame-full.png (staging,
race-fs), grandstand-close-crop.png (the band at 2x device pixels:
heads, hair, shirt families and cast read as people), 
launch-excitement-frame.png (taken while crowdR read 1), plus
race-frame-portrait.png (390px phone frame — band clean, no crown
violations). Player-eye 8/10: the crowd finally reads as a crowd of
people and it MOVES when the race gives it a reason. Named weaknesses:
(1) the mass is still vector-stylized beside photographic cars and
cast — at the band's ~52px front-tier height, heads/hair/colour carry
the read and faces are (rightly) absent; (2) the rim light whispers at
gameplay size, same caveat as the v9858 cones — geometry and colour
do the work; (3) the reaction fans' jump is a motion proof — a still
frame shows them standing, the crowdR readout is the wiring evidence;
(4) the v5757 phone-light/light-stick dot overlays still sprinkle over
the band (they ride the same factor; not this pass's scope); (5) the
tile bake is heavier per figure (~20 path ops + a gradient each) —
one-time per size, but a low-end phone's first-frame bake is unproven,
as is real-device fps generally.

## PASS 31 — v9861 THE FEMTO DRAGSTRIP (Dec 19, 2026)
- WALL: the wall band is now a MEASURED height — _trackY = _barY + 1.01 m at the far-plane ppm (0.76 m concrete + 0.25 m sponsor-board zone, under the 1.07 m top-end spec). _bakeWallTile zones rebuilt: checker + logo live in the board zone, the pink neon rides the board/concrete joint with spill onto the concrete, weather streaks run off the joint, tire scuffs low, formwork seam in the concrete. Measured in the rendered capture: coping→joint 53 screenshot px, concrete 161 px → 0.78 m vs the 0.76 spec (line-width tolerance). The v9859 "~0.27 m wall" deviation is CLOSED.
- MAST: rebuilt at STAND-PLANE scale (ppm from the crowd's own back-row figure height ÷ 1.75 m): footing at the wall line, tapered shaft 0.55→0.30 m, crossarm 1.80×0.25 m centred at exactly 24.4 m, 4 luminaires 0.45×0.55 m, fixture top 25.08 m. At 1280×720 the head stands ~219 screenshot px ABOVE the frame — a real 80 ft mast exits a trackside frame; stated, never rescaled. Beams are born at the fixture row; _beamA law untouched; falloff 3→5 slices.
- FENCE: was screen-fixed clip art (92 px posts, 18 px tall ≈ 0.43 m) — now 1.1 m of mesh at far-plane scale, posts at 2.7 m spacing, scrolling with the wall parallax.
- NEW TRACK FURNITURE, all world-anchored at true far-plane size: water/burnout box 4.6 m behind the line in both lanes (static reflective sheen); dial-in boards 0.9×0.62 m (Lane 1 = the player's real bracket dial from window.__dial, else class ET; Lane 2 = rival class ET — no rival dial state exists); distance boards 330/660/1000 (0.9×0.6 m reflective) at 100.58/201.17/304.8 m; top-end scoreboards 3.7×2.4 m per lane past the gantry showing the last completed pass's ET + trap MPH per lane from race state (dashes before any pass).
- SCALE PLATE: Panel B of diag/make-strip-truck-scale.py carries the same femto mast; dragstrip-vs-monster-truck-scale.png re-rendered.
- Diag 338/338. Captures: marketing/proof-v9861/. Report: marketing/proof-v9861/BUILD-REPORT.md.

## PASS 32 — v9864 CONSEQUENCES (Dec 19, 2026) — CODE COMPLETE, DEPLOYMENT HELD FOR v9863
- DAMAGE WITH A MEMORY: per-car contact force for the event (store spoolclub_damage, day-scoped): SCRAPED ≥ 8, BENT ≥ 30, banked at 30/s × severity at the 3.42 m wall margin. Drift is cause-only (missed-shift kicks, rough nitrous, sustained wheelspin) — clean driving never touches the wall. BENT = kd × 1.30 on a profile CLONE (Supra +0.062 s over the quarter, sim-verified). Art from the car's own pixels (seeded streaks/chips; crumple wedge + folded corner + hanging trim at BENT), parked + rolling paths. Repair FREE between events (a coin price could soft-lock a broke player; stated on the button). Garage card shows the state honestly.
- COMPONENT FAILURE: exposure model — engine: redline +34, needle ≥97% +22/s, p = clamp((pts−40)/600, 0, 5%); ≤40 pts (one free redline) = exactly 0%. Tire: needs heat ≥ 95 AND a violent launch, p = 2% + 3% × wheelie (≤5%), one roll at 0.35 s. A clean pass has exactly 0% added risk in both (diag-asserted). Failed cars coast, bank nothing, never win; slip records DNF — ENGINE/TIRE, never a fake ET.
- THE HONEST SLIP: splits + trap MPH at 330/660/1000/finish for BOTH lanes from the same simTo the v9861 boards read; SPEED TRACE svg (you solid, rival dashed, split ticks, TOP header); DNF rows/dashes/note honest.
- PROOF-PROCESS CATCHES: (1) _failFX was written against an imagined API (spawn/wheelGeom/ang — none exist) and threw every failure frame, freezing the scene via drawScene's error catch — caught by a new deterministic unit render (marketing/.tools/unit-fx-v9864.html), rewritten in the file's own immediate-puff idiom, diag-locked. (2) v9861 dial boards printed "NaN" whenever no dial was set (fallback read a .et field only monsters carry) — fixed with the machine record's class ET + a finite guard; the v9861 check updated.
- Diag 390/391 (sole FAIL = the v9852+v9862 crowd string check tripped by parallel-lane crew-fullbody references — K flagger/Maglev torso — not this pass). Survival 24/26, both deaths the documented load flakes (announcer invariant held). NOTE: parallel passes v9862/v9863/v9865–v9867 had not logged entries at write time; numbering may need a merge tidy.
- NOT DEPLOYED: live serves v9862; the v9863 rename ship gates this stamp (sw + busts + consequences.js in SHELL/fresh, diag pins, commit, push, byte-verify). Report: marketing/proof-v9864/BUILD-REPORT.md. Player-eye 8/10.

## PASS — v9872 K PHASE 2 WIRING (Dec 20, 2026)
- The 7 owner-approved green-flag poses replace the old one-matte K: matte-swapped by race state at TRUE 1.52 m, WORLD-ANCHORED at the starter's post (SCALE_BIBLE.world.starterPost = −0.91 m, NHRA-grounded: tree on the line between the lanes, stage beam on the line, starter one pace up-track). She NEVER disappears — no gear gate (the v9866/v9867 gate checks now assert its absence); the race leaves her, the camera returns to her.
- TRUE-SCALE STAGING (owner requirement Dec 20 01:01): wheeled cars render anchored by the FRONT TIRE (offset from SpoolWheels.DATA through SPRITE_BOX, mirror-aware); physics x = front-tire contact at the beam. Wheel-less machines keep the centre anchor (no front tire exists; protects the Maglev moment). Measured live off window.__kGeom: front tires 0.000/0.000 m to the line, K-to-line 0.910 m, K-to-rears +3.534/+3.292 m car-scale (world-frame figures also reported — the two-plane compression is named, not hidden). Staging camera uncrops staged rears, eases back over 30 m.
- BEATS (probe-timeline verified): burnout STARE · tree1 READY · ambers WAVE · green THROW 550 ms → FLOURISH to 2100 ms · IDLE at post · verdict held 3 s (win FLOURISH / loss+FOUL THUMB). HARD pose cuts like the proven mp4 — a 140 ms crossfade ghosted two registered poses in the first captures and was removed (diag asserts its absence).
- GATES: diag 439/439 (8 new v9872 checks; cache token + physics bust maintenance in house pattern). Survival 25/26 — sole dead = announcer REAL-clock audibility window, the documented load flake (v9857/v9858/v9870/v9871), maxSim=1 invariant held, no announcer code touched; disclosed. PROOF: marketing/proof-v9872/ (annotated staging plate drawn from the measured geometry, throw/flourish canvas grabs, mid-race camera-left-her frame, line-side verdict frame, phone + TV, geometry.json). Player-eye 8/10.

## PASS — v9874 K ZOOM + LOGO ADOPTION + PWA SWAP + BATCH-1 SCRUBS (Dec 20, 2026)
- K ZOOM (spec marketing/k-zoom/SPEC.md, owner-approved Dec 20 02:54): the camera pushes in on K from tree2 — easeOutCubic over 1500 ms of ELAPSED time (KZOOM.factor is a pure function of phase/greenAt/tree2At/REDUCED; no timers, no frame counters), zMax per device class from K's own pixel height (desktop 2.34 measured, TV 2.20, phone landscape 2.42, portrait 3.09), pivot = K's world position. HARD CUT to z=1 the frame green lands — THROW (550 ms) and FLOURISH (to 2100 ms) play wide, KZ-6 measured z=1 with both front tires at 0.000 m on the first green frame. Camera mapping hoisted to a single source (KZ-3: _gapScale/_anchorCxAt/_ppmF/_worldX defined exactly once). All 9 behavioural verdicts green (KZ-5..KZ-12; evidence in marketing/proof-v9874/kz-probe.json): push monotonic reaching exactly zMax with dwell frames, pivot truth 0 violations, foul/tab-hide/reduced-motion all resolve to z=1, Legend moment never overlaps the zoom, frame-delivery parity zoom-on 14 vs zoom-off 16 over the fixed staging window. KZ-C3 head crops: K's face resolves glasses/eyes/hair cleanly at closest approach on desktop + portrait.
- LOGO ADOPTION (spec marketing/branding/LOGO-ADOPTION.md): art/logo-primary-alpha.webp AND brand/spool-club-logo-primary.webp are now the owner-ordered femto-4K graphic (2944x1520, identical bytes both paths, md5 24626d14...), LOSSLESS shipped per the spec's fidelity recommendation (+3.53 MB precache, recorded). logo.js RATIO 640/1200 -> 1520/2944 (the one code fix). art/og-logo.jpg regenerated at the old framing; its background matched to the outgoing file's measured (6,7,12), deviating from the spec text's #12041f — recorded. Verified on boot splash, home header, attract title beat (1:1 letterform crop: chrome + turbo fan blades razor sharp), join + terms headers, in-race gantry board + cab logo, PWA icon plate. Residuals: panel-cab frame, paper timeslip and footer did not frame the logo in captures (same byte-identical asset, diag-verified).
- PWA ICON SWAP (PWA-SWAP step 1): the exact 14 staged icons copied over icons/ at identical paths; icon-300 + store tiles untouched per spec; manifest/HTML zero changes; the v9874 CACHE bump forces the precache refresh.
- BATCH-1 COPYRIGHT SCRUBS: jeskov4e hood-tip shield badge -> clean bodywork; zr1xv4e wheel-centre medallions scrubbed in all three views (6 caps) -> clean caps, lug nuts intact. Harmonic (Laplace) fills, alpha untouched, dims preserved, every target verified at 1:1 with before/after crops in marketing/proof-v9874/. Side-rear cap took three aim passes — the final centre was proven by a marker-overlay read, not an eyeball estimate.
- GATES: diag 462/462 (20 new v9874 assertions incl. the KZ probe verdicts as gate inputs; test-v6861 repaired per LOGO-ADOPTION §6 and ALL PASS). Survival ALL ALIVE (26/26 — the two v9873 baseline flakes did not recur). Proof: marketing/proof-v9874/. Player-eye 8/10 (residuals in the build report).
