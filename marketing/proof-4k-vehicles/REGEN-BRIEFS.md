# REGEN BRIEFS — remaining 4K vehicle upgrades (queue for the next passes)

Ranked queue: shortfall-table.csv, status QUEUED-REGEN, worst first
(216 assets: 75 side, 73 front, 68 rear at the time of v9871; the CSV is
the living list — regenerate it after each batch).

## The K method (owner ruling, Dec 20 00:05 — the way K was made)

1. ONE generation call per asset. Reference = the asset's CURRENT file
   (art/side|front|rear/<id>.webp). Size: side 2848×712, front/rear
   2848×1296 (generator maximum class).
2. Prompt (verbatim template, fill the bracketed description from the
   reference image — colors, wheels, aero, glass, lights):
   "Recreate the exact car in the first image at much higher resolution
   and finer detail — a faithful resolution upgrade of the same artwork,
   not a redesign. The car is a [DESCRIPTION] in [perfect side profile
   facing right / front three-quarter angle, nose to the right / rear
   three-quarter angle, rear to the left]. Keep the identical shape,
   proportions, colors, wheels, [camera angle and] composition: the car
   spans the full width of the frame on a pure solid black background.
   Photorealistic detail visible at 1:1 inspection. No text, no logos,
   no badges, no emblems, no people, no other objects."
3. COMPARE against the reference before accepting. A design drift (wrong
   car, wrong livery, wrong geometry) is a REJECT — regenerate or stop.
   Panel-level micro-detail differences are inherent and acceptable.
4. PROCESS: rembg (isnet-general-use, ~/workspace/.venvs/rembg) cutout;
   compose onto a transparent canvas at exactly 2× the original file
   dimensions, content scaled to 2× the original alpha-bbox width,
   vertically centred on the original bbox centre (script:
   /tmp/gen4k/compose_batch.py pattern — re-create from the v9871 pass
   notes if /tmp was wiped; the method is: crop gen to its alpha bbox,
   resize to target content width, paste at (orig_x0×2, centred_y)).
   Save WebP quality 92, method 6, alpha preserved.
5. WIRE: same filename/path. Bump the car's sideArt ?v in cars.js, the
   showroom art ?v in showroom.js frames(), and the attract rear ?v —
   all to the shipping version; bump the changed files' stamps in
   index.html + sw.js SHELL and the sw CACHE to the shipping version.
6. VERIFY + SHIP per the standing pattern: diag (add exact-size
   assertions for the batch), survival, 3840×2160 captures of the batch's
   worst offenders with 1:1 crops, hunk-level commit, push both branches,
   live byte-verify of every upgraded file.

## Next batch (worst remaining, from the v9871 table)

nightscanner front (1.378×) · r35 rear (1.375×) · rs6 rear (1.374×) ·
m4 rear (1.372×) · soarer rear (1.372×) · sho rear (1.370×) ·
skyline2027 rear (1.370×) · ackattack rear (1.370×) · fordgt rear
(1.368×) · sf90 rear (1.368×) · m5g90 rear (1.368×) · cosmo rear
(1.368×) · mc20 rear (1.368×) · carbonwraith rear (1.368×) ·
nightforge rear (1.363×) · xj220 rear (1.361×) · zr1 rear (1.361×) ·
f8 rear (1.361×) · jesko rear (1.361×) · saleens7tt rear (1.361×) ·
phantom rear (1.361×) · stormarc rear (1.361×) — then continue down
shortfall-table.csv. Do complete vehicles (all shortfall views) per stop
where a car's assets cluster, as v9871 did.
