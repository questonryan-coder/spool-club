# v9861 — THE FEMTO DRAGSTRIP PASS — BUILD REPORT

Dec 19, 2026 · branch `v9845-characters` · supersedes v9860
**Diag: 338/338 PASS · Survival: 26/26 ALL GREEN (first run, no flakes)**
**Honest score: 8/10** — the strip's fixed furniture is now true-scale and
measured; what keeps it from 9 is named at the bottom.

Every dimension below derives from `SCALE_BIBLE` (physics.js) at render
time. New bible entries this pass: `board 0.25`, `poleBase 0.55`,
`poleTopD 0.30`, `crossarm 1.80`, `crossarmD 0.25`, `luminaire [0.45, 0.55]`,
`waterbox 4.6`, `dialBoard [0.9, 0.62]`, `markerBoard [0.9, 0.6]`,
`scoreBoard [3.7, 2.4]`, `scorePost 1.0`.

Reference geometry at the proof viewport (1280×720, DSF 2, scene
1280×557 CSS px, logical stage 520×226.3, S=2.462):
- car-plane ppm `_cpm` = 45.2 logical px/m (`_baseW/4.6`)
- **far-plane ppm `_ppmF` = 45.2 × 0.93 = 42.06 logical px/m** = 207.0
  screenshot px/m — the plane the wall, boards and fence live on
- **stand-plane ppm `_ppmS` = 5.30 logical px/m**, derived from the crowd
  system itself: back-row `_fig` height 9.27 logical px ÷ 1.75 m

---

## THE SIX ITEMS

