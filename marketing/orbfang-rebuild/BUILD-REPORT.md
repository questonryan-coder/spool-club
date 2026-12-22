# ORBFANG REBUILD — STAGING BUILD REPORT (Dec 22, 2026)

Status: **PREP COMPLETE, SHIP QUEUED.** The build is fully designed, art-finished,
physics-calibrated and patch-verified, staged in this folder. It ships as the next
version after v9897 (wheel pass) and the effects truth pass, per the owner-locked
run order (PROGRAM.md updated). Nothing here has touched the live build — the two
in-flight passes own the tree until they land.

## What was built

- **Identity**: Wavefang → **Spool Club Orbfang**. Make Spool Club, model Orbfang
  (Fang lineage, no collision). id `wavefang`, slot #84, Monster — unchanged keys.
- **The return**: the car was PARKED (v9843, unreachable in every surface). The
  patch moves its record PARKED → MONSTERS, per the v9855 return rule — a machine
  that can be driven on a dragstrip returns. PARKED 5 → 4. Verified by script.
- **The machine**: hydroplane hull on four RUBBER SPHERE wheels in wide flared
  arches, wide body kit, front canards + splitter, exposed TWIN TURBOS AS THE
  TAILLIGHTS feeding a five-stack heat-discolored exhaust bank over the stern,
  teal underglow, full retro livery (teal/cream/burnt orange) with ORBFANG
  script, 84 roundel, and the canonical Spool Club logo asset at badge scale.
  One livery only — the second-livery amendment was cancelled by the owner
  (it belongs to a different car in Full Mutation; nothing was built for it).
- **Art**: transparent cutout at the house side-art standard (2800×821 RGBA) —
  the owner deliverable — plus 1200×800 card art and size-readability proofs.
  At 520 px (in-race size) the spheres, stacks, turbo glow, script and roundel
  all still read.
- **Specs — measured**: new `sphere` physics class + MTUNE {dz:0, ks:5.954};
  card reads **2.55 s 0–60 / 9.09 s @ 185 mph / 330 mph top**, every number a
  sim output of the game's own integrator (sim ET 9.087 = 0.028% off card;
  0–60 sim 2.546 vs card 2.55; mile 19.47 @ 326). Roster-invariance proven:
  every other car's sim ET is byte-identical stock vs patched.
- **Effects record**: all five stack outlet coordinates, both turbo-glow
  anchors, and the underglow anchor measured from the finished art and recorded
  in SPEC §4 — the effects pass never has to guess where this car's fire
  comes out.

## Honest player-eye score (staging): 8.8 / 10

The machine itself is the strongest Monster concept on the roster — the cutout
sells it at every size, and the spec is finally honest. Held back from higher:
(1) it is not yet IN the game — no in-race captures exist until integration,
and a car is only real when it stages; (2) sphere seating coordinates are
art-measured and still owe the v9897 wheel-fit verification at integration;
(3) the driver assignment DRIVERS.md requires is an integration step, not done.

## Files

- `SPEC.md` — full build spec, geometry/effects records, integration checklist.
- `orbfang.patch` — the complete code change (cars.js, physics.js, wheels.js).
- `art-staging/orbfang-side-final.webp` — the cutout (owner deliverable).
- `art-staging/orbfang-card.jpg` — card art. `art-staging/proof-*.jpg` — size proofs.
- `scratch/` — calibration + verification scripts and generation sources.

---

# SHIP RECORD — v9899 (Dec 22, 2026, integration crew)

**VERDICT: SHIPPED + LIVE-VERIFIED.** The Orbfang is in the game. Cache
`spoolclub-v9899` on both branches (origin/master + origin/v9845-characters).

## What landed

- **Record move, exactly the staged patch:** `wavefang` PARKED → MONSTERS as
  **Orbfang** (cls `sphere`, awd, `stream:true`, sway gone, price 600 / value
  2400), card = measured truth **2.55 / 9.09 @ 185 / 330**. PARKED 5 → 4
  (Hydrofang, Floatfang, Driftfang, Rail Needle stay parked). Active roster
  91 → 92. Pre-parking saves resolve by id — the id never changed.
