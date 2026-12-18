# SPOOL CLUB — ORIGINAL TRACK PERFECTION PLAN
### The main drag strip, perfected in 10 rounds. Written Dec 18, 2026.
### PLAN ONLY — nothing here is built. Execution runs AFTER the car perfection rounds ship (owner sequencing, Dec 18, 2026 13:30 MST). Water track and flight are later-time items and are out of scope.

---

## ⚖️ THE BINDING LAW — THE VIEW STAYS OPEN AND CLEAR

**The drag race cars' view stays open and clear.** This law outranks every
round below and is checked explicitly in Round 10:

- Both lanes and both cars are **fully visible at all times** — staging,
  launch, mid-track, finish, shutdown.
- Nothing the track rounds add may block, crowd, or clutter the racing view:
  no new overlays, banners, signage, effects, or venue dressing inside the
  racing corridor.
- All venue life lives **at the edges and behind** — skyline, crowd,
  floodlights, barrier — never over the race.
- The existing "nothing blocks" discipline is part of the law: the tree
  already fades once racing (`body.race-live #drag-tree{opacity:.16}`),
  lane/speed lines already mask around car rects (v6669), split labels
  already dodge the tree and the far lane. Any round that weakens one of
  these mechanisms has failed, whatever else it improved.
- If a planned fix and this law ever conflict, the law wins and the fix is
  redesigned or dropped.

---

## Where the track stands today (evidence base for Round 1)

The race view is **procedurally drawn canvas** (`drawScene`, index.html) —
there is no track "art file" to repaint; every round below is a drawing-code
round. A second, photo-plate renderer (attract/showroom/credits) uses
`art/nightmeet-backdrop-land/port.webp` (~360 KB each). Both must stay one
place.

What the current build does (v9842 code + v9840/v9841 captures, eyeballed):

- **Composition:** sideways two-lane night strip. Sky with stars + moon,
  neon-purple skyline with lit windows and a blinking beacon, a neon turbo
  sign, three rows of string lights, a generated crowd tile behind a
  concrete barrier wall (alternating checker boards and drawn Spool logo
  boards, magenta pinstripe), floodlight poles with light cones, then the
  asphalt: two lanes split by a gold center line, rubber groove strips at
  each lane base, cones at the edges, split boards (60'/330'/…), a checker
  finish stripe with a Spool-logo gantry, and a coned shutdown area.
- **The tree is a DOM overlay, not part of the scene:** two 9 px stage
  bulbs, three 14 px ambers, green/red pair, on a short pole, centered at
  `top:35%`. In captures it reads as a faint column of small grey dots
  behind the cars — the single weakest readability element on the track.
- **Daily conditions exist as physics + text, not as a look:** `trackToday`
  rotates DRY / PREPPED / WET by calendar day; the readout and the physics
  (launch zone width, drag factors, condition factor) honor it — but the
  sideways scene draws its neon puddle reflections and wet streaks
  **unconditionally** (only `lowfx` gates them). A DRY day and a WET day
  look identical on the strip. (The attract renderer does vary reflection
  alpha by condition — the two renderers disagree.)
- **Sound of the place exists and is good:** pits bed + crowd-voices bed at
  constant level (the approved LIVE5 treatment), KONG's PA announcer over
  it. One legacy wart: a synthesized `crowdSwell()` noise burst still
  fires at launch and a `crowdRoar()` at wins — the exact swell device the
  owner rejected when he approved the even, real-voices bed.
- **Performance is engineered but unaudited as a budget:** DPR pixel caps
  (1.35M / 2.2M px), a `lowfx` device mode, a cached crowd tile — but the
  per-frame gradient count is high (string-light bulbs and crowd phone
  lights are individual radial gradients, ~120+ per frame before the cars
  draw) and nobody has ever measured the scene's frame cost on a weak
  phone as its own number.

---

## ROUND 1 — ANALYZE + COMPARE (the strip, measured; the greats, studied)

**Current state.** The evidence base above: full code read of `drawScene`
and the tree DOM, eyeball of v9840/v9841 race captures (landscape +
portrait, staging / mid-race / finish), the backdrop plates, and the
condition/sound wiring. Known soft spots going in: tree size, always-wet
surface, portrait crowd stretch, flat mid-track asphalt at speed.

**The comparison (principles only — nothing copied, no assets taken).**
Study how the best arcade and drag games stage a strip, and write down
what Spool takes from each, in Spool's own hand:

