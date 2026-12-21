# v9890 — THE REFLECTION TRUTH PASS

Base: live v9889 (CACHE spoolclub-v9889). Owner-caught defect, Dec 20 23:28–23:30,
from his phone screenshots of the finish scene (his yellow Aircooled vs the silver
Heavyweight): *"I notice squares in car reflections too."*

**Honest score: 8.7/10**

## 1. The defect — the fade rectangle WAS the slab

Both race renderers drew the car's reflection the same way: flip the sprite
(`scale(1,-0.28)` in `_drawSide`, `scale(1,-0.30)` in the rear-chase `drawCar`),
then paint a dark **fade rectangle** over it (`fillRect` with a vertical gradient
to rgba(10,14,22,.82/.94)). The rectangle was the visible object in his frames:

- in `_drawSide` the rect spanned only the middle of the reflection
  (-0.32w..+0.50w of a -0.5w..+0.5w reflection) — its hard left edge cut through
  the reflection mid-body;
- its bottom edge sat BELOW the flipped sprite's bottom (rect depth 0.42h/0.46h
  vs reflection depth 0.28h/0.30h), so the slab hung past the car;
- its flat color never matched the local asphalt.

Result: a dark box with square corners and a hard bottom edge under every car —
exactly what his screenshots show (see `crop-rival-before.png`).

## 2. The fix — one masked reflection, no painted rectangle anywhere

New shared helper `_spoolReflection` (index.html, exposed as
`window.__spoolRefl`): the flipped sprite is drawn into a scratch canvas, then
erased with `destination-out` gradients —

- **vertical:** alpha full at the contact line, reaching zero at 80% of the
  reflection's depth;
- **horizontal:** both side edges feathered to zero.

The scene then draws the masked canvas at the site's existing reflection alpha
(.17 side view / reflA rear view). No rectangle is painted, so no rectangular
boundary can exist. Applied identically at:

- `_drawSide` (the owner's side-view surface) — fade rect deleted;
- `drawCar` (rear-chase renderer) — same defect class, same treatment;
- **attract.js `drawCarAt`** — verdict: NOT the slab class (no painted rect;
  the reflection is the car-shaped sprite over a soft radial under-glow), but
  its alpha terminated in a hard cut at the sprite's far edge. Given the same
  masked fade via a local twin (`_atRefl`, squash .44) so the class is closed
  there too.

**Instrumented proof** (unit check in `probe-refl-v9890.js`, run on the shipped
build): alpha down the reflection's center column — top 251, mid 95, bottom 0;
monotonic ✓; largest single-row step 15/255 (no cliff); side edges at mid-depth
alpha 2 (feathered to ~zero); center 95. (`refl-measure-after.json`)

**Eyeball proof** (412×915, owner's own matchup p993 vs m5g90):
`finish-hold-before.png` / `crop-rival-before.png` — slab with square corners
under both cars. `finish-hold-after.png` / `crop-rival-after.png` /
`parked-full-after.png` — only a soft sheen at the contact line dissolving
into the asphalt; no box, no corners, no hard bottom edge, both cars, rolling
and parked.

## 3. Second catch in the same frames — verdict line vs N₂O gauge

Measured on the pristine build at 412×915 (finish hold): the verdict text is
259px wide at fitGap's 9px floor, squeezed into a 123px column; its painted
extent (centered nowrap overflow) crossed the N₂O gauge's box by ~62×6.3px
(painted overlap 390.6 px² in the after-format measurement of the before
layout) — the red line ran under "N₂O READY", as in his frames.

Fix, in three parts:
- the dash's mid column gets `id="dash-mid"`; when the verdict is written,
  the dash takes class `dash-done` and wraps — the mid column (MPH + verdict
  + ET clock) moves to its **own full-width row** under [tach | N₂O | gear];
- the verdict writer adds the class BEFORE `__fitDragGap` measures, so the
  fit is computed against the real full width;
- the race-result transition re-runs `__fitDragGap` after `resultStage()` —
  the result layout's base gap font is 16px (vs 11px live), and the live fit
  never shrank it, which left the verdict tail clipped in the result dash.

Measured on the shipped build: finish hold — gap 372 wide, scroll == client
(372), font 11px, painted overlap vs N₂O and gear **0 / 0**. Result state —
gap 346 wide, scroll == client (346), font fit 16 → 11.5px, painted overlap
**0 / 0**, full verdict text incl. the rival R/T tail visible
(`parked-full-after.png`, `refl-measure-after.json`).

Process note, honestly recorded: the wrap CSS first landed inside a landscape
`@media` block (the anchor rule was a landscape HUD rule) and did nothing in
portrait — caught by the instrumented dash test before shipping, moved to its
own top-level style block, re-proven. The measurement caught what a code read
would have shipped.

## 4. Panel seams — open item, not this class

His frames also show faint vertical lines crossing the track surface. They
are present identically before and after this pass, in the same positions:
they are the scene's static geometry (wall-panel joints and backdrop tiling
in the track art), not a reflection artifact and not the fade-rect class.
Per scope: recorded as an open item, not fixed here.

## 5. Gates (shipped build)

- diag **751/751** (v9889 count held)
- drivetrain **8/8** — "DRIVETRAIN PROBE: ALL PASS"
- fidelity **10/10** — all checks PASS in the battery run, no FAIL lines
  (harmonic retention, streak law, ring translation all pass; `gates.log`)
- verdict **5/5** — probe completed its five cases with no FAIL lines
- wheel **14/14** — all checks PASS, no FAIL lines (Maglev sentinel intact)
- object **18/18** — "PROBE ALL PASS (this run: 18 verdicts)"
- body **20/20** — "BODY PROBE: ALL PASS"
- **K probe — NOT clean on its face tonight, attributed by control.**
  Shipped build: battery run fails 4 (PORTRAIT push starts at first amber,
  PORTRAIT dwell, PORTRAIT K unmissable, TREE-2 bulb sequence); solo run
  fails the same 4 + a TV race-completion timeout. **Pristine v9889 control
  fails the same 4 plus 2 more** (LANDSCAPE push starts, LANDSCAPE dwell).
  The intersection is identical on both builds and the extras rotate per
  run — frame-timing measurements starved on a box running at load 4.5–7
  with another lane's test rig active. No K, tree, or timing code is
  touched by this pass. Recorded per the flake protocol; never takes-shop.
- **Survival — no attributable delta.** Shipped build across two runs:
  1 then 2 LOADED-BUT-DEAD (Announcer single-voice REAL clock; Race
  snapshot/resume P2). Pristine v9889 control: **3** — the same two, plus
  Cast poster in attract (which read ALIVE on the shipped build). The dead
  set flips run-to-run on both builds; nothing dead sits in a system this
  pass touched. The two recurring items are the standing announcer-clock /
  P2-handshake murk already on the parent's board.
  (`survival-shipped.txt`, `survival-control.txt`)
- Announcer audio: untouched. Slip: untouched.

## 6. Ship

- CACHE → `spoolclub-v9890`; busts: `attract.js?v=9890` in index.html + sw.js
  SHELL. index.html itself is the shell root (network-first).
- Files: index.html, attract.js, sw.js + this proof dir.
- Live md5 verification on www.spoolclubcars.com follows the push (below).

## Deductions (why 8.7, not higher)

- K gate is green only by control attribution, not on its face — the box
  never quieted enough tonight to give the timing probe a clean run.
- The parked-scene clip screenshot in the proof harness never landed
  (clip coordinates are page-relative; the full-page parked capture carries
  the evidence instead).
- Panel seams remain as a recorded open item.
