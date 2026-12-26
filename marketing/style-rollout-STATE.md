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

### Batch 2 — SHIPPED v9965 (Dec 26, 2026)
Cars: gto3000, p993, p996, f488, amggt, rs6, m4, r35, turbos992, m720, fordgt, zr1
Method notes: strengthened flat-background prompt from the start — zero background
defects this batch. LESSON (prompt color words): the generation prompts named colors
from memory and were WRONG for 6 cars (gto3000 is white, p993 yellow, amggt yellow,
rs6 gray, r35 blue, m720 blue, fordgt blue, zr1 a red mid-engine car). The model
followed the source image over the words in every case except m4, which came out white
against its lime-green original and was regenerated with the correct color + the
explicit clean-fender instruction (its small "50"-style fender sticker is gone; the
lime livery is intact). RULE for later batches: read each car's color/form off the
actual sprite before writing its prompt, and diff colors explicitly at QA.
NAME LAW zoom scrub: clean on all 12 (amggt grille is plain slats, no star).
FLAG-AMP in batch (flag only): amggt 1.201, r35 1.047. SR-5 bake watch also names
p993 + m4.
Gate: bake byte-identical for all 12 (stoolracer-only delta, not committed). PIT WALL
906/925 (904 + 2 new v9965 assertions), FAIL set byte-identical to canon. In-step suite
advances: v9873 BUSTS m4 expectation 9876 -> 9965; wave1 chain batch-2 branch added,
9911 group shrunk to driftfang/sf90/f8.
Pins: sideArt ?v=9965 (12 cars); cars.js ?v=9965; CACHE spoolclub-v9965; striplive
stays 9962, showroom stays 9963. Staging: marketing/style-rollout-staging/batch2/.
Live verification: Pages flipped ~6.5 min after push (commit 2856ce35); all 12 sprites
+ cars.js md5 byte-equal on www. In-scene captures (local rig, md5-verified live bytes):
marketing/style-rollout-captures/batch2/v9965-drag-p993-portrait.png,
v9965-drag-m4-landscape.png, v9965-drag-amggt-portrait.png. Batch 2 score: 9/10 (one
regeneration for the m4 color; zero background defects with the hardened prompt).

### Batch 3 — SHIPPED v9966 (Dec 26, 2026)
Cars: nissanz, raptor, sf90, m5g90, p1, cosmo, stagea, legacyb4, alpina, vector, soarer, sl65
Colors read off the actual sprites before prompting (batch 2 lesson applied): nissanz
yellow, raptor blue truck, sf90 red, m5g90 gray, p1 orange, cosmo burgundy, stagea
silver, legacyb4 pale blue, alpina navy, vector black, soarer white, sl65 silver —
zero color defects, zero regenerations, zero background defects. NAME LAW zoom scrub
clean on all 12 (alpina's turbine wheels are clean design, no lettering).
FLAG-AMP in batch (flag only): sf90 1.042, m5g90 1.034, sl65 1.170. SR-5 bake watch
also names cosmo + alpina.
Gate: bake byte-identical for all 12 (stoolracer-only delta, not committed). PIT WALL
908/927 (906 + 2 new v9966 assertions), FAIL set byte-identical to canon. In-step suite
advances: v9871 BUSTS + v9873 BUSTS p1 expectations 9873 -> 9966 (maglevneedle keeps
9873); wave1 chain batch-3 branch added, 9911 group shrunk to driftfang/f8, and the
9941 pair shrunk to carbonwraith alone (alpina was hiding there — the chain caught it
on the first gate run, fixed in step).
Pins: sideArt ?v=9966 (12 cars; p1 from 9873, alpina from 9941, sf90 from 9911);
cars.js ?v=9966; CACHE spoolclub-v9966; striplive stays 9962, showroom stays 9963.
Staging: marketing/style-rollout-staging/batch3/. Live verification: Pages flipped
after push (commit c291addb); all 12 sprites + cars.js md5 byte-equal on www.
In-scene capture (local rig, md5-verified live bytes):
marketing/style-rollout-captures/batch3/v9966-drag-raptor-portrait.png (Raptor staged
in scene). Two further captures (alpina landscape, p1 portrait) were attempted twice
and failed on rig navigation timeouts — the second attempt ran against the post-v9969
tree while a parallel pass held uncommitted edits in it; the batch-3 sprites
themselves are md5-verified live, and the raptor frame proves the batch in scene.
Batch 3 score: 9.5/10 (cleanest batch yet — the read-colors-first rule eliminated
the regen class).

### Batch 4 — SHIPPED v9971 (Dec 26, 2026) — 11 of 12 cars
Cars: f8, giulia, dbs, p997, s8, jesko, venomf5, wagoneer, sho, skyline2027, saleens7tt
(jeskov4e DEFERRED to batch 5: its generation failed twice — the 2800x672 request
breached the generator's 4:1 ratio cap and the corrected 2800x704 retry hit a
generator internal error; its pin stays at 9874, untouched.)
Shipped on top of the parallel passes' v9967-v9970 (stool rebuild, driver batch, logo
law): pins advanced from cache v9970 / cars v9968. Colors read off the sprites first:
zero color defects. NAME LAW zoom scrub clean on all 11.
f8 SMEAR VERDICT: the known black smear (Pass 2 / J1 defect) survived BOTH the
faithful repaint AND a dedicated regeneration with explicit removal wording — the
generator treats it as design. The shipped repaint is the faithful one; the smear
remains a flagged pre-existing defect for its own fix pass, NOT introduced or worsened
here. FLAG-AMP in batch (flag only): jesko 1.215, venomf5 1.237, wagoneer 1.050.
SR-5 bake watch also names s8 + wagoneer.
Gate: bake FULLY byte-identical (no delta at all). PIT WALL 918/937 (916 + 2 new
v9971 assertions), FAIL set byte-identical to canon. In-step suite advances: wave1
batch-4 branch added, 9911 group shrunk to driftfang alone.
Pins: sideArt ?v=9971 (11 cars; f8 from 9911); cars.js ?v=9971; CACHE spoolclub-v9971;
striplive stays 9970, showroom stays 9967. Staging: marketing/style-rollout-staging/
batch4/. Live verification: Pages flipped ~5.5 min after push (commit 278603b6);
all 11 sprites + cars.js md5 byte-equal on www. In-scene captures (local rig,
md5-verified live bytes): marketing/style-rollout-captures/batch4/
v9971-drag-jesko-portrait.png, v9971-drag-wagoneer-landscape.png (School Run staged,
K flagging). Batch 4 score: 8.5/10 (jeskov4e deferred on generator errors; f8 smear
flagged unresolved by design of this lane).
Anchor note: the pilot's /tmp crowd-band anchor was lost to a /tmp cleanup mid-batch;
a replacement band was re-cropped from the pilot's own strip capture and is now
PERSISTED at marketing/style-rollout-staging/style-anchor-crowd-band.png — use it for
all later batches (do not rely on /tmp).

