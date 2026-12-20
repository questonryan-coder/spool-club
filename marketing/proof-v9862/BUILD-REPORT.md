# v9862 — THE CAST IS THE CROWD

Owner order, Dec 19 17:38 MST, green-lit 17:40: *"Now eliminate the
fake audience and start using the characters at scale"* / *"give it
a try fill the stands."*

## What shipped

- **The fake audience is deleted.** The v9860 `_fig` vector-people
  system — painter, `CROWD_SKIN/SHIRT/SHIRT_HOT/HAIR/PANTS`
  palettes, `_gradeCol`, the mass loops in the stand tile, and its
  reaction-layer implementation — is gone from the game entirely.
  `cvCrowdPattern` (the concept-track stands) no longer inherits
  `_fig` either; it draws the same cast mattes at tile scale. No
  vector people, silhouettes, or generated faces survive anywhere.
- **The stands are the cast.** All seven human cast members —
  Nealon, Mia, Dex, Queston, Zeke, Ricky, and **K (new)** — fill
  the four tiers from their shipped full-body mattes
  (`art/crew-crowd/*-full.webp`), baked INTO stand tile A with the
  architecture (one tile, one blit loop, per-race seed — the same
  bake discipline as the old crowd). Variation comes only from
  placement, seeded horizontal flips, and three tier grade bands
  (0.90 / 1.00 / 1.08, the v9853 cast grade). The mattes are never
  bent, squashed, or redrawn. Spacing law carried over: no member
  repeats within the previous two placements, in the fill and in
  the reaction slots alike. Aisles stay empty.
- **K joins the stands** as the seventh member at her bible
  stature 1.52 m (5′0″, real). Her crowd derivative
  `art/crew-crowd/k-full.webp` (248×512) was generated from her
  full-body master by the same ≤512 px derivative process as the
  other six. `SCALE_BIBLE.cast` gains `k: 1.52`.
- **The Keeper is OUT of the crowd — this is a deliberate call.**
  He stands at the Prize Counter; a second Keeper baked into the
  tiers would put him in two places in one frame and break the
  fiction. The v9852–v9861 tier-end Keeper egg is retired by this
  ruling. His counter/announcer surfaces are untouched. KONG's
  gorilla form stays out (credits/dance law), as before.
- **Reactions stay factor-driven (effects law).** The reaction
  layer's fans are now cast sprites on the same seeded slot field,
  riding the unchanged v9857/v9860 wiring: `react =
  clamp((_excite − 0.30) / 0.70)`; bounce and sway amplitudes are
  proportional to react; staging idle is still. Whole-figure
  motion only. The slots punch real gaps in the baked tile (same
  5.2-parallax phase law), so a jumping fan never doubles a baked
  figure. Verified live in the capture run: staging idle
  `crowdR = 0` (excite 0.25), launch frame caught at
  `crowdR = 1.00` (excite 1.00).
- **Mast re-anchor (stated deviation from v9861's numbers, not
  from its law).** The femto mast's stand-plane anchor was
  `_ppmS = (0.80 × tier-0 hRef) / 1.75` — the old mass glyph's
  size. The mass is gone; tier-0's hRef now IS a 1.76 m cast
  figure, so the anchor is `_ppmS = tier-0 hRef / 1.76` by
  construction. The crossarm therefore sits ≈160 logical px above
  `_barY` at the 720p stage (was ≈129) and the head still exits
  the frame at true scale — the mast reads taller because the
  reference human in its plane is now true-scale. The 24.4 m
  crossarm height itself is unchanged.

## Scale — measured, not asserted

Every baked figure is recorded at bake time (`window.__crowdDebug`)
and the capture probe read the table back. Landscape stage
(520×226 logical), 481 figures per tile, **zero figures
crown-capped**:

| member | bible | tier 0 | tier 1 | tier 2 | tier 3 |
|---|---|---|---|---|---|
| Queston | 1.88 m | 9.84 px | 14.99 px | 18.12 px | 21.73 px |
| Nealon | 1.83 m | 9.58 | 14.60 | 17.64 | 21.15 |
| Ricky | 1.80 m | 9.42 | 14.36 | 17.35 | 20.81 |
| Zeke | 1.78 m | 9.32 | 14.20 | 17.16 | 20.57 |
| Dex | 1.76 m | 9.21 | 14.04 | 16.97 | 20.34 |
| Mia | 1.68 m | 8.80 | 13.40 | 16.19 | 19.42 |
| K | 1.52 m | 7.96 | 12.12 | 14.65 | 17.57 |

