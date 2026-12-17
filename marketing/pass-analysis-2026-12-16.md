# Spool Club — every-pass analysis (2026-12-16, baseline v7029)

Method: full git history (690 commits, 561 versioned subjects, v1→v7029),
current tree sizes, v7029 itch zip contents, owner verdicts in transcript.
No pass was judged by its own ship report.

## The numbers that indict

- 432 commits dated Dec 16 + 60 dated Dec 17 (UTC rollover): the version
  number (7029) counts micro-batches, not improvement passes. Owner already
  ruled batched micro-iterations = one pass.
- Theme churn (subject match, overlapping): race/exhaust 184, cars/specs 161,
  wheels 68, attract 61, store/credits 58, fix/regression 56,
  garage/collection 50, marketing/docs 42, branding/logo 34, audio/video 29,
  nav 20, P2 9. P2 — a headline feature — got the least work and is still
  not fully functional. Attract+wheels got 129 passes and owner is still
  unhappy with both. Effort went where iteration was easy, not where value is.
- 231 commits match slip/declutter/batch: the cycles.js stat-batch factory.
  cycles.js is now 8,217 lines / 1.06 MB — bigger than index.html
  (5,048 lines) — with 243 batch functions and 238 version-range banners
  ("forty-sixth pass of each race day vs rest"). This is the single largest
  slop class in the game: generated stat permutations no player asked for,
  shipped in every download, slowing parse on phones.
- diag/ churn: 20,134 changed lines across history, 528 test files — more
  churn than index.html itself (17,500). Tests asserted markers, not the
  player surface; invisible cars, blank attract, ghost wheels and lost
  exhaust all shipped past green diag suites. Proof machinery outgrew proof.
- marketing/ is 9.5 GB on disk; repo working tree ~20 GB, .git pack 745 MB.
  None of it ships, all of it slows every clone/backup/pass.
- v7029 zip: 563 files, 49.1 MB uncompressed, 512 art files. Byte-identical
  duplicates ship twice: logo-primary = logo-primary-alpha (476 KB ×2),
  nightmeet backdrops = uploaded drag strips (726 KB ×2), crew rider/pilot
  = uploaded copies (275 KB ×2). ~1.9 MB of pure duplication.

## Era verdicts

1. **v1–v176 (Dec 7–15) KEEP.** Real game built: garage, drag strip, stages,
   PWA, cards, store packet. Dense, mostly additive, owner-shaped.
2. **v214–v3957 batch factory (Dec 16) CUT.** Hundreds of slip-stat batches
   + declutter folds. Declutter was treating a disease the batches caused.
   Keep only: lifetime truth/local dates, PB chase basics, art decode gate.
   The rest is unusable nonsense by the owner's own test — it does not make
   racing, collecting, or returning tomorrow better.
3. **v4894–v5877 surface discipline KEEP.** Nothing-blocks-racing, overlap
   kills, one hero logo, INSERT COIN attract target, spec labels, audio
   expansion, checkout seller truth. This is refinement, not churn.
4. **v5901–v6189 attract/nav thrash MIXED.** Side-profile → cinematic →
   best-gameplay → rebuild → no-scroll pagination: four attract directions
   and a nav that hid the race. Survivors: storyboard target, six-door nav
   (v6549/v6645), P2 QR. Pagination and side-profile attract: dead, correctly.
5. **v6213–v6669 wheels (8 owner-counted passes) KEEP THE LAST STATE ONLY.**
   Drivetrain truth, baked tire+rim, tire-measured fit, solid blur disc are
   real. Every intermediate (ellipse fits, eyeballed centers, vivid brand
   layer v6597→reverted v6621) was waste caused by measuring from the rim
   and eyeballing instead of pixel-measuring the tire first.
6. **v6693–v6957 attract/storyboard MIXED.** Storyboard spec, identifiable
   launching cars, uploaded art, primary-logo-only: keep. Four attract
   rebuilds in one evening because each shipped stills/composites as
   "cinematic": the process failure, not the art. Current attract is
   animated plates — honest label, not the realistic video owner ordered;
   blocked on AI video budget, prompts saved.
7. **v6981–v7029 regression repair KEEP.** Bake poison guard, exhaust
   restore, good-parts lock, baseline tag. This is the correct pattern:
   root cause proven, locked part named, regression capture required.

## Keep / cut / fix (baseline law going forward)

KEEP (locked, regression-capture every shared-code pass): exhaust all
staging phases; baked wheels + poison guard; primary logo only; six-door
nav; four buttons; attract video+boxes/one QR/tiny peek; storyboard spec;
identifiable cars; crew/backdrop art; Tesla roles; 96 roster + specs;
original branding; race loop; original audio.

CUT (next refine pass, in order):
1. cycles.js batch factory → keep a small honest stats core (best ET/MPH,
   PB progression, streak, log export); delete the permutation batches.
   Target: cycles.js under 1,500 lines, zip −0.8 MB, faster phone parse.
2. Duplicate art in zip (logo ×2, backdrops ×2, crew ×2) → one canonical
   path each. −1.9 MB, zero visual change.
3. diag/ → one regression suite for locked parts + race/attract/nav/P2
   flows; archive 528 per-pass tests out of the working tree.
4. marketing/ 9.5 GB → move proofs/zips out of repo tree; keep docs + final
   key art only. Stops every pass dragging gigabytes.

FIX (real defects, not polish):
1. P2 phone-join: reload sequence, heartbeat-as-join, validator holes,
   reconnect, identity binding, first-race-free accounting + real
   host+phone verification. 9 passes was never enough.
2. Attract motion: cars must drive down the track; regenerate true video
   when budget resets from saved prompts. Until then label plates honestly.
3. Wheels: owner still unhappy — next pass is visual (rim readability at
   speed on laptop capture), not another fit formula.
4. Audio 160→180–240 distinct + ear-check mix; side sprites 620px hi-res
   regen for true 5/5. Screenshot gate stays closed until then.

## Process rule (why good parts kept dying)

Every regression tonight — exhaust, invisible cars, blank attract, ghost
wheels, dull branding — came from a shared-code pass verified by markers
instead of looking at staging/burnout/race/attract captures. Baseline rule
stands: no pass ships without those four captures eyeballed, and any locked
part intentionally changed is named in the ship report. A pass that cannot
show a player-visible improvement is not a pass; it does not get a version
number.