### Batch 5 — SHIPPED v9972 (Dec 26, 2026) — all 13 cars incl. jeskov4e
Cars: jeskov4e, hazardcrx, crxdrag, dawnscanner, nightscanner, apexformula, indyapex,
lightningbolt, salvanoscbx, chromerig, stackrig, crushking, mudking
jeskov4e's generation succeeded on the batch's first attempt — the batch-4 deferral
is CLEARED. Colors/forms read off the sprites first (these are wild custom machines:
twin-turbo wedges, open-wheelers, a streamliner, a baked-rider motorcycle, two rigs,
two monster trucks): zero color defects, zero background defects. hazardcrx kept its
own designed HAZARD door livery, rendered crisply (the car's identity graphic, not a
real brand mark). NAME LAW zoom scrub otherwise clean. apexformula/indyapex canvases
had changed to 2800x686 in the v9967 era — measured before generating (ratio rule:
2800-wide needs >= 700 tall at generation; composites rescale to canvas).
FLAG-AMP in batch (flag only): apexformula 1.054, indyapex 1.032, lightningbolt
1.039, chromerig 1.039, stackrig 1.048, crushking 1.087, mudking 1.078, hazardcrx
1.000. SR-5 bake watch also names salvanoscbx, chromerig, stackrig, crushking,
mudking, indyapex in this batch.
Gate: bake byte-identical. PIT WALL 920/939 (918 + 2 new v9972 assertions), FAIL set
byte-identical to canon. In-step suite advances: v9871 + v9873 BUSTS jeskov4e splits
from the 9874 pair (zr1xv4e stays); v9967 block apexformula/indyapex split; wave1
chain batch-5 branch added, 9913 pair shrunk to ackattack, 9967 group shrunk to
snowkart/nitromonster. Legacy pins found + advanced: salvanoscbx 7725, chromerig
7797, crushking/mudking 7893.
Pins: sideArt ?v=9972 (13 cars); cars.js ?v=9972; CACHE spoolclub-v9972; striplive
stays 9970, showroom stays 9967. Staging: marketing/style-rollout-staging/batch5/. Live verification: Pages flipped
~5 min after push (commit 4c2c4241; the first verify loop was SIGTERM'd by the
runtime and re-run clean); all 13 sprites + cars.js md5 byte-equal on www. In-scene
captures (local rig, md5-verified live bytes): marketing/style-rollout-captures/
batch5/v9972-drag-hazardcrx-portrait.png, v9972-drag-crushking-landscape.png.
Batch 5 score: 9.5/10 (the wild-machine batch landed clean first pass, hazard
livery intact).

