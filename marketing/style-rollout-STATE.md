# FLEET STYLE ROLLOUT — STATE

Owner approval Dec 26, 2026: "Roll out the style to the whole fleet, batch by batch."
Method = the v9962 pilot method exactly (marketing/strip-pilot-v9962/, commits e3504d90/13536ba5):
repaint via image edit with crowd-plate style anchors → scripted composite with the
ORIGINAL alpha grafted back (silhouette/canvas/wheels.js crosshairs pixel-identical) →
NAME LAW zoom scrub → per-batch pin-bust → bake → PIT WALL (canonical FAIL set
byte-identical) → push → live byte-verify + in-scene capture.

## TRIAGE (step 0, Dec 26, 2026)

Classified from contact sheets of every art/side/*.webp (98 files), by eye, under one rule:
- **PHOTOGRAPHIC** = a real-world vehicle class (car/truck/bike/kart/formula/dragster/rig/
  mower) rendered as a photograph or photoreal render → REPAINT.
- **ILLUSTRATIVE** = an original fantasy/concept machine (streamliners, needle craft, fang
  craft, jet trikes, neon bikes, concept hypercars) whose sprite is already the game's own
  concept art in the neon world → SKIP.
- DONE = pilot pair. EXCLUDED = stoolracer (parallel driver-first rebuild owns its art).

### DONE (2)
bentley (Clubroom), ct6v (One-Off) — v9962. Plus K's 7 strip poses — v9962.

### EXCLUDED (1)
stoolracer — parallel pass owns art/bikes/stoolracer.jpg, art/cut/stoolracer.webp, art/side/stoolracer.webp.

### NON-ROSTER FILES (2) — layer assets, not car sideArt; out of scope
maglev-canopy, maglev-tub.

### ILLUSTRATIVE — SKIP (25)
ackattack, bandit1216, carbonwraith, crimsoncapsule, driftfang, dunereins, floatfang,
hassserafini, hydrofang, lumentrail, machneedle, maglevneedle, nightforge, phantom,
podroller, railneedle, roadster2*, saltreins, snowkart*, sonicneedle, sonicpursuit,
stormarc, twinfang, wavefang, zr1xv4e*
(* = borderline call, documented: roadster2 smooth concept render; snowkart stylised
concept sled; zr1xv4e matte-carbon concept variant already carrying neon underglow.)

### PHOTOGRAPHIC — WORK LIST (68), in cars.js roster order
biturbo, gto288, p959, f40, callaway, xj220, r32, r33, r34, supra, rx7, z32,
gto3000, p993, p996, f488, amggt, rs6, m4, r35, turbos992, m720, fordgt, zr1,
nissanz, raptor, sf90, m5g90, p1, cosmo, stagea, legacyb4, alpina, vector, soarer,
sl65, f8, giulia, dbs, p997, s8, jesko, venomf5, wagoneer, sho, skyline2027,
saleens7tt, jeskov4e, hazardcrx, crxdrag, dawnscanner, nightscanner, apexformula,
indyapex, lightningbolt, salvanoscbx, chromerig, stackrig, crushking, mudking,
superkart, blendzall, jetkart, voltkart, nitromonster, nitroqueen, mowmonster, mc20
Borderline calls inside the work list (documented, repainting): chromerig + stackrig
(original rigs rendered as photographs of physical trucks), dawnscanner + nightscanner
(realistic custom wedges), apexformula + indyapex (photoreal formula renders),
salvanoscbx (photographic bike + baked rider), voltkart (realistic vintage rail kart).

## AMPUTATED-TIRE FLAGS (bottom-of-vehicle law — flag only, NOT fixed here)

Metric: FLAG-AMP = max wheel (cy+ry) in wheels.js DATA > 1.03 — the tire circle exits the
canvas bottom, so the tire is amputated in the sprite as drawn. Cross-check: the six
sprites whose bottom alpha row is one solid full-width band (amggt, biturbo, jesko, r34,
sl65, venomf5) are all in this list. The composite preserves original alpha by design, so
a flagged sprite keeps its geometry defect after repaint — style and geometry are
separate defects (SR-5 class; art re-export owns the fix).

Fleet-wide FLAG-AMP list (25): amggt 1.201, biturbo 1.282, callaway 1.033, ct6v 1.050
(pilot, already shipped — flag pre-existing), f40 1.030, gto288 1.108, hazardcrx 1.057,
jesko 1.205, mc20 1.032, nightforge 1.063 (illustrative — flag recorded anyway),
nitroqueen 1.050, p959 1.059, p996 1.030, r34 1.197, r35 1.047, roadster2 1.084
(illustrative — flag recorded anyway), s8 1.061, sf90 1.042, sl65 1.169, stagea 1.072,
stormarc 1.051 (illustrative — flag recorded anyway), venomf5 1.238, wagoneer 1.051,
wavefang 1.198 (illustrative — flag recorded anyway), xj220 1.030.

## BATCHES

Batch plan (roster order over the work list, ~12/batch):
B1: biturbo gto288 p959 f40 callaway xj220 r32 r33 r34 supra rx7 z32
B2: gto3000 p993 p996 f488 amggt rs6 m4 r35 turbos992 m720 fordgt zr1
B3: nissanz raptor sf90 m5g90 p1 cosmo stagea legacyb4 alpina vector soarer sl65
B4: f8 giulia dbs p997 s8 jesko venomf5 wagoneer sho skyline2027 saleens7tt jeskov4e
B5: hazardcrx crxdrag dawnscanner nightscanner apexformula indyapex lightningbolt salvanoscbx chromerig stackrig crushking mudking
B6: superkart blendzall jetkart voltkart nitromonster nitroqueen mowmonster mc20

### Batch 1 — SHIPPED v9964 (Dec 26, 2026)
Cars: biturbo, gto288, p959, f40, callaway, xj220, r32, r33, r34, supra, rx7, z32
Method notes: repaints generated with the crowd-band anchor; biturbo + gto288 needed a
second generation with strengthened flat-background wording (first pass painted a dark
shadow blob behind the car, visible through the original alpha's shadow fringe) — the
strengthened wording ("completely flat uniform background, no shadow/glow/halo/backdrop
shape") is the standard for all later batches. NAME LAW zoom scrub: no badges, emblems or
lettering on any of the 12 (nose/tail zooms checked). Hub alignment verified visually on
the QA sheets (the composite's blue-ring centroid check only applies to blue-ring wheels;
all other hubs verified by eye against the wheels.js pins).
FLAG-AMP in batch (flag only, geometry untouched): biturbo 1.282, gto288 1.108, p959 1.059,
f40 1.030, callaway 1.033, xj220 1.030, r34 1.197. SR-5 full-frame bake watch also names
f40 + callaway in this batch.
Gate: bake re-run — showroom-boxes.js byte-identical for all 12 (the only bake delta was
stoolracer, from the parallel pass's uncommitted sprite; not committed). PIT WALL 904/923
(902 baseline + 2 new v9964 assertions), FAIL set byte-identical to the round8 canonical
set. One in-step suite advance beyond the pin sites: the v9873 BUSTS r34 expectation
(9876 -> 9964), same pattern as its own v9876 advance.
Pins: sideArt ?v=9964 (12 cars, cars.js); cars.js ?v=9964 in index + join + sw SHELL;
CACHE spoolclub-v9964; striplive stays 9962, showroom stays 9963 (content unchanged).
Staging copies (composites + repaints): marketing/style-rollout-staging/batch1/ (untracked).
Live verification: Pages flipped ~7 min after push (commit 2f52fd44); all 12 sprites +
cars.js md5 byte-equal on www.spoolclubcars.com. In-scene captures (local rig against the
shipped tree — the VM's headless Chromium cannot egress to the live host; the captured
files are the md5-verified live bytes): marketing/style-rollout-captures/batch1/
v9964-drag-f40-portrait.png (Addio staged vs One-Off, K flagging) and
v9964-drag-supra-landscape.png (Ironblock in the near lane) — both render in the brand
style, wheels seated. Batch 1 score: 9/10 (two regenerations needed on background
discipline; method hardened for later batches).

### Batch 2 — NEXT (resume point)
Cars: gto3000, p993, p996, f488, amggt, rs6, m4, r35, turbos992, m720, fordgt, zr1
FLAG-AMP in batch: amggt 1.201, r35 1.047. SR-5 bake watch also names p993 + m4.
Watch items: m4 carries a small colourful door sticker in its photo art (game's own
sticker class — inspect the repaint at zoom; no real brand marks may survive); f488 is at
?v=9911 (not 9876) in cars.js; zr1 also at ?v=9911. Suite expectations touching this
batch: the v9873 BUSTS block asserts m4 at 9876 (advance in step when m4 ships); the
wave1 chain asserts the 9911 group (driftfang, zr1, sf90, f8, f488) — advance zr1 + f488
in step. Use the strengthened flat-background prompt wording from batch 1 from the start.
