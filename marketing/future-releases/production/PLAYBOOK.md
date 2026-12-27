# SLATE PRODUCTION PLAYBOOK — "Finish all cars" (owner directive, Dec 26, 2026)

Produce every remaining slate car #107–#168 as ONE banked main art piece each,
following the January/February banking pattern. BANKED ONLY — no live game
files, no cars.js/wheels.js, no integration. The monthly drop calendar is
unchanged; banking ahead does not move a release date.

## The standard (owner's laws, Dec 26 — non-negotiable)

1. ONE main art piece per vehicle: a single spectacular photoreal side-profile
   studio plate, at the January-six quality or better.
   STYLE (owner clarification, Dec 26 18:49 — "But also the style"): plates
   stay CLEAN STUDIO PHOTOREAL — a plate a stranger would mistake for a
   photograph of a real car in a studio. NO neon, NO scene lighting, NO
   environment painted in. The game's neon is applied in-game as scene
   light over the photoreal art (the finish pass's job, ruled) — a
   pre-styled plate is a defect and gets rejected.
2. TRUE FULL SIDE VIEW: flat side elevation, nose RIGHT (generated natively,
   never mirror-flipped), no 3/4, no perspective turn, no turned front wheels.
3. GROUND-LINE LAW: every lowest part — both contact patches and every
   underbody low point — lands on ONE exact invisible straight horizontal
   line. Measured in pixels, recorded in the car's evidence.
4. Art starts at the very bottom of the vehicle (content bottom = the
   contact line; the process script seats it 12 px above the canvas bottom).
5. Wheels read as real wheels — tire + hub structure, never spheres/discs.
6. NO composited drivers. Open cockpits stay empty in the plate.
7. NAME LAW + copyright gate: no readable real-manufacturer badge, script,
   emblem or lettering anywhere (tyre sidewall micro-texture illegible is
   the accepted precedent class). Roster names only.

## Pipeline (per car)

1. Generate ONE candidate with media.image_gen, size 2848x712, prompt:
   "Photorealistic studio photograph of <EXPANDED DESIGN BRIEF>, exact flat
   side elevation profile view, vehicle facing RIGHT with its nose to the
   right, perfectly level, all wheels fully visible and perfectly circular,
   every wheel touching one flat invisible ground line at the same height.
   The vehicle floats in a pure black void: no floor, no ground plane, no
   shadow beneath the vehicle, no reflection beneath the vehicle, nothing
   below the tires. Entire vehicle in frame spanning the full width,
   dramatic studio lighting, ultra detailed, no text, no logos, no badges,
   no lettering, no people, no driver, no watermark, no three-quarter
   view, no perspective angle."
   (The void clause is EARNED, #107: a floor-shadow generation banked a
   remnant under the rear tyre that corrupted the contact line — the #106
   defect class. Shadow-free raws only.)
   Save the raw into <prep>/scratch/raw/gen-<id>-side.<ext>.
   Eyeball the raw first: wrong direction, 3/4 view, driver, text, or
   missing design truth = reject before processing (bank rejects in
   scratch/raw/rejected/ with a one-line reason), re-roll (max ~4 rolls,
   then bank best flagged UNRESOLVED and move on).
2. Process: ~/workspace/.venvs/rembg/bin/python production/process_side.py
   <prep_dir_abs> <id> <raw_abs>   → art/side/<id>.webp + art/master/<id>-master.png
3. Measure: python3 production/measure_side.py <prep>/art/side/<id>.webp
   <prep>/scratch/<id>-evidence.png
   Gates: each wheel cluster ratio_wh within 0.92–1.08 (true side reads
   ~1.00; drag slicks / bike wheels judged in class); contact_spread_px
   ≤ 6 px at sprite scale for wheeled vehicles; bottom profile level.
   For wheelless classes (hover, boat, pogo) judge the bottom-edge profile:
   the contact band must sit on one row ±6 px, confirmed by eye.
4. Eyeball the evidence sheet (white + mid-grey race-size composites expose
   ground-shadow smudges — the #106 lesson — plus 1:1 wheel crops).
   Numbers never convict alone; eyes confirm. Fail = fix or re-roll.
5. Write the car's manifest entry into the month MANIFEST.md (pattern:
   prep-2027-02/MANIFEST.md — design source, sprite/master geometry + bytes,
   measurements, verdict, resolution debt line: masters are native
   generation resolution, tool-ceiling class like the January six, never
   labelled 16K/8K).
6. Update the month state fragment production/state-2027-<MM>.md after
   EVERY car: DONE (verdict) / UNRESOLVED (best candidate + why) / next.

## IDs (locked for this run)

107 plainclothes · 108 silageking · 109 kneecap · 110 ladderback ·
111 streamliner41 · 112 anklebiter · 113 coffinkart · 114 methanolkart ·
115 dustking · 116 sandhog · 117 mirage · 118 dunetrike · 119 coolercart ·
120 sandpaper · 121 basalt · 122 verdigris · 123 misfire · 124 nitrodeacon ·
125 gravelrig · 126 undertow · 127 primerneedle · 128 streamliner63 ·
129 sidecar · 130 slipstream · 131 windcheater · 132 needlekart ·
133 graveyardshift · 134 lamplighter · 135 nightclerk · 136 curtaincall ·
137 midnightwedge · 138 nightjar · 139 leftluggage · 140 sixdoor ·
141 apexseal · 142 iceresurfacer · 143 forklift · 144 shoppingkart ·
145 fullbreakfast · 146 highpass · 147 firstclass · 148 openseason ·
149 longwayhome · 150 tonup · 151 marshfang · 152 puddlefang ·
153 stormfang · 154 calmfang · 155 monsoon · 156 raincheck ·
157 glasshouse · 158 mirrorball · 159 halfcar · 160 vaultkeeper · 161 pogo ·
162 ashrig · 163 coronation · 164 lastword · 165 matriarch ·
166 finalanswer · 167 lastneedle · 168 nitrotestament

Design briefs: SLATE.md (the "note" per car in slate.json). Expand the note
into the generation prompt faithfully — design truth over invention; add no
features the brief doesn't name.

## Git discipline

Production hands DO NOT run git. The coordinating run verifies, commits
per-month batches of production files only, and pushes. Never touch another
stream's files; the live-build finish pass is running concurrently.
