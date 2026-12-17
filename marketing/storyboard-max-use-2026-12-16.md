# STORYBOARD MAX USE — the attract blueprint, everywhere (Dec 16, 2026)

Owner direction Dec 16, 2026: the storyboard is the target spec — "Exactly like
this", "make max use of it". Canonical image: `brand/attract-storyboard-blueprint.jpg`.
Every attract/trailer/store/cabinet/social pass is measured against this file.
Realistic or better than real; clean labels; on brand; 16:9; loop 16s; cut on beat.

## The loop — 4 beats × 4s, no exceptions
1. **01 · 0:00–0:04 FULL-SCREEN CINEMATIC NIGHT MEET** — dominant logo locked
   center, Drag Strip Night, wet reflections, crowd bokeh, track lights.
   Mode pills pop in lower-left, staggered (Drag Strip Night · Checker ·
   Twin-Turbo Night). PRESS START lower-right. Slow push-in.
   Audio: turbo spool, crowd swell, synth hit on logo reveal.
2. **02 · 0:04–0:08 BEST CARS · BURNOUT · TREE LAUNCH** — camera low &
   trackside, hero burnout smoke, tree drops, both cars launch hard, camera
   shake, speed lines, smoke holds, tree lights sync to beat.
   Audio: screech, engine roar, tree beeps, launch crack.
3. **03 · 0:08–0:12 ORBITAL DRIFT** — see corrections below.
   Audio: rising whoosh, turbo whistle in zero-G, synth swell.
4. **04 · 0:12–0:16 PHOTO FINISH · INSERT COIN · CHALLENGER** — photo-finish
   freeze, clean end card, INSERT COIN pulses, QR + buttons fade in, hold 4s.
   Only a tiny peek at the actual 2D drag race, at the finish line, with the
   two coolest cars (White Tesla vs Jesko). Boxes overlay the video.
   Audio: tires, crowd cheer, coin insert chime, UI confirm.

## Owner corrections that SUPERSEDE the panel art (never reintroduce)
- **Red car = old original first-generation Roadster**, unmanned in space with a
  spacesuit mannequin aboard. It hovers/drifts at ~59,900 mph around the Sun,
  distant spec, show only. NO barrel roll, NO corkscrew trails, NO jets —
  panel 03's flown wedge is wrong on shape and motion.
- **White car flies with blue jets** (as in the owner's video): drivable,
  winnable, ground lanes + blue jet flight. The barrel roll belongs to white.
- **Exactly four buttons: SELECT · UP/DOWN · SHIFT · NITROUS.** Panel 04's
  RACE/LAUNCH/BOOST/TUNE wording is never used.
- **No fake challenger.** Real winner ET/mph, real high score or
  "YOUR NAME HERE". Panel 04's "TURBO KAI 9.87s" is never shown.
- **Logo: `art/logo-primary-alpha.webp` is the only logo display**, unaltered,
  no blend/filter, original branding (vivid restore was rejected). Baked plate
  logos are a known gap until true AI video regenerates them.
- Attract is 3D/high-quality cinematic; the actual 2D game appears only as
  the beat-4 finish-line peek. One QR only.

## Surface map — where the storyboard lives now (v6909)
| Surface | Storyboard use |
|---|---|
| In-game attract | 16s video loop, beats sync to video clock, boxes overlay beat 4 |
| `art/storyboard/beat1..4-*.webp` | Named canonical plates (1280×720), SW-cached |
| trailer.html | Attract loop embed + 4-beat strip with timings, beat-1 poster |
| watch.html | Beat-1 night-meet backdrop |
| join.html | Beat-4 photo-finish challenger backdrop (P2 = challenger) |
| OG/social | `art/og-storyboard.jpg` (beat 2 + primary logo) on index + trailer |
| Key-art pack | `marketing/storyboard-pack/` hero/poster/boxart/wide/reel cover |
| Cabinet | `marketing/storyboard-pack/cabinet-attract-16s.mp4` seamless loop |
| Portrait/reels | `marketing/storyboard-pack/attract-portrait-16s.mp4` 1080×1920, sound |
| Spec | this file + `brand/attract-storyboard-blueprint.jpg` |

## Hard limits
- Key art is **not** a store screenshot. Store screenshots are direct UI
  captures only (Microsoft Policy 10.1.1.3 lesson); screenshot gate stays
  closed until every attribute is 5/5. Nothing in the pack uploads as a
  screenshot.
- Manifest/PWA screenshots stay real UI captures — storyboard plates never
  replace them.
- True AI video generation was budget-exhausted Dec 16; current attract is
  animated photoreal plates. Saved prompts rerun on reset for true 3D motion.
- No Tesla merch/cards/posters with Tesla likeness; plates are generic
  original machines, plain-text identification only.

## Pass/fail checklist for every future pass
16s loop · 4×4s beats · logo locked center beat 1 · pills staggered ·
PRESS START · low trackside launch · red distant unmanned drift, no roll ·
white blue jets · tiny 2D peek only · INSERT COIN pulse + one QR ·
SELECT/UP-DOWN/SHIFT/NITROUS · real scores · boxes overlay video ·
sound on every video (ffprobe-verified) · owner phone/laptop verdict governs.

## v6933 car-identity fix (owner Dec 16, 2026: "cars are sideways and not sure what 1 of the cars is or maybe both")
Beat-2 plate regenerated from the actual game car art as identity references:
camera behind the cars, launching AWAY down the lanes toward the gantry
(not side-profile/sideways across frame). Left = white wedge, gold canopy,
red light bar, quad thrusters, blue jets. Right = dark carbon-purple Jesko
long-tail, wraparound canopy, side scoop, purple underglow. No baked text/
logo on the plate (blank gantry banner; primary logo overlays in DOM/key art).
All beat-2 derivatives rebuilt: plate, OG, hero/poster/boxart/wide/reel
cover, attract video beat 2 (audio muxed, ffprobe-verified), cabinet +
portrait cuts. Key art remains NOT a store screenshot.
