# v9866 — THE SOUNDS PASS: the track learns to make noise

**Status: WORK COMPLETE, DEPLOYMENT HELD.** Built Dec 19–20, 2026 (10/10 list item 2, owner-approved Dec 19 18:52). Per the sequencing law, v9866 stamps and ships only after the live site serves v9865. At report time the live site serves **v9862** (v9863 staged, v9864/v9865/v9867 in flight in this same worktree — 49 changed files, HEAD still `619eefcf`). Nothing was stamped, committed, or pushed by this pass. Ship step when the gate opens: re-run full diag + survival on the settled tree, stamp v9866 (sw.js cache rev + tracksfx bust), commit, push branch → fast-forward master, live byte-verify (the v9861 path).

**Architecture.** One new pure model + one synthesis layer + four wiring points:

- `tracksfx.js` (NEW) — the factor→sound-parameter law, node-loadable like `consequences.js`, zero WebAudio/DOM at load. Diag asserts the law directly; `sfx.js` only synthesizes what the law prices.
- `sfx.js` — a dedicated **track bus** (`trkBus`) feeding the existing master (master chain unchanged), plus five voices and a 140 ms mix poller. The poller ducks the bus to **0.32** whenever `__spoolVoice.nowPlaying()` is live (announcer outranks furniture), forces silence when muted, runs the hum's dead-man's switch and the scrape's idle stop.
- `index.html` — four surgical wiring points (wall contact block, split loop, scoreboard block, effects-factor publish). `~/workspace/announcer-final/` and the LIVE5 levels were **not touched** (nothing outside this worktree was modified at all).

No audio files, no loops, no constant beds anywhere in the pass — every sound below exists only while its factor exists.

---

## The sounds

### 1. Cone-strike knock — `coneKnock(mph)`
- **Factor source:** wall-contact **entry** in the v9864 lateral model (`Math.abs(P.lat) >= 3.42` transition). The cone row stands at the barrier base (`_trackY+10` row in the scene draw) — exactly the line the car crosses when it reaches the wall, so contact entry *is* the cone clip. Priced by the car's road speed at the clip, `P.v * 2.23694`.
- **Law (tracksfx.knock):** silent below 2 mph. Body frequency 340→150 Hz and peak 0.05→0.22 as speed runs 5→60 mph; plastic crackle stress ticks appear only above ~33 mph (`crackle > 0` when speed fraction > 0.55).
- **Synthesis:** sine body burst pitch-dropping to 52% (hollow plastic), triangle partial at 1.5×, highpassed rim tick; two short bandpass stress ticks on hard hits.
- **Level vs master:** peak 0.22 at a full 60 mph crack (through trkBus → sfx master 1.00 → −12 dB compressor); a 5 mph tick peaks 0.08.

### 2. Guard-wall scrape — `scrapeSet(sev, mph)` (continuous voice)
- **Factor source:** the same contact force the damage model banks — `_sev = min(1, |latV|/2 + 0.35)` — driven **per frame** from raceLoop while `|lat| >= 3.42`, and zeroed on the exact frame contact ends (else-branch).
- **Law (tracksfx.scrape):** gain = 0.015 + 0.115·sev (brush 0.055 at sev 0.35 → grind 0.13 at sev 1.0); band 700→2700 Hz with slide speed + pressure; Q 1.1→2.4. Zero force = zero gain.
- **Synthesis:** one persistent looped noise source through a bandpass, gain/frequency/Q slewed with `setTargetAtTime` (τ 0.05–0.08) — no zipper noise, no retriggering. The source stops itself after 1.5 s at zero gain. The v9864 `scrapeHit` tick is retained as the entry transient only; the old 0.25 s re-tick is superseded by this voice.
- **Level vs master:** ceiling 0.13 at full grind — deliberately under the engine stems; ducks to 0.32× under the announcer.

### 3. Floodlight hum — `humSet(beam)` (continuous voice)
- **Factor source:** `_beamA`, the v9857 beam factor (scene darkness × airborne smoke/dust), re-asserted every drawn frame at the `__effectsFX` publish point in drawScene.
- **Law (tracksfx.hum):** level = 0.016 × clamp(beam/1.15) — strictly proportional, capped **under the mix** by law; beam 0 = silence.
- **Synthesis:** 120 Hz mains stack — sine partials 120/240/360/480 Hz at weights 1.0/0.55/0.30/0.16 into one gain, slewed τ 0.3. **Dead-man's switch:** if the scene stops re-asserting the factor for >650 ms (player leaves the race scene), sfx.js kills the voice itself — no exit wiring exists anywhere else, and none is needed.
- **Level vs master:** ceiling 0.016 peak at the bus input — felt more than heard. Measured live in the demo session: hum level tracked 0.0086–0.0097 as the beam factor moved with smoke/dust; 120 Hz band energy confirmed in the recording (bandpass 120 Hz mean −32.9 dB over a staging window that includes engine idle).