- **Physics:** `sphere` CLASS + `wavefang` MTUNE, as staged. Adapted verify
  (stock = git HEAD v9898, patched = shipped tree): **VERIFY CLEAN** — card
  reproduced (sim ET 9.087 vs 9.09, 0.028%; 0–60 sim 2.546 vs 2.55), every
  other roster car's sim ET byte-identical.
- **Art at canonical paths:** `art/side/wavefang.webp` (2800×821, the final
  cutout) + `art/bikes/wavefang.jpg` (the card painting). Front/rear plates
  untouched (not part of the rebuild).
- **Wheels:** the patch's wheels.js hunks were NOT applied wholesale — they
  predated the v9897 DATA refits and would have reverted them. Three targeted
  edits instead: DATA `"wavefang":{"d":"awd","w":[[0.188,0.656,0.159,0.542],
  [0.690,0.708,0.128,0.438]]}`, EXH centroid `[0.139,0.073]`, FAMILY
  `"sphere"`. FAMILY is registration metadata; the discs render generically
  from the sprite's own pixels at the DATA boxes.
- **Driver (DRIVERS.md Law §3):** new regular **Rae "Wake" Callister**,
  water-record chaser, medallion #1abc9c, assigned in drivers.json +
  drivers-data.js (content-identical, meta.version pinned at
  v9863-drivers-1 per the diag) and written up in DRIVERS.md (counts
  92 / 72 / 92, parked 4). She renders in-game on the pick panel.
  Side effect, now truthful: the Legend unlock's required set grows 90 → 91
  (it is computed from the book; Orbfang is a regular-driven car now).
- **Parade + rankings:** PARADE_IDS moves wavefang to her measured slot
  (between lightningbolt 9.00 and dawnscanner 9.2); the rankings doc gains
  **#19 Orbfang — 9.09s @ 185 MPH · Monster**, renumbered to 85 entries,
  header 85 active / 35 Monsters, parked-tail Wavefang line removed.
  ROSTER-NUMBERS row 84 → Orbfang / MONSTER / 2400.
- **The catch the prep could not see — a NEW CLASS NEEDS ITS BAY:** the
  first capture run threw `bayName: Cannot read properties of undefined
  (reading 'name')` — the garage groups Monsters by `cls`, and `sphere`
  existed in NO class map: `bayName` fell through to `SETS['sphere'].name`
  (crash, which also broke the race wiring behind it), and CLSMETA / CLSHOP
  had no sphere section (she would have been invisible on both shelves).
  Fixed in index.html: `sphere:"🔮 Sphere Bay"` + bayOrder entry,
  CLSMETA `sphere:["🔮 Sphere Monsters", …]`, CLSHOP
  `sphere:"🔮 SPHERE MONSTERS"` — all three verified rendering in-game
  (garage bay header "🔮 Sphere Bay · 1 car", shop shelf "SPHERE MONSTERS").
  Pinned in the diag so the next new class cannot repeat it. nosWindow /
  burnLabel / engine-archetype chains all carry safe fallbacks for an
  unknown cls — audited, no other cls-keyed surface breaks.

## Diag

753/767. Fail set **byte-identical to the v9898 baseline** (745/759, same 14:
the known browser-probe wobble set + the pre-existing PARKED staging fail) —
zero new fails, zero fixed. All 8 new v9899 checks PASS (record, card truth,
parked 4, physics, wheels, driver, sphere surfaces, busts). Pins advanced:
roster counts (42 MONSTERS / 4 parked), drivers required 90 → 91, parade
chain, WAVE1 side dims [2800,821], WAVE1 bust exception for the rebusted
side art, drivers-data bust.

## Proofs (marketing/proof-v9899/, direct captures of the shipped tree)

- `staging-orbfang-landscape.png` — at the line vs Podroller: parked law
  holds (telemetry discs 0, sprite alone), spheres seated in their arches.
- `launch-orbfang-landscape.png` + `zoom-launch-rear-wheel.png` +
  `zoom-launch-front-wheel.png` — both discs driven (AWD), tread continuous,
  hubs centered, no offset/doubled disc (the v9897 defect class); launch
  smoke on the driven spheres; stack flames leave upward off the bank.
