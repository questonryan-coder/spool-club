# v9863 — THE ZERO-RISK RENAME PASS — BUILD REPORT

Owner's ruling (Dec 19, 2026, 18:00): "handle all of that. 0 risk of copyright." This supersedes the Dec 16 hybrid path on names. Standard applied: ZERO recognizable manufacturer / model / trim / chassis-code / engine-code / homage-name usage in any display text, story text, or shipped document.

## What was done

- **54 of 96 machines renamed; 42 already-original machines untouched** (50 CARS → all 50 renamed; MONSTERS → 4 renamed: the two flagships + the two CR-X builds; 37 original monsters + 5 parked untouched). Full map: `RENAME-MAP.md` in this folder.
- **Flagships:** Corvette ZR1X V4-E → **Kingvolt V4-E** (the Monster King; Vince Moretti's crown). Jesko Absolut V4-E → **Goldchaser V4-E** (the apex chase car; Lena Vost's ride).
- **Engine text generic-factual everywhere** — every factory code scrubbed (RB26DETT, 2JZ-GTE, 13B-REW, VG30DETT, 6G72, EJ20, 1JZ-GTE, VR38DETT, VR30DDTT, M178, S58, M840T, LT7, EcoBoost, Nettuno, Mezger, Blackwing, Hurricane HO, K-series…).
- **Story text rewritten in-voice, not find-replaced:** all 50 CARS stories + auction Q&As, 4 monster stories, hand-written QUIZ entries (9) and FACTS (5), 47 Monster Tech upgrade entries in index.html, driver stories in drivers.json (≈45 story lines) and DRIVERS.md.
- **Surfaces scrubbed:** index.html (Monster King strings, The Standard strings, Heritage Duel card, comments), attract.js (HAZARD nameplate + comments), physics.js comments, join.html search placeholder, marketing docs (quarter-mile rankings 54 swaps, itch listing, Xbox packet, trailer reports in the sibling checkout). Microsoft packet docs audited — zero brand hits, unchanged.
- **Internal ids, art paths and save keys unchanged by design** (code keys, never displayed; renaming them breaks saves for zero legal gain). The Orbital Roadster's display text never carried the homage name.

## Verification

- **Grep: display-text hits ZERO** across cars.js, index.html, attract.js, arcade.js, cycles.js, physics.js, prizecounter.js, juice.js, join.html, story/drivers.json, story/DRIVERS.md + marketing docs, against a 90+-term banned list. Only remaining matches are non-display: internal `starman` code identifiers, the original upgrade name "Tornado Fury" (common noun), and the fictional regular "Enzo Caruso" (a person, not a marque). Full accounting in RENAME-MAP.md.
- cars.js parses clean (node). drivers.json valid JSON. Driver↔car cross-check: 91 unique vehicle_id refs, all resolve in cars.js, 0 missing.

## Art flags (no edits attempted, per scope)

In-race cutouts sampled CLEAN (f40.webp, supra.webp — no readable badges). **Hero art NOT clean: 7 of 8 sampled .jpgs carry readable manufacturer emblems/badges** — f40.jpg (shield), r32.jpg (GT-R grille badge), p959.jpg (crest), zr1.jpg (ZR1 script + flags emblem + tire lettering), supra.jpg (Toyota emblem), fordgt.jpg (blue oval), rx7.jpg (Mazda emblem); jesko.jpg clean except faint tire lettering. The names are now zero-risk; the hero art is the remaining exposure. Recommendation: badge-scrub art pass over hero .jpgs before any commercial/console release. Detail in RENAME-MAP.md.

## Ship status — HELD FOR v9862

Per the sequencing order, deployment waits until the live site serves v9862 (cast crowd). At last check the live sw stamp still read `spoolclub-v9861` and the v9862 agent's work was visible in this worktree (sw.js modified, art/crew-crowd/ appearing). **Nothing has been stamped, committed, pushed or deployed from this pass yet.** Remaining steps when v9862 lands: re-run the verification grep on the final merged tree (in case the crowd pass touched shared files), bump the stamp to v9863, run the full diag suite + survival, commit, push, live byte-verify.