### Batch 6 — SHIPPED v9973 (Dec 26, 2026) — FINAL BATCH, ROLLOUT COMPLETE
Cars: superkart, blendzall, jetkart, voltkart, nitromonster, nitroqueen, mowmonster,
mc20 (8)
A VM restart wiped /tmp mid-batch (the batch-5 verify loop was SIGTERM'd in the same
event): the pilot's composite script was restored verbatim from the session record
into marketing/style-rollout-staging/tools/, the canon failset was re-derived from
the shipped v9972 tree (920/939, 19 fails — identical), and all batch-6 work moved
into the workspace staging tree. Colors read off the sprites first: zero defects.
voltkart carries a dedicated render-bake assertion (v9914) — its pin expectation was
advanced in step; the composite grafts the original alpha, so the bake's seating is
pixel-preserved and the wheels.js fit is untouched (asserted).
FLAG-AMP in batch (flag only): superkart 1.069, blendzall 1.060, jetkart 1.043,
voltkart 1.043, mowmonster 1.030. SR-5 bake watch also names superkart, blendzall,
jetkart, voltkart, mowmonster in this batch.
Gate: bake byte-identical. PIT WALL 922/941 (920 + 2 new v9973 assertions), FAIL set
byte-identical to canon. Legacy pins advanced: superkart/blendzall/jetkart 7821,
voltkart 9914, mowmonster 9849.
Pins: sideArt ?v=9973 (8 cars); cars.js ?v=9973; CACHE spoolclub-v9973; striplive
stays 9970, showroom stays 9967. Staging: marketing/style-rollout-staging/batch6/.
Live verification: Pages flipped ~5.5 min after push (commit 08d6a8d1); all 8
sprites + cars.js md5 byte-equal on www. In-scene captures (local rig,
md5-verified live bytes): marketing/style-rollout-captures/batch6/
v9973-drag-mc20-portrait.png, v9973-drag-superkart-landscape.png. Batch 6 score:
9/10 (clean art pass; the batch's cost was the /tmp wipe recovery, absorbed).

## ROLLOUT COMPLETE — FINAL SUMMARY (Dec 26, 2026)
All 68 photographic side sprites on the triage list repainted into the one
painterly-neon brand style, plus the v9962 pilot pair (bentley/Clubroom,
ct6v/One-Off) and K's 7 strip poses from the pilot itself: 70 production sprites +
7 poses. Batches: 1 = v9964 (12), 2 = v9965 (12), 3 = v9966 (12), 4 = v9971 (11,
jeskov4e deferred then cleared in 5), 5 = v9972 (13), 6 = v9973 (8). Every batch:
bake byte-identical, PIT WALL fail set byte-identical to the round8 canonical set,
live md5 byte-verification after the Pages flip, in-scene captures per batch under
marketing/style-rollout-captures/. The 25 illustrative sprites were skipped by
triage (already in style); stoolracer was excluded (driver-first rebuild, shipped
separately as v9968); snowkart stayed at its v9967 pin (illustrative-borderline,
deferred in the driver census for its empty wheels entry — not a style-lane call).
Standing flags handed to the geometry lane: the full FLAG-AMP list (25 cars, in the
triage section above) + the bake's SR-5 full-frame watch (35 cars) + f8's black
flank smear (Pass 2/J1; survived two repaint attempts — the generator reads it as
design) + the visibility audit's needles note (appended below by that pass:
sonicneedle/machneedle need REFRAME from their own generation, never a graft, if
their sliced fin tips are ever treated).

## VISIBILITY-AUDIT FLAG — NEEDLES REFRAME, DO NOT GRAFT (finish push, Dec 26, 2026)
sonicneedle + machneedle: the fin tips are sliced at the sprite's top edge in the LIVE
sprites. Their art/bikes masters are a DIFFERENT design generation (weathered
twin-engine) than the live sprites (polished needle), so a master re-cut would swap
designs — the visibility audit deliberately did NOT re-cut them. When the rollout
reaches the needles: REFRAME from their own generation (repaint at a framing that
keeps the full fin in frame), never alpha-graft the truncated sprite — grafting
preserves the slice. Same caution for any car whose master is a different generation
than its live sprite: check generation before re-cutting.