- **Classic arcade drag (the genre's roots):** the tree *is* the game —
  oversized, centered, impossible to miss; the strip itself is nearly
  empty so the lights own the player's eyes. → Principle: **the tree gets
  the biggest readability budget on the track.**
- **Modern arcade racers (Asphalt / CSR-style staging):** venue dressing
  is pushed to the far background and the sky; the racing corridor is
  kept surgically clean; drama comes from light and speed, not objects
  near the cars. → Principle: **rich edges, empty middle** — which is
  already Spool's instinct; the rounds formalize it as a budget.
- **Broadcast drag racing (NHRA TV):** finish drama is built from the
  stripe, the scoreboards, and the shutdown — the viewer always knows
  where the race ends and what it paid. → Principle: **the finish must
  read at a glance at full speed** — stripe, win light, and ET board as
  one gesture.
- **Premium 2D/sprite racers:** one light source for the whole world;
  scenery sits a value step behind the cars (the signature sheet's value
  discipline, applied to a place instead of a car). → Principle: **the
  track obeys Night-Meet Studio §2.1–2.2 exactly as the cars do.**

**Deliverable of the round:** a one-page "strip staging standard" appended
to the signature sheet — tree size floor, corridor-clear rules, value
steps (sky < crowd < barrier < asphalt < cars), and the condition-look
table (what DRY / PREPPED / WET each change visually). Every later round
builds TO that page.

---

## ROUND 2 — SURFACE (asphalt, groove, the starting-line box)

**Current state.** Asphalt is a 3-stop vertical gradient (`#171e2c →
#0d1320 → #04060b`) with dark patch ellipses, faint longitudinal streaks,
and a rubber-groove gradient strip at each lane's base. At speed in
captures the mid-track reads as a **flat dark void** — the groove strips
sit at the lane bases but the surface between start and finish has almost
no texture for the eye to measure speed against. The starting line is a
4 px white bar with a small green chip; burnout rubber marks are decaled
at world-zero. There is **no distinct starting-line box**: no water/bleach
box sheen behind the line, no heavier rubber in the launch zone, so the
most-visited 60 feet of the track look like every other 60 feet.

**The gap.** (a) Surface texture too sparse mid-track — speed reads from
the cars and HUD, not the ground. (b) The launch box doesn't exist as a
place. (c) The always-on wet look (see Round 1) lives in this layer.

**The plan.**
- Build the **starting-line box as a place**: a subtly lighter, glossier
  water-box sheen behind the line, heavier layered rubber through the
  launch zone fading by ~100 ft, the existing burnout marks kept and
  deepened. All of it flat on the asphalt, under the cars — the law is
  untouched.
- Give mid-track asphalt a **low-contrast longitudinal grain** (streak
  density/alpha tuned so it reads at speed but never strobes), plus the
  faint center-of-lane wear polish real strips get.
- **Condition dressing moves here:** the puddle/neon-reflection layer
  becomes the WET look only; PREPPED gets a darker, tackier-looking
  groove with a faint sheen in the box; DRY gets the matte grain look.
  Same geometry, three skins, chosen by `trackToday` — the day's stated
  condition and the strip finally agree. (The attract renderer's
  condition-varying reflection is the precedent; the main view catches
  up.)

---

## ROUND 3 — THE TREE (staging readability)

**Current state.** DOM overlay: stage bulbs 9 px, ambers/green/red 14 px,
centered, `scale(.92)`, fading to 16% opacity once racing. In the v9841
portrait capture the unlit tree is a faint dotted column over the crowd;
in landscape staging captures it hides behind bubble callouts and the
rival car. The audit program already flagged the sibling problem — the
shift needle/zone feedback is easy to miss at phone size — and the tree
is the same failure one phase earlier: **the two moments the game is
played by eye (stage, shift) have the smallest visuals in it.**

**The gap.** Bulb size and contrast are below phone readability,
especially for the 9 px stage pair — the two bulbs that tell a new player
the game has started. The tree also has no presence as an object: real
trees are a fixture you *see* between the lanes; ours is a HUD ghost.

**The plan.**
- **Enlarge and ground the tree:** bulbs sized to a floor set in Round
  1's standard (stage pair included — no 9 px gameplay-critical lights),
  a slim fixture body drawn to match the barrier/floodlight metal, lit
  bulbs with the lens-glow treatment the floodlights already use.
- **Contrast pass:** unlit bulbs read as dark glass against the crowd
  (today they nearly vanish); lit ambers/green get saturation + halo
  parity with the neon sign.
- Keep the fade-while-racing behavior and the centered position — the
  law — and verify against the bubble system so staging callouts and the
  tree never fight for the same pixels (callouts yield; the tree is
  gameplay).
- Verify by capture at phone size in both orientations: a first-time
  player must be able to call the stage bulbs from a still frame.

---

## ROUND 4 — FINISH + SHUTDOWN (the stripe, the gantry, the payoff)

**Current state.** The finish is a 16 px-wide checker column (2 × 8 px
checks) spanning the asphalt, a gantry with two posts and a translucent
neon-framed sign carrying the drawn Spool logo, then a shutdown area:
grey gradient apron, "SHUTDOWN →" text, five cones. Split boards en
route are thin translucent pills with 11 px labels, deliberately slim
(v4485: "nothing blocks far lane").

**The gap.** At full speed the finish is the thinnest important thing on
the track — a 16 px stripe is easy to cross without *seeing* it, and the
photo-finish moment (the game's best drama, already proven by the
OUTRUN capture) deserves a stripe that lands. The gantry sign is
translucent to stay legal under the law, which makes the venue's one
branding moment at the finish read washed at speed.

**The plan.**
- **Widen the stripe's read, not its footprint:** full-height checker
  with a brighter white value step + a brief win-light flash on the
  gantry at the crossing (light, not objects — law-safe), timed to the
  existing finish-hold so the stripe, the flash, and the callout land
  as one gesture (the NHRA principle from Round 1).
- **Gantry sign:** raise the sign's fill toward the barrier boards'
  opacity while keeping it above the corridor; the logo draw stays —
  it's the only text at the finish and it's ours.
- **Shutdown:** keep the cones/apron; add the subtle speed-wash the
  real shutdown has (surface lightens, groove ends) so crossing the
  stripe feels like arriving somewhere. Split boards stay slim — they
  are explicitly *not* part of this round's enlargement; their labels
  get the Round 3 contrast treatment only if the capture check fails
  them.

---

## ROUND 5 — LIGHT (one sky, over the whole place)

**Current state.** The signature sheet fixes the cars' light (key high
front-left cool white, magenta rim, cyan low fill). The track's light is
*close* but never audited as one system: warm-white floodlight cones and
lens glows (`#fff4cd` family) from poles at crowd height, a cool moon,
warm string lights, magenta/cyan neon. Two different white temperatures
share the scene — floodlight warm vs. key-light cool — and the
floodlight cones land on the crowd/barrier, not visibly on the asphalt
the cars sit on, so cars and ground can feel lit by different rigs.

