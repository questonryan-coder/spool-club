# FUTURE-CAR PREP — MARCH 2027 BATCH (roster #109–114) — STAGING MANIFEST

Produced following production/PLAYBOOK.md, banked only — NOT live, NOT committed to the public site.
Standard: ONE photoreal side-profile studio plate per car, nose RIGHT native, ground-line law measured, no readable badges/lettering, no drivers.

## #109 — Kneecap · bike · id `kneecap` — PRODUCED 2026-12-26 — PASS vs THE JANUARY STANDARD ("Finish all cars" run)

- **Design source (SLATE.md #109):** "A short-wheelbase naked bike with both turbos mounted where the rider's knees expected silence." (bike · 2.24 m · Two-Wheel Month)
- **Method:** generation 1 processed unchanged (void-background clause in the prompt from the start).
- **Side sprite:** `art/side/kneecap.webp` — 2800×1311 canvas, content 2746×1259 (alpha bbox 27,40–2773,1299), 382,230 B, transparent WebP q92 m6. Nose-RIGHT native, never flipped. Complete silhouette, true side.
- **Side master:** `art/master/kneecap-master.png` — 1553×712 native, 1,114,833 B (rembg isnet cutout of `scratch/raw/gen-kneecap-side.webp`, 2848×712 generation).
- **Design truth (eye test):** black naked streetfighter, exposed engine and trellis frame, turbocharger mounted low at the engine where the rider's knees sit, short tail, no fairing, no rider. No badges or readable lettering (turbo/caliper micro-texture illegible only).
- **GROUND-LINE MEASUREMENT (measure_side.py, `scratch/kneecap-evidence.png`):** sill row 1248; **both contact rows = 1298 = content bottom — spread 0 px.** Wheels circular at 1:1, tread + disc + hub structure real. White + mid-grey composites clean — no shadow smudge.
- **RESOLUTION DEBT (standing):** masters are native generation resolution — tool-ceiling class, same as the January six and #103–#108. Never labelled 16K/8K; raise owed if hi-res tooling arrives.
- **Banked only:** nothing published, no live game files touched. Separate wheel assets + slots, DIMS/SPEC drafting and in-game wiring ride the normal release path.

## #110 — Ladderback · bike · id `ladderback` — BANKED **UNRESOLVED** 2026-12-26 (ground-line gate not met after 4 rolls — NOT finished, do not present as produced)

- **Design source (SLATE.md #110):** "A stretched drag bike on a ladder-frame tail, with wheelie bars longer than the bike itself." (bike · 2.86 m · Two-Wheel Month)
- **Rolls (4, all processed + measured; full log in `scratch/raw/rejected/MAR-REJECTS.md`):** roll 1 — wheelie 594 / rear 613 / front 601 (front 12 px high, wheelie 19 px float); roll 2 — wheelie 628 / rear 632 / front 622 (worst deviation 10 px); roll 3 — wheelie ~600 / rear 640 / front 631 (wheelie 40 px float); roll 4 — wheelie 556 / rear 567 / front 566 (front 1 px, wheelie 11 px float). Every generation drew the long wheelie bar with a slight upward slope or a slight nose-up tilt; no roll put all three contact points within the 6 px gate.
- **Banked best candidate (roll 2):** `art/side/ladderback.webp` — 2800×646 canvas, content 2746×592 (alpha bbox 29,41–2771,633), 231,860 B, transparent WebP q92 m6. Nose-RIGHT native, never flipped. True flat side, ladder-frame tail and over-long wheelie bars exactly per brief, no badges or readable lettering, no rider.
- **Side master (roll 2):** `art/master/ladderback-master.png` — 2710×586 native, 1,173,844 B (rembg isnet cutout of `scratch/raw/gen-ladderback-side.webp` — note: the raw on disk under this name is roll 4's; rolls 1–3 raws were not separately preserved, the roll-2 sprite/master above are the preserved artefacts).
- **GROUND-LINE MEASUREMENT (measure_side.py, `scratch/ladderback-evidence.png`, re-run on the restored roll-2 sprite):** sill row 568; contact rows **wheelie-bar wheels 628 / rear tyre 632 / front tyre 622 — spread 10 px, gate is ≤6 px — FAIL.** White + mid-grey composites clean, no shadow smudge; wheels circular and real at 1:1. The ONLY failing gate is the contact spread.
- **RESOLUTION DEBT (standing):** native generation resolution, tool-ceiling class like the January six. Never labelled 16K/8K.
- **Banked only, flagged:** nothing published, no live game files touched. Resolution path: a future roll with the wheelie bar drawn sloping DOWN to the line, or a geometry repair pass — owner's/raise-pass call, not silently passed.

## #111 — Twin-Engine Streamliner '41 · bike · id `streamliner41` — PRODUCED 2026-12-26 — PASS vs THE JANUARY STANDARD ("Finish all cars" run)

- **Design source (SLATE.md #111):** "A pre-war-mold twin-engine streamliner — two small fours in a teardrop, built the way they ran before the war stopped everything." (bike · 5.32 m · Two-Wheel Month)
- **Method:** generation 1 processed unchanged.
- **Side sprite:** `art/side/streamliner41.webp` — 2800×608 canvas, content 2746×556 (alpha bbox 27,40–2773,596), 123,804 B, transparent WebP q92 m6. Nose-RIGHT native, never flipped. Complete silhouette, true side.
- **Side master:** `art/master/streamliner41-master.png` — 2729×553 native, 1,065,466 B (rembg isnet cutout of `scratch/raw/gen-streamliner41-side.webp`, 2848×712 generation).
- **Design truth (eye test):** long polished-aluminium teardrop, fully enclosed bodywork (twin engines hidden inside, per the brief), pointed tail, wheels partly enclosed with solid disc covers, pre-war land-speed character. No badges or readable lettering.
- **GROUND-LINE MEASUREMENT (measure_side.py, `scratch/streamliner41-evidence.png`):** sill row 516; **contact rows 595 (rear) / 593 (front) — spread 2 px, both at the content bottom (595).** Wheels circular at 1:1 crops. White + mid-grey composites clean — no shadow smudge.
- **RESOLUTION DEBT (standing):** native generation resolution, tool-ceiling class like the January six. Never labelled 16K/8K.
- **Banked only:** nothing published, no live game files touched.

## #112 — Ankle Biter · bike · id `anklebiter` — PRODUCED 2026-12-26 — PASS vs THE JANUARY STANDARD ("Finish all cars" run)

- **Design source (SLATE.md #112):** "A pocket drag bike with a turbo the size of a grapefruit and gearing for exactly one-eighth of a mile." (bike · 2.16 m · Two-Wheel Month)
- **Method:** roll 1 banked as REJECT (full-size drag bike, proportions wrong — `scratch/raw/rejected/MAR-REJECTS.md`). Roll 2 with strengthened pocket/mini proportions processed unchanged.
- **Side sprite:** `art/side/anklebiter.webp` — 2800×1023 canvas, content 2746×971 (alpha bbox 27,40–2773,1011), 288,404 B, transparent WebP q92 m6. Nose-RIGHT native, never flipped. Complete silhouette, true side.
- **Side master:** `art/master/anklebiter-master.png` — 1798×636 native, 1,022,345 B (rembg isnet cutout of `scratch/raw/gen-anklebiter-side.webp`, 2848×712 generation).
- **Design truth (eye test):** compact pocket drag bike, small front wheel, fat rear drag slick, one prominent turbocharger low at the front of the engine, red tank. Turbo-housing micro-texture illegible — accepted precedent class. No badges or readable lettering, no rider.
- **GROUND-LINE MEASUREMENT (measure_side.py, `scratch/anklebiter-evidence.png`):** sill row 914; **wheel contact rows 1005 (rear) / 1007 (front) — spread 2 px, at the content bottom (1007).** A third mid blob at row 948 is the low exhaust tip, visibly clear of the ground by eye — not a contact patch. Wheels circular at 1:1. White + mid-grey composites clean — no shadow smudge.
- **RESOLUTION DEBT (standing):** native generation resolution, tool-ceiling class like the January six. Never labelled 16K/8K.
- **Banked only:** nothing published, no live game files touched.

## #113 — Coffin Kart Twin-Turbo Monster · kart · id `coffinkart` — PRODUCED 2026-12-26 — PASS vs THE JANUARY STANDARD ("Finish all cars" run)

- **Design source (SLATE.md #113):** "A lay-down speedway kart — the driver lies flat, feet first, which is how it got the name." (kart · 1.86 m · Two-Wheel Month)
- **Method:** rolls 1 and 2 banked as REJECTS pre-process (both came out as full-size lay-down streamliner cars with car-size wheels, not karts — `scratch/raw/rejected/MAR-REJECTS.md`). Roll 3, prompted as a laydown enduro go-kart with exposed tube frame and small kart wheels, processed unchanged.
- **Side sprite:** `art/side/coffinkart.webp` — 2800×538 canvas, content 2746×486 (alpha bbox 27,40–2773,526), 232,596 B, transparent WebP q92 m6. Nose-RIGHT native, never flipped. Complete silhouette, true side.
- **Side master:** `art/master/coffinkart-master.png` — 2685×475 native, 1,260,723 B (rembg isnet cutout of `scratch/raw/gen-coffinkart-side.webp`, 2848×712 generation).
- **Design truth (eye test):** genuine kart scale — small kart wheels, exposed tubular frame, long flat coffin-lid body panel over the lay-flat driving position, steering wheel, turbo engine at the rear, empty, no driver. No badges or readable lettering.
- **GROUND-LINE MEASUREMENT (measure_side.py, `scratch/coffinkart-evidence.png`):** sill row 485; **contact rows 521 (rear) / 524 (front) — spread 3 px, at the content bottom (524).** Wheels circular at 1:1, real hub structure. White + mid-grey composites clean — no shadow smudge.
- **RESOLUTION DEBT (standing):** native generation resolution, tool-ceiling class like the January six. Never labelled 16K/8K.
- **Banked only:** nothing published, no live game files touched.

## #114 — Methanol Kart Twin-Turbo Monster · kart · id `methanolkart` — PRODUCED 2026-12-26 — PASS vs THE JANUARY STANDARD ("Finish all cars" run)

- **Design source (SLATE.md #114):** "A methanol kart with the tank between the driver's knees and no interest in slowing down." (kart · 1.93 m · Two-Wheel Month)
- **Method:** generation 1 processed unchanged.
- **Side sprite:** `art/side/methanolkart.webp` — 2800×795 canvas, content 2746×743 (alpha bbox 27,40–2773,783), 255,442 B, transparent WebP q92 m6. Nose-RIGHT native, never flipped. Complete silhouette, true side.
- **Side master:** `art/master/methanolkart-master.png` — 2444×661 native, 1,307,555 B (rembg isnet cutout of `scratch/raw/gen-methanolkart-side.webp`, 2848×712 generation).
- **Design truth (eye test):** low sprint kart, big polished alloy fuel tank mounted ahead of the seat between the driver's knees, turbo engine behind the seat, empty seat, no driver. No badges or readable lettering.
- **GROUND-LINE MEASUREMENT (measure_side.py, `scratch/methanolkart-evidence.png`):** sill row 714; **contact rows 779 (rear) / 776 (front) — spread 3 px, at the content bottom (779).** Wheels circular at 1:1, real hub structure. White + mid-grey composites clean — no shadow smudge.
- **RESOLUTION DEBT (standing):** native generation resolution, tool-ceiling class like the January six. Never labelled 16K/8K.
- **Banked only:** nothing published, no live game files touched.