### 4a. Marker-board rattle — `markerRattle(mph)`
- **Factor source:** the player's own car crossing a physical split board (the split loop in raceLoop, keyed `__mk` flags alongside the announcer's split calls; the finish split is excluded — that's the gantry, not a board).
- **Law (tracksfx.rattle):** silent below 40 mph (no pressure wave worth hearing — the 60′ board at 18.29 m is crossed at launch speed and correctly stays silent); peak 0.02→0.07 and duration 0.16→0.26 s as passing speed runs 40→160 mph.
- **Synthesis:** three loose bandpass noise hits (~130–190 Hz, decaying) plus a low sine thump — a board shuddering in its frame.
- **Measured:** 6 organic rattles across the demo session's races.

### 4b. Scoreboard relay click — `boardClick()`
- **Factor source:** a lane's posted ET on the top-end boards actually **changing** (value comparison in the scoreboard block of drawScene — the boards only update when the finish zone is in frame, per the shipped v9861 rendering, so the click fires exactly when a board posts).
- **Law (tracksfx.relay):** a relay is binary — no change, no click; the clack itself is constant (peak 0.05, 2.9 kHz highpassed tick + a settle tick 55 ms later).
- **Measured:** 4 organic clicks in the demo session (two boards × two completed passes whose finishes the camera framed).

### 4c. Catch-net shiver — DELIBERATELY VOICELESS
No honest factor exists: no shipped car state ever reaches the sand trap (failures pull up or pull to the wall; finishers brake in the shutdown). `tracksfx.catchNet()` returns `null` by design, with the reason recorded in the module. It gets a voice the day a runaway state ships — not before.

**Player-only note:** the knock and scrape key off the player's lateral model. The rival has no lateral state (its trouble is scripted stumbles), so rival wall contact is silent — stated, not hidden.

---

## Verification