### 1. WALL HEIGHT — the v9859 deviation is closed
The wall band is no longer an H-fraction. `_trackY = _barY + 1.01 × _ppmF`
— exactly **0.76 m of concrete + 0.25 m of sponsor-board zone** (total
1.01 m, under the bible's 1.07 m top-end wall spec). `_bakeWallTile` was
re-zoned to match: checker + logo segments live in the board zone only,
the pink neon rides the board/concrete joint with a spill gradient onto
the concrete, weather streaks run off the joint down the concrete, tire
scuffs sit low on the concrete, a formwork seam crosses the concrete.
**Measured in the rendered capture** (marker-pass.png, clean wall strip):
coping line row 417, joint seam row 470 → board zone **53 screenshot px**;
concrete (joint → base) **161 screenshot px** → at 207.0 px/m: board zone
**0.256 m** (spec 0.25), concrete **0.78 m** (spec 0.76), total **1.03 m**
(spec 1.01) — inside line-width tolerance (±1 line ≈ ±0.02 m). Landscape
`_trackY` moved 0.435H → 0.563H; portrait 0.36H → ~0.402H. The crowd band
(`_barY`, tiers, bakes) is untouched — v9860's win is not eaten.

### 2. FLOODLIGHT MAST — stand-plane true scale
Rebuilt from the femto anatomy proven on the scale plates: footing at the
wall line (`_barY`), tapered shaft **0.55 m base → 0.30 m top**, crossarm
**1.80 × 0.25 m centred at exactly 24.4 m × `_ppmS`**, **4 luminaires
0.45 × 0.55 m** with lit lenses, fixture top **25.08 m**. Lit edge line
down the shaft, base shadow kept. Beams are born at the fixture row
(`_fy = crossarm − 0.40 × _ppmS`); the v9857 `_beamA` factor law is
untouched; beam falloff rendering raised 3 → 5 slices.
**Frame exit, stated plainly (never rescaled):**
- **1280×720 landscape:** `_ppmS` = 5.30 logical px/m → the crossarm
  centre sits 129 logical px above `_barY`; only the lower **16.0 m of
  shaft** is in frame; crossarm + luminaires stand **≈219 screenshot px
  above the frame top**. What you see: the pole rising past the frame and
  the beams entering from the fixture row above (mast-view.png,
  start-line.png).
- **Phone portrait (390×844):** `_ppmS` ≈ 11.0 logical px/m (taller
  scene) → crossarm ≈ 268 logical px above `_barY`; the fixture top
  exits the frame by ≈49 logical px (~19% of the mast's height is
  off-frame). Same truth, bigger bite (race-frame-portrait.png).

### 3. WATER / BURNOUT BOX
World-anchored wet box **4.6 m long** (wx −5.6 → −1.0) behind the start
line in **both lanes**, at each lane base: layered ellipses — dark water
body, lightened sheen, specular core, bright leading edge. Static
geometry, no time term; cars stage ahead of it (visible at the rear tires
in start-line.png / race-frame-portrait.png; subtle in stills, reads by
its specular streak in motion).

### 4. DIAL-IN BOARDS
One board per lane at the wall: **0.9 × 0.62 m** at far-plane scale on a
post, lane-coloured header (gold Lane 1 / orange Lane 2). **Lane 1 shows
the player's real bracket dial** — `window.__dial`, the same value the
timeslip grades — when one is set, else the car's class ET. The proof
capture set `__dial = 10.24`; the portrait frame shows the board reading
**"10.2…"** at the tree (race-frame-portrait.png). **Lane 2 shows the
rival's class ET — no rival dial state exists in the game; stated, not
faked.** In the landscape staging frame the far car occludes the board
faces; the headers and posts read (crop-dial-boards.png).

### 5. DISTANCE MARKERS
Reflective wall boards **0.9 × 0.6 m** at **330 ft (100.58 m), 660 ft
(201.17 m), 1000 ft (304.8 m)**, world-anchored through `_worldX` so they
travel with the camera, centred on the wall band, white retroreflective
face, black numerals. The 660 board is caught mid-pass in
marker-pass.png, passing at the 1/8-mile chip exactly where the world
law puts it.

### 6. TOP-END SCOREBOARDS
Two boards just past the finish gantry (`DIST + 16 m`), **3.7 × 2.4 m**
at true far-plane size on 1.0 m posts, LED faces (lane header, ET,
MPH). Values are **per-lane live**: captured from race state at the
stripe (`P/R.doneET` + trap speed at the final split) into
`window.__lastBoards`; before any completed pass they show dashes
(scoreboards-approach.png). Proof: scoreboards.png — Lane 1 board reads
**12.44 / 109 MPH** for the pass the HUD scores ET 12.439 / MPH 109.1.
**Frame note:** at true size the face top stands ~16 logical px above
the 720p frame — the header line clips at the very top; ET/MPH digits
sit low in the face and stay fully on-frame. Stated, not shrunk.

### Scale plate
Panel B of `diag/make-strip-truck-scale.py` now draws the same femto
mast (tapered shaft, crossarm at 24.4 m, 4 luminaires, dimension
bracket); `marketing/proof-v9859/dragstrip-vs-monster-truck-scale.png`
re-rendered and eyeballed.

---

## FULL TRACK-OBJECT AUDIT (owner expansion)

| Object | Real dimension | Measured in-game | Quality change this pass |
|---|---|---|---|
| Barrier wall + boards | concrete 0.76 m + boards 0.25 m (top-end 1.07 m class) | 0.78 m + 0.256 m in capture (spec 0.76 + 0.25) | **Rebuilt** — measured band, zoned tile (item 1) |
| Floodlight masts | 24.4 m to crossarm, 25.08 m overall | exact by construction at `_ppmS`; head off-frame (stated) | **Rebuilt** — femto anatomy (item 2) |
| Spectator fence + posts | ~1.1 m mesh, posts ~2.7 m spacing | 1.1 m × `_ppmF`, posts 2.7 m | **Rebuilt** — was screen-fixed clip art (92 px / 0.43 m); now wall-parallax, true height |
| Light beams | no fixed dimension (light) | origin at fixture row, 25.08 m plane | Falloff 3→5 slices; `_beamA` law untouched |
| Water/burnout box | 4.6 m (15 ft) | 4.6 m world-anchored | **New** (item 3) |
| Dial-in boards | ~0.9 m board on post | 0.9 × 0.62 m × `_ppmF` | **New**, live values (item 4) |
| Distance markers | ~0.9 × 0.6 m boards | exact, world-anchored | **New** (item 5) |
| Top-end scoreboards | ~3.7 × 2.4 m LED | exact × `_ppmF`; face top exits frame (stated) | **New**, per-lane live ET/MPH (item 6) |
| Asphalt + grooves + patches + wet streaks | lane 9.14 m (bible) | groove falloff re-windowed for the taller wall (b−16→b−11), tire paths unchanged | Adjusted; patches/streaks verified in bakes |
| Lane edge lines | painted lines, no fixed width in bible | unchanged (drawn at lane geometry) | Verified only |
| Finish gantry + sign | sign board, no fixed dimension in bible | unchanged | Verified only — posts + truss + lit sign read at femto quality already (scoreboards-approach.png) |
| Sand trap + catch-net | trap ~30 m class at shutdown | framing vignette at the finish, **not world-scaled length** | Verified only — **deviation named**: it is a finish-line vignette, not a 1:1 trap; world-scaling it belongs to a shutdown pass |
| Shutdown cones | femto cone (v9858) | verified in captures | Verify only ✓ |
| Tree fixture surround | tree 1.83 m (bible) | DOM fixture at readability floor | Verify only — **deviation stands from v9859**: the tree is a DOM game fixture, not drawn to the wall plane |
| Stand structure (risers/treads) | riser 0.30 m / tread 0.80 m (bible) | drawn tier step ≈ 0.64 m implied ≈ 2 seat rows per drawn tier | Verified — within ~7% of bible rhythm; not rebuilt (crowd is v9860's win, untouched) |
| Stand fascia | no fixed dimension | unchanged | Verified only |
| Skyline towers (both rows) | atmospheric, no fixed dimension | unchanged | Verified only — painterly bakes from v9859 stand |
| String lights | atmospheric, no fixed dimension | unchanged | Verified only |

---

## DEVIATIONS — ALL NAMED, NOTHING SILENT
1. Mast head + scoreboard face top exit the frame at true scale
   (dimensions above). True geometry kept; never rescaled.
2. Lane 2's dial board shows class ET — no rival dial state exists.
3. Mast *spacing* (340 CSS px, parallax ×7) is a placement rhythm, not a
   surveyed dimension — real strips space masts by design, not by bible.
4. Sand trap + catch-net remain a finish vignette, not a world-scaled
   shutdown (see audit table).
5. The christmas tree remains a DOM fixture at readability size
   (standing v9859 deviation).
6. `attract.js` runs its own simplified strip (cones femto since v9858);
   the wall/mast/furniture pass applies to the main race renderer —
   named here rather than silently assumed shared.

## CAPTURES (this folder)
- `start-line.png` — staging: measured wall, dial boards, water box,
  tree, cones, mast pole + beams (Crush King vs Supra)
- `marker-pass.png` — the 660 board passing mid-run
- `scoreboards.png` — top-end boards with the just-run ET/MPH per lane
- `scoreboards-approach.png` — gantry + boards entering, dashes pre-pass
- `mast-view.png` — pole + beam fan, head off-frame (true)
- `race-frame-portrait.png` — phone portrait: dial board reads 10.2…,
  taller wall, mast exit as stated
- `crop-dial-boards.png`, `crop-waterbox.png` — detail crops

## SCORE — 8/10, honest
The six items are in at true scale with measured proof, the fence cheat
is gone, and diag + survival are fully green. Held back from 9 by:
scoreboard header clipping at 720p (true size, but it reads as a crop),
the dial boards hiding behind the far car at staging in landscape, the
water box reading faint in stills, and the sand trap still being a
vignette rather than a world-scaled shutdown. v9862 brief (if the owner
wants it): world-scale the shutdown (trap + net at true length past the
boards), and a staging camera nudge so both dial boards clear the far
car's roofline.