**The gap.** Nobody has ever checked the place against §2.1 the way
Pass 3 checked the cars. The mismatch is subtle — which is exactly why
it belongs in a perfection round.

**The plan.**
- Audit every light emitter in `drawScene` against the signature:
  one declared key direction for the venue (the floodlight row *is* the
  meet's big rig from §2 — say so, and aim it consistently), color
  temperatures assigned per source and held (floodlight warm-white is
  fine *as the practical*; the cool key stays the cars').
- Add the missing **light landing**: faint warm pools on the asphalt
  under each floodlight position, parallax-matched, so the ground the
  cars stand on is visibly lit by the same rig that lights the crowd.
  Flat on the surface — law-safe.
- Value-discipline check with Round 1's steps: no background element
  may out-value the cars' lit band; the neon sign and string lights
  already comply, the floodlight lens glows get measured, not assumed.

---

## ROUND 6 — WORLD & SIGNAGE (skyline, barrier, boards — and the rights audit)

**Current state.** Skyline: four procedural tower shapes with lit
windows and one blinking red beacon, strong purple rim. Barrier:
concrete-gradient boards alternating checker / drawn Spool logo with a
magenta pinstripe. Trackside text inventory is **clean by construction**:
split labels and "SHUTDOWN →" are system-font canvas text; the logo is a
vector draw (`SpoolLogo.draw`); the neon turbo sign is abstract rings —
no lettering at all; the photo backdrop plates (showroom/attract/
credits) contain **no signage or text** (eyeballed: skyline, string
lights, crowds, cones — nothing to misread). No third-party marks
anywhere on the track.

**The gap.** Small, real: (a) the skyline's four towers repeat every
180 px of parallax — at landscape widths the same tower quartet cycles
visibly; (b) the two renderers (canvas scene vs. photo plate) rhyme but
aren't the same place — the plate's strip is a down-the-track wet
highway, the canvas's is a side-view night meet; (c) the crowd tile is
one 360×88 pattern stretched to the band height — in portrait, where
the band is tall, the heads stretch vertically and read blobby (visible
in the v9841 portrait capture).

**The plan.**
- Skyline: widen the tower vocabulary (more shapes/heights in the same
  silhouette language, longer repeat cycle) — background only, law-safe.
- Crowd tile: draw the pattern at two depth scales and pick by band
  height so portrait stops stretching heads; keep the cached-tile
  approach (performance round depends on it).
- Cross-surface consistency page: one short spec naming what must
  match between the canvas strip and the photo plates (palette, wet
  look, skyline mood, string lights) and what may differ (camera) — so
  future art on either side gets judged against the same place.
- Re-run the signage/rights inventory as a checklist item and record
  it clean or fix what's found. (Expected: clean. The round exists so
  it stays that way as dressing is added in Rounds 2–5.)

---

## ROUND 7 — LIFE (crowd, air, the place breathing)

**Current state.** The place already moves: twinkling stars, a blinking
tower beacon, rotating neon turbo sign, 54 crowd phone lights, 64 waving
light-sticks, scrolling barrier/floodlights/crowd at three parallax
speeds (0.1× / 0.4× / ~full). It's the liveliest layer of the track —
and the closest to the law's edge: in landscape captures the
light-sticks + phone lights + string lights together read as confetti
noise across the whole crowd band.

**The gap.** Life is unbudgeted. Every element was added on its own
merit; nobody has tuned them *against each other*, and at phone size
the sum competes with the tree (Round 3) and the cars for the eye.

**The plan.**
- **One life budget:** total animated accents in the crowd band get a
  density/alpha ceiling set in Round 1's standard; phone lights and
  light-sticks are thinned and de-synchronized (fewer, slower, dimmer)
  until a staging capture reads *crowd* first and *sparkle* second.
- Motion hierarchy: the only fast motion in the background is the
  parallax scroll itself; everything else twinkles at idle speed.
  (Reduced-motion mode already gates most of this — keep the gate,
  tune inside it.)
- Nothing in this round adds an element. It is a tuning round, and
  its before/after captures are the proof.

---

## ROUND 8 — SOUND OF THE PLACE (the strip as a place you hear)

**Current state.** Approved and shipped: pits bed (0.16) + crowd-voices
bed (0.55) at constant level, KONG's PA announcer over the top — the
LIVE5 treatment the owner picked by ear. Legacy residue: the synth
`crowdSwell()` (2.4 s band-passed noise swell, fires at launch) and
`crowdRoar()` (win sting layer) predate that ruling and were never
reconciled with it.

**The gap.** The place has no *positional* sound story: the beds are a
blanket, identical at the line and at the stripe; and the legacy swell
contradicts the owner's stated taste (even level, real voices, no
swells) every time it fires.