Tier px-per-metre: 5.236 / 7.977 / 9.642 / 11.557. Every figure's
drawn height equals stature × tier ppm with error ≤ 0.01 logical
px — stature ratios are exact in every tier, including the back
row (tier 0's ppm is anchored to its crown clamp for the tallest
member, so even there nobody is flattened to a common height;
the first probe run caught exactly that flattening under the raw
car-plane scale and the fill was corrected to the stand's own
scale law, `dh = hRef × st / 1.76`, before shipping).
Portrait stage: 193 figures per tile, zero capped, error ≤ 0.01 px.

Per-member totals in one landscape tile: Dex 62, Zeke 73, K 71,
Mia 71, Queston 66, Nealon 74, Ricky 64 — an even seven-way split,
no member dominating.

## How the repetition reads — plainly

Seven people filling a grandstand repeat. That is visible if you
study the close crop or the portrait frame: the same faces and
outfits recur every few figures. What keeps it from reading as a
clone wall at race framing is density and treatment — 481 figures
per tile at 8–22 px tall, interleaved under the spacing law,
flipped, graded across three bands and four tier scales, with the
fence, phone lights, and floodlight wash over them. At speed, the
band reads as a dense, varied crowd of individuals; the portrait
frame (where the stand is biggest) reads as the club's own
regulars filling their own stands — which is literally what it is.
It does **not** read as 500 unique strangers, and nothing in the
build pretends otherwise: no filler figures, silhouettes, or
generated faces were added to hide the repetition. If the owner
wants the repetition gone entirely, the only honest routes are
more cast members or a smaller stand — not fakes.

## Performance — measured, with the caveat stated

- Per-frame architecture is unchanged: the populated stand is a
  single baked tile blitted per frame, plus ~14 reaction sprites.
  First crowd bake measured ≤ 256 ms including race-view setup
  (headless); the per-race rebake is the same one-tile bake.
  A dedicated probe confirmed the tile does **not** rebake
  mid-race (figure-table identity stable across the race).
- CDP CPU profile over a verified live race (5 s window):
  `drawScene` JavaScript = 172 ms total (≈ 4 ms/frame); the
  dominant share was `(program)` — the headless shell's software
  raster/composite of the 2560×1114 scene canvas — not game JS.
- rAF frame time in this headless harness during a **verified**
  live race (state trail idle→burnout→tree→racing, distance
  advancing through the sample): avg 116.7 ms, p50 100.1, p95
  166.7. That is a SwiftShader software-raster number on a
  2×-scale canvas, not a device number.
- **Baseline honesty:** my first A/B against v9861 was invalid —
  the v9861 comparison tree was a damaged partial checkout whose
  page never entered a live race (its profile was 100% idle; its
  "16.67 ms" was an idle page ticking at vsync). I am not claiming
  parity with v9861 from that data, and I am not claiming a
  regression either: no valid like-for-like baseline exists in
  this harness. Real-device 60 fps verification remains an open
  check, as it was before this build.

## Gates

- Diag: **346/346** (`node diag/test-v9837.js`, exit 0) — the
  v9861 suite carried forward, superseded crowd assertions
  rewritten to the v9862 laws, plus a new v9862 block (fake
  audience eliminated, cast fill, K in the stands, Keeper/KONG
  out, bible entry, factor wiring, concept-track stands, busts).
- Survival: **26/26 ALL ALIVE** (`node diag/test-survival-v9847.js`,
  exit 0, single clean run).
- Captures in this folder, all from the local build of the exact
  shipped bytes: `staging-frame.png`,
  `launch-excitement-frame.png` (crowdR 1.00),
  `race-frame-mid.png` (caught the VROOOOM launch-callout beat),
  `race-frame-portrait.png`, `tier-close-crop.png`.
  Capture/measurement tool: `marketing/.tools/capture-crowd-v9862.js`;
  perf probes: `probe-fps2.js`, `probe-profile.js`, `probe-rebake.js`.
- Ship: cache rev `spoolclub-v9862`; physics bust `?v=9862` in
  index.html, sw.js shell, and join.html. Live byte-verified at
  spoolclubcars.com after push.

## Honest score: 8/10

The fake audience is gone, the cast is in the stands at
probe-verified true scale, and the reactions never left the
factor model. Held back from higher by: repetition is real and
visible on study (accepted by design, named above); real-device
frame rate is still unverified (the headless harness cannot
settle it); and the v9861 shutdown deviation (sand trap +
catch-net as finish vignette, not world-scaled) is still owed —
it was out of this build's scope and remains on the queue.