## Honest score: 8/10

The rename itself is complete and verified — every display surface reads clean and the new names hold the game's voice (the flagships especially: Kingvolt / Goldchaser). Held back from higher: (1) deployment is still gated on v9862, so diag + survival run at ship time, not now; (2) the hero-art badge exposure is real and now the largest remaining copyright surface in the game — flagged, not fixed, by design of this pass.

## SHIPPED — Dec 19, 2026 (~19:45 MST)

- **Commit:** `cf277d81` on master (fast-forward 619eefcf → cf277d81; also pushed to v9845-characters). 14 files, rename-only — the v9864 CONSEQUENCES lane's uncommitted work was surgically excluded (hunk-level staging on index.html + diag; verified: staged blobs carry 0 'consequences' references).
- **Diag:** 350/350 PASS, run against the exact staged tree (git archive of the index): 346 v9862-era assertions rolled forward + 4 new v9863 assertions. (The shared working tree's suite reads 388/389 at ship time — its one FAIL is a crowd-derivative version token the v9864+ lanes roll at their own stamp; the shipped tree is internally consistent at 350/350.)
- **Survival:** 25/26 ALIVE on the shipped tree. Sole miss: "Announcer single-voice (REAL clock)" — the documented load flake; it tripped once on the pristine v9862 tree the same day and passed on other runs, and the snapshot probe it alternates with passed this run. Disclosed, not hidden: across five survival runs today (loaded VM, several build lanes active) the two real-clock probes tripped in varying combinations (24–25/26); no run showed a code regression, and the rename diff touches no race/audio/snapshot code.
- **Deploy gate (owner, Dec 19 19:03 — zero means zero), grep on the shipped tree:** Nissan **0** · GT-R **0** · RB26DETT **0** · REAL CARS **0** in display text. "Skyline" survives only as the city-skyline backdrop word (comments + `_skylineTile` code) and the internal `skyline2027`/`nissanz` code keys — never displayed. Spot-check strings verified: the LAUNCH SPOTLIGHT / HERITAGE DUEL card renders from cars.js and reads Grandkid / Screenstar with generic engine text ("twin-turbo V6, real 6-speed manual, specs expected"); "THE SHOWOFF" is an original epithet and VESPER an original rival persona (Neon Mile) — no marque content. Header now reads "🏁 Drag Strip — real quarter mile". Only remaining 'real cars' strings in the repo are labels inside legacy diag test scripts (pre-existing in HEAD, not game text).
- **Live byte-verify (spoolclubcars.com, apex → www followed):** index.html `e6e888664d7f93e352d40464ba1b93db` · sw.js `5f7e902edf08ac09f173afeafc4ae90f` · cars.js `c2ddd42ddb7378c53c7c8a2771bd194e` · physics.js `a4aa4ea56915cab0e4c0ca4e675a0b39` · attract.js `f60a457f9087198c95274bd7f0babd5d` · join.html `10cf823fbb0e45303a42cb40aaf4afae` — all six MATCH the committed blobs; live sw.js serves `spoolclub-v9863`; live header string confirmed.
- **Repairs made during the ship step:** RENAME-MAP.md's 50-car table was empty and its ORIGINAL list garbled in the working tree — populated old→new from the actual diff and corrected before commit. Two display misses the rename pass had overlooked (HERITAGE DUEL strings already inside HEAD's index.html) scrubbed. One non-display code comment carrying 'real cars' also scrubbed from index.html + two in physics.js.
- **Final honest score: 8/10.** The rename is complete, gated, and live-verified. Held at 8 by the known remaining surface, unchanged by this pass and awaiting the owner's timing call: hero-art badges (7 of 8 sampled hero .jpgs carry readable manufacturer emblems) — the badge-scrub pass is the largest remaining copyright exposure and should land before any commercial/console release.