**The plan.**
- **Remove or re-voice the legacy swell/roar** to comply with the
  LIVE5 ruling — real-voice bed stays the crowd; win/launch emphasis
  comes from the announcer and the cars, not a noise swell. (Owner's
  ear is the judge; A/B captures like the announcer takes.)
- **Place the beds on the track:** crowd bed presence subtly follows
  the camera's world position (fuller at the line where the crowd is,
  thinner down-track), pits bed at staging only. Two gain rides, no
  new assets — the place gains geography without gaining volume.
- Verify the mix on phone speakers (the comparison brief's standing
  audio item): announcer intelligible over beds at race volume, beds
  present but never masking the shift cue tone.

---

## ROUND 9 — RACE READABILITY + CAMERA + PERFORMANCE

**Current state.** Readability systems already in place: lane plates,
gap readout, shift meter + zone label + cue tone, lane lines and speed
lines masked around car rects, split labels dodging the tree. Camera:
player-anchored with a spring lag, FOV stretches with speed/nitro,
class-scaled trauma shake. Performance: DPR caps, `lowfx` mode,
cached crowd tile — but no measured scene budget.

**The gap.** (a) Portrait composition: the tall-scene distribution
pushes extra height into sky/crowd, leaving a **large empty asphalt
band between the lanes** (v9841 portrait capture) — legal under the
law, but the race reads distant. (b) The shift-zone needle feedback
remains the audit's flagged miss-risk at phone size. (c) Frame cost
of the full scene on a weak phone has never been measured as a number
with a budget attached.

**The plan.**
- Portrait: rebalance the tall-scene distribution (less sky, lanes
  closer, cars larger within the existing scale caps) — verified by
  capture pair, landscape untouched.
- Shift feedback: give the zone entry a **track-side echo** — the
  existing cue gets a visual partner at the edge of the corridor (a
  light at the barrier line, in the family of the floodlight lens
  treatment), never over the cars. If captures show the meter + label
  + tone already landing after Round 3's contrast work, this item is
  recorded as not needed and skipped — evidence decides.