- **Diag: 377/377 PASS** on the tree state this pass was built against, including **10 new v9866 checks**: model purity, silence at zero factors across all six laws, knock monotonicity (5 mph tick vs 60 mph crack), scrape gain ∝ force, hum ∝ beam with the 0.016 ceiling and true 120 Hz stack, rattle 40 mph floor, all wiring strings, single-bus mix law with the announcer duck poll, and the no-constant-beds structure (dead-man's switch + idle stop).
- **Demo session (headless, tap-recorded, zero page errors):** hum live and tracking (0.0086–0.0097), duck measured at 0.32 while the announcer was speaking and 1.0 while silent, 6 organic rattles, 4 organic relay clicks.
- **Organic wall contact was NOT reached** in two deliberate attempts (smoked-out burnout + ~0.9 s-late shifts): under the current v9864 drift tuning the lateral model peaks well short of the 3.42 m wall in demo conditions, so `knocks` stayed 0 in live play. The knock + scrape are therefore demonstrated in the demo video by driving the sfx surface at factor-true values (coneKnock at 58 mph; scrape ramp sev 0.4→0.85→1.0 at 40→95→130 mph, then release) over the live night scene — labeled surface-driven here and in the capture report, never passed off as gameplay. The wiring itself is diag-asserted and the entry path is the same one the v9864 damage banking uses (proven live in v9864's own captures).
- **Survival: NOT completed.** A run against the current tree was interrupted by a service restart (log lost with /tmp) at 15 ALIVE / 5 LOADED-BUT-DEAD — all five downstream of one external root cause: `ReferenceError: spoolFullName is not defined`, from the in-flight v9865 wiring (zero occurrences in v9866 files; index.html was edited by a sibling at 02:18, after this pass's clean demo session). The same mid-merge churn later broke the diag harness's attract.js eval (`window is not defined` in a sibling-edited block) after this pass's 377/377 run. **Survival must be re-run on the settled tree as part of the ship step** — the 26/26 target stands for the stamp, not claimed here.

## Demo video (ffprobe-verified: h264 + AAC)

- [sounds-demo-v9866.mp4](sandbox://workspace/spool-club-v9845/marketing/proof-v9866/sounds-demo-v9866.mp4) — 47.2 s cut: a night race under the hum (staging idle → launch → splits rattles → boards) + the surface-driven contact pair (cone crack + scrape ramp) over the live scene. Audio = all four game AudioContexts tap-mixed in true wall-clock alignment (the house record-credits method).
- `sounds-session-full-v9866.mp4` — the uncut 176 s session the cut was taken from; `demo-capture-report.json` — marks, per-segment `trackState()` samples, and the organic/surface-driven accounting.

## Honest score — 7/10

As a player with ears: the hum genuinely changes the room — the track feels *powered* at staging, and it breathes with the smoke exactly like the light does. The rattle is the surprise hit: boards you used to pass in silence now answer the car, and the relay click makes the top end feel mechanical and real. The duck works — KONG talks straight over the furniture without a fight. What's missing is proof of the two headline contact sounds in anger: the knock and scrape are law-true and wired to the real event, but until a car actually reaches the wall in a recorded run they're demonstrated, not witnessed — and under current drift tuning the wall is hard to reach at all, which is a v9864 tuning conversation, not a sound-design one. Nothing sounds fake or loops; the scrape's band can get bright at sev 1.0 (2.7 kHz) — authentic for steel, worth an owner's ear before it ships.

---

## SHIPPED — v9866 (Dec 20, 2026)

**Commit `54d2dc15`** on `v9845-characters`, fast-forwarded to `master`. Five files only: `index.html`, `sfx.js`, `sw.js` (CACHE `spoolclub-v9866`), `diag/test-v9837.js`, `tracksfx.js` (new). Zero v9867/v9868 content in the commit (staged diff grepped: no dust/bottoming/attract-shutdown/art paths).

**Live byte-verify: 4/4 MATCH** — `index.html`, `sfx.js`, `sw.js`, `tracksfx.js` fetched from www.spoolclubcars.com hash-identical to the commit blobs (the apex domain 301s to www; verify against www).

**Diag on the shipped tree: 403/403** (392 prior + 10 v9866 + 1 hotfix), run twice.

**Owner hotfix (Queston, Dec 19 21:09) — IN THIS SHIP.** `drawK` early-returns when `(phase==="racing"||phase==="done") && (gear>=1 || (single-speed && P.launched))`: K works the line through idle/burnout/tree and gear-0 racing, leaves at the player's first shift, and never reappears at the stripe (verdict still lands in result text + announcer). Foul is pre-launch (gear 0), so her thumb verdict still shows; gear resets to 0 between races (verified in `clearRaceState` and race start), so she is back at the line next race. Proof on the shipped bytes (`probe-k-timeline-v9866.js`, drawImage counting, zero page errors): she draws at staging and keeps drawing through gear-0 racing; from the first gear≥1 sample her draw count never advances again, through `done` — verdict all TRUE, twice. Captures: `cap-hotfix-staging-k.png` (K at the tree, "Any day now.") and `cap-hotfix-postshift-nok.png` (ET 2.886, 40 MPH, gear 2/5, past the 60′ board, no K — eyeballed).

**Sounds demo re-shot on the shipped bytes** (`record-sounds-v9866.js`, zero page errors): bus live; duck measured 0.32 under the announcer at staging/done, 1.0 mid-race; hum live at 0.0086–0.0100 tracking the beam; **6 organic marker rattles** and **4 relay clicks** across two races; the contact pair remains the labeled surface-driven segment (coneKnock at 58 mph, scrape live) — organic wall contact still not reached under v9864 drift tuning, same disclosure as the build report. Deliverables refreshed: `sounds-session-full-v9866.mp4` (88.0 s) and `sounds-demo-v9866.mp4` (49.3 s cut, h264+AAC, ffprobe-verified).

**Survival: 20/26 — read this before quoting it.** The six LOADED-BUT-DEAD (xbox achievements, P2 WS handshake, Standard Run founder door, attract cast poster, announcer single-voice overlap, scale-law drawn order) fail **identically on the pristine v9865 HEAD tree** in a same-conditions control run — including the announcer overlap (HEAD control: maxSim=2, a 0.01 s double-start). Earlier in the evening the same suite read 25/26 on the staged tree; the harness/environment has drifted since (WS path, profile, timing), and every one of the six fails the same way with or without v9866. **Zero v9866-attributable regressions; 26/26 is NOT claimed.** The drift itself is flagged for whoever owns the survival harness.

**Ship-night incident + reconstruction disclosure (plain).** Mid-ship, the VM restarted and wiped /tmp, destroying the staged blobs and the backups — and the worktree's uncommitted lane files (index/sfx/sw/diag/attract/wheels) ended up reset to HEAD. That lost two things: (1) v9866's own uncommitted wiring, and (2) **v9867's completed-but-unshipped in-tree hunks** (index dust/bottoming/attract-shutdown, sfx `bottomHit`, wheels factors, attract parity, its diag block), which had never been committed anywhere. v9866 was rebuilt before shipping: the index hunks, sfx voices block, diag pin updates and the hotfix were recovered verbatim from the ship session's captured diffs; the **sfx.js track-bus block and the diag v9866 block were reconstructed to this report's spec** (same law, same asserted strings, same API surface) and then re-verified end to end on the shipped bytes — diag 403/403, the demo numbers above, the hotfix timeline proof. v9867's code was **not** reconstructed (out of this ship's scope): its BUILD-REPORT (`marketing/proof-v9867/`), capture tools (`marketing/.tools/capture-v9867-*.js`), bottoming trace JSON and proof captures survive, and the v9867 lane must re-derive its hunks from those artifacts before its ship. v9868's worktree art/merch changes were outside the reset files and are intact. Standing fix applied: staging/backups for this ship were kept under `~/workspace/.ship9866/`, never /tmp.
