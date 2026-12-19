# SPOOL CLUB — SIGNATURE CAR STYLE
### The standard every car in the game is built to. Written Dec 18, 2026 (Pass 1 of the 10-pass car-perfection run).
### Blueprint, not filter: new art is made TO this sheet; shipped art is measured AGAINST it.

---

## 1. What "premium" means in a 2D car game (borrowed principles)

Studied how the strongest sprite/showroom/collector games make flat cars feel expensive.
The principles that survive contact with our game — restated in our own hand:

1. **One fixed light.** Every car is lit from the same sky. Games that mix light
   directions across a roster read as collages; one light reads as a *collection*.
2. **The contact shadow does the grounding.** A soft dark blob under the car is
   ~80% of "this object is really standing here." Real cast shadows are the rest.
3. **Silhouette first.** A car you can name in pure black is finished; detail is
   spent on identity features (light signatures, wings, intakes) exaggerated
   slightly — never on badges or trim that won't read at race size.
4. **Value discipline.** The car is the strongest contrast on its screen. Scenery
   sits muted behind it; nothing in the frame out-shouts the machine.
5. **Nothing on the car that isn't the car.** Effects (flames, smoke, sparks)
   live at the exhaust, the tires, the road — never painted onto the body.
6. **Consistency of finish beats richness of finish.** One gloss language across
   the whole roster reads more premium than three beautiful, different ones.

## 2. THE SPOOL SIGNATURE — "Night-Meet Studio"

Spool's world is the night meet: chrome-and-pink graffiti logo, sparkle yellow,
deep night blue. The cars are shot like they rolled under the meet's one big
light rig. That rig is the signature.

### 2.1 Light
- **Key light: high front-left, cool white** (matches the chrome logo light).
  Highlights break on the front fender, the hood's leading edge, the roof's
  front rail. The rear of the car falls off into shade — never lit flat.
- **Rim: magenta-pink edge light on the rear/top edge** (`#ff2ea6` family),
  the meet's neon bouncing off the back of the car. Subtle — a kiss, not a coat.
- **Fill: faint cyan from low right** (`#37c8ff` family) in the shadow side's
  deepest areas only (rocker, lower doors). Keeps night cars readable without
  flattening them.
- No car may be lit from the right, from below, or daylight-flat. One sky.

### 2.2 Finish / gloss
- **Painted metal reads in three bands:** lit band (key), mid band (true paint
  color), shade band (paint color shifted toward night blue, ~55–65% value).
  The true color must be *findable* in the mid band — that's the factory color.
- **Specular:** one tight highlight streak along the shoulder line + one on the
  roof rail. Two streaks, no more. Glass gets one diagonal slash, always
  falling the same way (front-high to rear-low).
- **Chrome/polished metal** (rigs, needles, trim): full-value range, near-white
  peaks, blue-shadowed lows. Chrome is the logo's language — it may shout.
- **Matte/carbon** (wraiths, drag shells): compressed value range, sheen only
  on the shoulder streak. Matte cars earn their menace by *not* shining.
- Factory paint truth (Pass 2): the mid band is the car's real factory color
  or its famous color. A red car is ITS red, not generic red.

### 2.3 Ground & shadow
- Every car stands on **the Spool contact shadow**: a soft elliptical blob,
  darkest at the tire contact patches, feathered edge, ~55–70% black at core,
  width = wheelbase + 12%, drawn by the engine under every sprite — never
  baked into the sprite art itself (baked shadows break the moment art moves).