- Performance budget: measure `drawScene` frame time on the weakest
  available device profile; set a budget; the known suspects (per-frame
  radial gradients for bulbs/phone-lights/light-sticks) get cached to
  offscreen sprites if the budget fails. **No visual change ships from
  this item** — same picture, cheaper frames, or the item reports the
  budget already met.

---

## ROUND 10 — PLAYER VERIFICATION (play it like a player)

- Drive the full journey on the live build: staging → tree → launch →
  shifts → photo finish → shutdown, in landscape and portrait, on a
  phone-size viewport, across at least three car classes (one top-fuel
  for the shake case, one kart/absurd for scale, the Roadster for the
  EV case).
- **The law check, explicitly:** at every captured moment — staging,
  launch, mid-track, finish — both cars and both lanes are fully
  visible and unobstructed; tree readable at the line; stripe readable
  at speed. Any frame that fails the law fails the round, whatever
  else improved.
- Regression sweep: bubbles/callouts, announcer + beds, victory dance,
  EV voice, wheel law, showroom (no cards), P2 surfaces — the car
  rounds' locked wins, re-verified on the track build.
- Full capture suite + diag, honest player score **for the track
  specifically**, then ship (site + itch via the proven routes).

---

## What stays untouched (players already love these)

- The sideways two-lane night-meet composition itself — the Dec 16
  pivot, owner-approved and signed off. No round re-opens it.
- The neon turbo sign, string lights, moon-and-skyline mood — the
  venue's identity. Rounds tune density and light, never the idea.
- The checker/logo barrier rhythm and the gold center line.
- The finish-hold + callout choreography (v9840) and the announcer +
  beds treatment (LIVE5) — Round 8 removes legacy residue *around*
  them, never the treatments themselves.
- The photo backdrop plates as showroom/attract dressing.
- Physics, controls (four), distances, and the condition *system* —
  Round 2 changes how conditions **look**, never how they drive.

## Owner decisions genuinely needed

1. **Tree presence:** Round 3 enlarges the tree inside the corridor's
   center. If the owner wants the tree kept HUD-minimal instead, Round
   3 shrinks to a contrast-only pass. (Plan assumes: a real fixture,
   readable — the genre's standard.)
2. **Condition looks:** Round 2 makes DRY days visibly dry — which
   retires the always-wet neon-puddle look on two of three days. If
   the wet look is the brand regardless of the readout, the round
   becomes PREPPED/WET-only differentiation. (Plan assumes: the strip
   tells the truth.)
3. **Legacy crowd swell:** Round 8 removes it per the LIVE5 ruling.
   If the owner has grown attached to the launch swell, it stays and
   the round records the exception. (Plan assumes: the ruling holds.)

## Build order (when the car rounds have shipped)

Rounds run **1 → 10 in order**, each verified by captures before the
next starts (the car run's discipline). Rounds 2–5 are the visual core
and could ship as one version if each passes its capture gate
separately; 6–7 as the next; 8–9 as the next; 10 is always its own
ship gate. Estimated total: comparable to the car run's fix passes —
the track is one scene in one function, which makes every round
smaller than its car counterpart.

*Evidence: index.html `drawScene` + tree DOM (read in full), cycles.js
conditions, voice.js + audio/beds, marketing/audit-v9841/ and
marketing/bubbles-v9840/ capture suites (eyeballed), art/nightmeet-
backdrop-land.webp (eyeballed), signature-car-style.md,
car-perfection-audit-2026-12-18.md, car-perfection-passes-log.md.*

---

## OWNER DECISIONS — RESOLVED BY DELEGATION (Dec 18, 2026 13:42 MST: "Do whatever is smartest")

Decided by KONG under the owner's standing delegation; recorded here so execution never re-asks:
1. **Tree presence → GROUNDED FIXTURE.** A real tree stands between the lanes at the line; making it a physical fixture (readable size, grounded, lit) is both the authentic drag-strip answer and the readability fix. HUD-minimal rejected — the tree is the game (Round 1 competitor principle). Fixture placement still obeys the view-open-and-clear law.
2. **Condition truth → DRY DAYS LOSE THE WET LOOK.** The picture must agree with the stated condition (honesty law). Wet sheen appears on WET days only; DRY/PREPPED get their own skins per Round 2.
3. **Crowd swell → NO EXCEPTION. REMOVE the legacy swell code.** The owner's LIVE5 approval already settled this: even crowd, no swells, everywhere. Round 8 removes crowdSwell()/crowdRoar() rather than carving an exception.
