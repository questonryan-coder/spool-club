# SPOOL CLUB — RACE-SCENE BACKGROUND ASSET REGISTRY

**Owner of all assets: Queston Safety Systems LLC**
Registry date: December 23, 2026 · Build: Spool Club v9904 (staged)
Standard: every asset is built to the SCALE_BIBLE (physics.js) at its real-world size, mastered as real 3D geometry at 15360 px wide ("16K 3D master"), and shipped in-game as a 4K 2.5D sprite — the house pipeline: **16K 3D master → 4K 2.5D sprite**. Every asset carries exactly **1 sound, 1 FX, 1 animation** ("Asset Life" standard, Dec 23, 2026). All audio is 100% procedural Web Audio synthesis — no samples, no licensed material, nothing to clear. All art is original geometry and rendering. **All rights owned by Queston Safety Systems LLC.**

Masters banked at: `spool-club/marketing/masters3d/` · Sprites at: `spool-club/bg4k/` · Sounds/FX/animations in: `spool-club/index.html` (SPOOL CITY BED + ASSET LIFE systems)

| # | Asset | Master (16K 3D) | 4K Sprite / Form | Sound | FX | Animation |
|---|-------|----------------|------------------|-------|----|-----------|
| 1 | Sky gradient | sky-16k.png (15360×5440 plate) | Live code gradient (twinkle must stay live); plate banked | Wind bed, gust-driven | Shooting star | Horizon glow breathing |
| 2 | Stars ×46 | — (point sources at infinity) | Live code | Star chime (on flare) | Star flare | Twinkle |
| 3 | Moon | moon-16k.png (1200², textured sphere: maria + craters) | bg4k/moon.webp — **wired** | Distant owl hoot | Cloud veil pass | Halo breathing; disc at true 0.515° |
| 4 | Far skyline (360 m tile, 650 m plane) | far-16k.png (15360×4267, 21 towers, real geometry) | bg4k/far.webp — **wired** | City bed train rumble | Lit-floor blink-out | Haze drift; beacon pulse (asset 5) |
| 5 | Far beacons ×4 | (in far master) | Live code overlay on the sprite | Distant aircraft drone | Double-blink pattern in the pulse | Staggered pulse, never synced |
| 6 | Near skyline (110 m tile, 290 m plane) | near-16k.png (15360×6284, 8 towers) | bg4k/near.webp — **wired** | Distant city horn | Rooftop sign blink | Office floor darkens, then relights |
| 7 | Near windows + beacons overlay | (in near master) | Live code overlay on the sprite | Traffic pass-by wash | Beacon halo flare | Window twinkle (per frame) |
| 8 | Neon turbo sign (1.10 m ring) | sign-16k.png (2048², twin emissive torus) | bg4k/sign.webp — **wired** | Neon hum (sputters with the flicker) | Flicker event | Rotating turbo spokes |
| 9 | String lights (0.9 m spacing, 0.16 m sag) | (in stand master) | Baked tile + live overlay | Bulb tink on gusts | Bulb pop as the wave passes | Brightness wave travels the rows |
| 10 | Cast grandstand (10 tiers) | stand-16k.png (15360×5837) | bg4k/stand.webp banked — **the in-game stand is the CAST at true stature by law ("no fake audience"); the 3D plate is the structural master** | Crowd murmur, excitement-driven | Camera flashes | The Wave at peak excitement |
| 11 | Stand fascia (0.30 m board) | (in stand master) | Live code | PA blip (muffled) | Finish flash on the gold line | Light sweep travels the gold line |
| 12 | Fence (1.1 m, posts 2.7 m) | (in stand master) | Live code | Metallic rattle on launch | Glint burst on launch | Mesh glints slide with the scroll |
| 13 | Crowd phone lights ×54 | — | Live code | Shutter clicks (excitement-gated) | Phone strobe | Twinkle, excitement-weighted |
| 14 | Crowd light sticks ×64 | — | Live code | Wave whoosh | Afterglow trails | Excitement wave |
| 15 | Crowd reaction (cast) | — (cast mattes, owned art) | Live code | Crowd roar | Confetti at the finish | Factor bounce/sway (launch, nitrous, finish) |
| 16 | Floodlight beams (masts 24.4 m) | mast-16k.png (2400×5600) | bg4k/mast.webp — **wired** (pole/fixtures); beams stay live code | Fixture buzz | Dust motes in the cones | Beam strength from smoke × speed × darkness |
| 17 | Barrier wall (0.76 m + 0.25 m boards) | wall-16k.png (15360×1475) | bg4k/wall.webp banked — in-game wall keeps the Spool logo + checker boards the plate lacks | Debris ticks at speed | Highlight sweep at the finish | Neon spill pulse (synced to the sign) |
| 18 | Asphalt (two lanes) | asphalt-16k.png (15360×4920 texture) | bg4k/asphalt.webp banked — in-game asphalt keeps car-anchored tire grooves a flat texture can't carry | Tire noise, gain by speed | Aggregate glint pops | Wet-reflection sheen travel |