- Ground line: both contact patches on ONE horizontal line in the sprite.
  A sprite whose front and rear lowest points differ by more than ~6px at
  1400px width is *tilted* and fails (fantasy machines with visibly raked
  designs — hover pods, rocket cars — are judged on their design's own line).
- Sprites ship alpha-tight: ≤8px transparent padding, no baked ground, no
  baked backdrop, no halo fringe (semi-alpha edge pixels stay under ~4% of
  canvas; wispy subjects — cables, chains — exempt by design, not by neglect).

### 2.4 Stance
- **0 MPH = the untouched factory sprite.** Wheels exactly as the car was born
  with: right design, right diameter, seated in the arches, correct ride
  height. (Wheel law, Dec 17 — binding.)
- Ride height truth: supercars low, trucks tall, wagons honest. No car sits
  on another car's suspension.
- **In motion, wheels are gone** — fully hidden on every drivetrain, every
  class. Speed is told by the body, the exhaust, and the world — not spokes.

### 2.5 Frame treatment (showroom / garage / cards)
- Cars present on the night-meet stage: deep navy radial (`#1d2a47` core to
  `#070a12`), gold turntable ring (`#f5c542`), cyan accent light. The stage
  is the same for every car — the car is the variable, the room is not.
- Hero angle = front 3/4, the merch angle. Side angle = the race angle.
  Both normalized to one turntable width and one ground line per car.
- Name plates: heavy block italic, navy/gold — the bubble system's typography.
  The car is never cropped by its frame. Ever. Whole car, or the frame moves.

### 2.6 Sound signature (the car's other portrait)
- A car sounds like its engine's *architecture*, pitched by its power:
  firing order from true cylinder count, family timbre from layout
  (flat ≠ V ≠ inline ≠ rotary ≠ fan/jet/thruster).
- Two machines that sound nothing alike in life never share one generic
  voice in the game. Fantasy machines get invented voices that match their
  *fiction* (a fan-hover sounds like fans, a maglev hums on rails).
- The Orbital Roadster is the reference master: dual detuned whine stack,
  sub-thump, cold-gas thruster — no firing stack on an EV, ever. (v9842.)

### 2.7 What we do NOT do
- No manufacturer badges or logos on any art. (Rights rule.)
- No daylight renders, no studio-white backgrounds, no photo backdrops
  baked into sprites.
- No effects painted on bodies; no baked shadows; no per-car "special"
  lighting that breaks the one-sky rule.
- No copied assets from other games — principles travel, pixels don't.

---

## 8. THE STRIP STAGING STANDARD — the place the cars race in
### Round 1 of the Track Perfection Plan (appended Dec 18, 2026). Every track round builds TO this page.

The strip obeys the same discipline as the cars: one light, value steps,
and a readability budget spent where the game is played by eye. Principles
carried from the genre's best staging, restated in our hand: **the tree
gets the biggest readability budget on the track · rich edges, empty
middle · the finish reads at a glance at full speed · one light source
for the whole world (Night-Meet Studio §2.1–2.2 applies to the place,
not just the cars).**

### 8.1 The tree — size floor (rendered CSS px, at scale 1)
- Sequence bulbs (amber ×3, green, red): **≥ 24 px diameter.**
- Stage pair (pre-stage / stage): **≥ 18 px diameter.**
- **No gameplay-critical light under 18 px, anywhere, ever.** (The
  pre-Round-3 tree rendered the stage pair at 7–8 px and the sequence
  at 10–11 px — measured on phone captures, Dec 18, 2026 — and a
  first-time player could not call the stage bulbs from a still frame.
  That failure is what this floor exists to prevent.)
- Sizes are *rendered* sizes: the fixture carries no shrink transform
  (no `scale(.92)` stacking). What the sheet says is what the eye gets.
- The fixture is a real object: slim metal housing in the floodlight
  family (pole metal `#46536d`, lens whites `#fff4cd` family), a stem,
  and a base plate. Lit bulbs take the floodlight lens treatment —
  white-hot core, radial falloff, halo. Unlit bulbs read as dark glass
  (sheened, rimmed), never as holes in the housing.
- Housing width stays slim (≤ ~90 px): the tree is a pole at the line,
  not a panel over the cars.

### 8.2 Corridor-clear rules (the binding law, operationalized)
- Both lanes and both cars fully visible at all times — staging,
  launch, mid-track, finish, shutdown.
- Venue life lives at the edges and behind (skyline, crowd,
  floodlights, barrier) — never over the race. The tree at the line is
  the one sanctioned fixture in the corridor, per §8.1's slim budget.
- The tree fades to 16% while racing (`race-running`) and returns for
  the next staging. Lane/speed lines mask around car rects; split
  labels dodge the tree and the far lane. No round weakens any of
  these mechanisms.
- **Callouts yield to the tree.** During the staging window the tree is
  gameplay and everything else is commentary: no pop, bar, or bubble
  may cover any bulb. (Pre-Round-3, the rival bar covered the stage
  pair for the whole staging window in landscape — the exact failure
  this rule names.)

### 8.3 Value steps (back to front, never violated)
**sky < crowd < barrier < asphalt < cars.**
Sky: night gradient + moon, the darkest band. Crowd: the tile band, one
step up, accents muted. Barrier: concrete boards, checker and logo
boards, one step up again. Asphalt: `#171e2c → #0d1320 → #04060b`
(3-stop gradient) with the groove strips — darker than the barrier at
its base, but its reflections never out-value the cars. Cars: the
strongest contrast on the screen (§1.4, §2.2), always. No background
element — neon sign, string lights, floodlight lens glows included —
may out-value the cars' lit band; glows are measured, not assumed.

### 8.4 One light for the place
The floodlight row is the meet's big rig (§2): warm-white practicals
(`#fff4cd` family) on `#46536d` poles, cones landing on crowd, barrier,
and asphalt alike. The cars' key stays cool white from high front-left
(§2.1); the warm floods are the venue's practical, not a second key.
Temperatures are assigned per source and held — no emitter drifts.

### 8.5 Condition looks (the strip tells the truth — target table)
`trackToday` (cycles.js) rotates DRY / PREPPED / WET by calendar day.
Physics already honors it; the picture must agree (owner ruling,
Dec 18, 2026). Same geometry, three skins:

| Condition | Surface look | Reflections |
|---|---|---|
| DRY | Matte longitudinal grain, honest rubber in the launch zone | None — no puddle or neon-reflection layer |
| PREPPED | Darker, tackier groove; heavier rubber through the box | Faint sheen in the starting-line box only |
| WET | Gloss surface, standing-water darkening in the grooves | Full neon puddle + floodlight streak layer |

(Round 2 implements this table. Until it ships, the scene draws the
WET skin unconditionally — a known, logged gap, not the standard.)

### 8.6 Life budget (the crowd band)
Animated accents in the crowd band (phone lights, light-sticks, string
lights) stay under the cars and the tree in value and density: a
staging frame reads *crowd* first, *sparkle* second. The only fast
motion in the background is the parallax scroll itself; everything
else twinkles at idle speed. (Round 7 tunes to this budget.)

---

*Measured against this sheet by the 10-pass run, Dec 18, 2026. Pass evidence:
marketing/car-perfection-passes-log.md · marketing/car-perfection-audit/*
*§8 measured against the track rounds from Round 3 on: marketing/track-perfection-plan-2026-12-18.md · marketing/car-perfection-passes-log.md (PASS 17).* 