- `topend-orbfang-landscape.png` + `zoom-topend-rear-wheel.png` — 161.6 mph
  mid-run, streaks on, spheres spinning true.
- `finish-orbfang-landscape.png` — stripe frame (telemetry 286 mph in the
  combo-boosted run; the bot's played ET 7.15 vs the 9.09 physics card is
  the roster-wide shift-bonus mechanic, not card drift — card truth is the
  sim, pinned by verify + diag).
- `pick-panel-orbfang.png` — panel reads "Spool Club Orbfang … 6800 hp ·
  0–60 2.5s · top 330 mph · Concept ¼ ≈ 9.09s @ 185 mph", select shows
  "Orbfang (0–60 2.5s)", driver line "Rae "Wake" Callister · water-record
  chaser".
- `garage-orbfang-card.png` — garage card under the "🔮 Sphere Bay" header:
  "#84 · Spool Club Orbfang · 6800 hp · Monster class", new card art.
- `inrace-520px.png` — the car at 520px in-race width: script, roundel,
  spheres and stacks all read.
- `wheel-data-overlay.png` — the DATA disc geometry (renderer center/radius
  formula) over the final art; fit judged on the in-motion zooms per the
  v9885 mask law (disc alpha dies inside the sidewall; rim context never
  rotates).
- `evidence.json` — capture telemetry (pick verified `wavefang` through the
  real #drag-car select; per-shot __wheelMotion).

Capture method notes (for the next crew): there is NO `spoolclub_pick`
storage key — set the pick through `#drag-car` and verify
`__spoolP2.state().pick`; the attract/intro overlay (TAP TO SKIP) can cover
hub/garage shots — dismiss it before framing; element screenshots of garage
cards race the smooth scroll — clip from a settled viewport instead.

## Live verification

md5 MATCH on the live origin for index.html, sw.js, cars.js, physics.js,
wheels.js, story/drivers-data.js + art/side/wavefang.webp; live CACHE reads
`spoolclub-v9899`. (Hashes in the ship log below.)

## Honest player score: 9.0/10

She is the best-looking return the game has had: the art is spectacular and
reads at every size, the spheres genuinely work (AWD discs, parked law,
factor-model stack flames), the card is measured truth, and she arrives
with a driver, a bay, a parade slot and a ranking — a full citizen, not a
record pasted in. Held back from higher: the in-race combo run (7.15s)
flatters her card by the roster-wide shift-bonus margin, which a new player
may read as card drift; and the sphere disc patch leans on the v9885
center-proof correction (+6.5/−4.9px front) rather than a natively perfect
center — invisible in play, noted here because this report is where the
next wheel audit starts.

## Out of scope, disclosed

- `marketing/car-perfection-audit-2026-12-18.md` still describes the old
  Wavefang in four places — a dated historical audit; per SPEC §7.6 history
  is not rewritten. The rankings doc's parked tail likewise still lists
  v9855 returnees as parked (pre-existing staleness, not this car's).
- The intro wiring (staged 4K) is the next queue slot, with its owed phone
  load check — untouched here, per assignment.

Ship log — live md5 (local == live origin, verified on poll try 15; Pages served v9898 bytes through try 14):

- `index.html` — 13cd9f1860eb9d3af153f059cf4bb778
- `sw.js` — 91017197d064d986ba74662ab6f78ff3
- `cars.js` — 62be76b1ae86c48351049f3b4bf09823
- `physics.js` — bb50306982ad5b0d1c8c80f97c22f653
- `wheels.js` — 5df98f68a72cb33e6466a6cb67e3c912
- `arcade-pack.js` — 7228d6f45119c90562d4a5e44707a975
- `story/drivers-data.js` — e3a9d9876d8a06fd5372dbd9d9f5bbc1
- `art/side/wavefang.webp` — ca8df9087d92d2f92ab6d8f8676a284c
- `art/bikes/wavefang.jpg` — e3bb368644c8792a1fee826acfd5c36e

Live CACHE: `spoolclub-v9899`. Branches: origin/master + origin/v9845-characters at 12a6c2a3 (build 63f032d5, busts 3c5f880f, report ba87bd42, sources 12a6c2a3).