## Venues (v9910, Dec 23, 2026 — owner: "Just do it now")

The meet rotates **by day** (the game's day index, mod 3) through three grounds. A venue is fixed for the whole day — it can never swap mid-race or mid-session. `?venue=city|desert|fair` pins a ground for checking. The strip's own furniture (assets 1–18: the cast stand, wall, asphalt, neon sign, floodlight masts) travels to every ground; only the country around the strip changes. Each venue plate set follows the same pipeline: 16K 3D master → 4K 2.5D sprite, drawn through the same layered scene at the same bible planes, under the same AFX.lowfx perf gate.

| # | Asset | Master (16K 3D) | 4K Sprite / Form | Sound | FX | Animation |
|---|-------|----------------|------------------|-------|----|-----------|
| 19 | Desert sky (dawn gradient + baked stars) | desert-sky-16k.png | bg4k/desert-sky.webp — **wired** | Wind bed ×1.3 (open country) | — (star flares/meteors stand down at dawn) | Horizon glow breathing, dawn amber |
| 20 | Desert far row (red-rock mesas) | desert-far-16k.png | bg4k/desert-far.webp — **wired** | Dawn chorus birdsong (procedural chirp triplet, calm-gated) | Haze melt at the bases (tile law) | Haze drift |
| 21 | Desert near row (poles, saguaros, lit strip buildings) | desert-near-16k.png | bg4k/desert-near.webp — **wired** | Distant strip PA (shared) | Lit windows baked | Scroll parallax at the near plane |
| 22 | Fair sky (night gradient + baked stars) | fair-sky-16k.png | bg4k/fair-sky.webp — **wired** | Wind bed ×0.85 (sheltered grounds) | Star flare + meteor (night events stay live) | Horizon glow breathing, fair warmth |
| 23 | Fair far row (ferris wheel, tents, hall, water tower) | fair-far-16k.png | bg4k/fair-far.webp — **wired** | Midway bell (two-partial strike, excitement-gated) | Cabin + tower lights baked | Haze drift |
| 24 | Fair near row (bleachers, string lights, striped booths) | fair-near-16k.png | bg4k/fair-near.webp — **wired** | Bulb tink on gusts (strings, shared) | String bulbs baked | Brightness wave (strings system, shared) |

Venue sound law: beds and one-shots are per-venue tables in `assetAudioPulse` — the desert has no city voices (no traffic, horns, aircraft, owl); the fair has no traffic or horns; every gain still rides a race factor (gust, excitement, speed, beam). City-only visual overlays (tower beacons, window twinkle, rooftop blink, floor darkening, the moon and its veil/halo) are gated to SPOOL CITY; the desert and fair skies are complete in their plates.

## Character sound — K the flagger (Dec 23, 2026)
K carries action sounds only, never a synthesized voice: a procedural cloth **flag snap** when her pose throws the flag (wave/green poses, the green throw stronger), and a soft cloth **settle** when she lowers it. Tied to her real pose changes in the renderer — the sound exists because the action happens, never on a loop.

## Mix law (Dec 23, 2026)
Background beds are high-passed (asset beds 140 Hz, city bed 120 Hz) so the sub-bass belongs to the engines alone. All asset sounds are mixed whisper-level under the race audio; high-transient details (bulb tink, shutter clicks, debris ticks) are the layers that carry on phone speakers.

## Perf law (Dec 23, 2026)
High-frequency overlays — dust motes, aggregate glints, confetti, the crowd wave, and the continuous shimmer sweeps (fascia sweep, asphalt sheen, string wave) — stand down automatically under the game's lowfx flag or reduced-motion, protecting frame pacing on older mobile browsers.

## Provenance statement
Every master in this registry was generated as original 3D geometry or original procedural synthesis by KONG for Queston Safety Systems LLC in December 2026. No third-party art, photography, audio, fonts, or trademarks are embodied in these assets. Vehicle names in Spool Club are original ("Spool Club" is the make for all vehicles, per the Dec 19, 2026 zero-risk ruling).

*Registry maintained by KONG. Update on any asset change: master, sprite, sound, FX, or animation.*
