# v9872 — K PHASE 2: SHE'S WIRED INTO THE GAME

Dec 20, 2026 · base v9871 (fa198c48) · worktree spool-club-v9845, branch v9845-characters

## What shipped

The old one-matte K (k-full flagger, gear-gated out of existence after 1st
shift) is GONE. In her place: the seven owner-approved green-flag poses
(marketing/4k-native/k-poses/, registration table in that folder's README),
cut to game mattes at `art/crew-crowd/k-pose-<pose>.webp`, matte-swapped by
race state on the real staging beats, at TRUE 1.52 m against SCALE_BIBLE,
WORLD-ANCHORED at the starter's post. She never disappears and never moves
down-track — the race leaves her; the camera comes back to her.

## The post, and where the number came from

- **POST_X = −0.91 m (3 ft) up-track of the starting line**, recorded in
  physics.js as SCALE_BIBLE.world.starterPost and read by soul.js K.POST_X.
  Grounding (NHRA-style staging layout, web-sourced at build time): the tree
  is the electronic starting device between the lanes ON the starting line;
  the stage beam sits on the line and the front tires break it (pre-stage
  beam 0.18 m behind it); the starter works the tree from immediately
  up-track of it, about one pace behind the beams, clear of front overhang.
  One pace ≈ 0.91 m. That is the post.
- **The staged cars' front tires sit AT the beams**: physics x is the
  front-tire contact centre at the beam (the sim integrates x over DIST and
  the splits are front-tire timing), and the renderer now anchors every
  WHEELED car by its front tire — the offset comes from SpoolWheels.DATA
  wheel fractions mapped through SPRITE_BOX exactly as wheels.js composes
  the sprite (mirrored cars use 1−u; nose is always screen-right after the
  mirror law). Wheel-less machines (DATA.w empty — Maglev, hover fangs)
  keep the centre anchor: they have no front tire; documented carve-out,
  and it protects the owner-approved Maglev moment framing.
- The staging camera shifts just enough that no staged rear bumper is
  cropped (max over both cars), then eases back to the race anchor over the
  first 30 m — a camera move only; worldX stays exact at every pixel.

## Measured, not eyeballed (window.__kGeom, written every frame)

Staging (tree1, desktop 1280×720; identical on phone; TV within 0.16 m on
the rival, caught mid-roll-in at the snapshot instant):

| measure | rendered | spec |
|---|---|---|
| player front tire → line | **0.000 m** | 0 (at the beam) |
| rival front tire → line | **0.000 m** | 0 (at the beam) |
| K → line | **0.910 m** | 0.91 (starter's post) |
| K → player rear bumper | **+3.534 m** (car scale) | falls out: front-tire anchor − post |
| K → rival rear bumper | **+3.292 m** (car scale) | falls out |
| K body on screen | 63.92 px at ppmF 42.05 | exactly 1.52 m at the far plane |
| mid-race (181 m, 86 mph) | drawn:true, postX −0.91, kX −1126.9, inFrame:false | she stays; the camera left |

The renderer keeps TWO scales (an inherited two-plane composition): the
lane-gap "world" scale (7.22 px/m) that places the line, the tree, K's post
and every split board, and the car plane (~42–45 px/m) that sizes the cars.
__kGeom reports K-to-car-rear in BOTH frames (car-plane metres and the raw
world-frame metres) so the compression is named, not hidden: in the world
frame her post is 22.12 m from the player's rear bumper line-position
because the car plane is drawn ~6× larger than the world plane — the same
compression every Spool build has shipped. In the frame the player actually
sees, she stands at the front tires — the starter's spot — and the
annotated capture shows the line marker passing through both front-tire
centres with K's post marker 0.91 m up-track.

## Beat sync (probe-timeline verified, performance.now windows)

burnout → STARE · tree1 → READY ("SET.") · tree2/tree3/greenwait → WAVE ·
green 0–550 ms → THROW (green) · 550–2100 ms → FLOURISH · after → IDLE at
her post · done → verdict held 3 s (win FLOURISH, loss/FOUL THUMB, the
verdict lines ride along) · unstaged idle 2.5 s+ → the stare steps. Pose
swaps are HARD cuts, exactly like the proven k-starting-line.mp4.

## Proof-process catches

1. **Pose crossfade ghost (caught in captures, fixed)**: the first build
   crossfaded mattes over 140 ms; two registered poses with different body
   centres double-exposed into a visible ghost in the READY capture.
   Removed — hard swaps, matching the approved animation. Diag now asserts
   the fade code is ABSENT.
2. **Screenshot latency vs the 550 ms throw window**: full-page screenshots
   on this VM are slower than the beat; the throw/flourish frames are
   canvas grabs (toDataURL at first pose sighting) — same pixels the player
   sees, no compositor delay. The pose timeline probe
   (probe-k-timeline-v9872.js) logs every phase/pose transition and is the
   timing evidence.

## Gates

- Diag **439/439** (was 431/431; +8 v9872 checks: pose assets exact,
  registration span 1024 on all seven, starterPost in the bible + soul,
  world-anchor wiring, no-disappearance law, front-tire anchor,
  measured-geometry surface, busts. Maintenance in house pattern: global
  cache token advanced v9871→v9872, physics bust 9863→9872; the v9866
  gear-gate and v9867 K-gate checks now assert the gate's ABSENCE; K BEATS
  + K VERDICTS rewritten onto pose()/verdict(won).)
- Survival **25/26** — the one dead check is the announcer single-voice
  REAL-clock audibility window (2 lines tagged, 1 heard in-window,
  maxSim=1 invariant held, race completed). Same documented load flake as
  v9857/v9858/v9870/v9871; this pass touches no announcer code. Disclosed,
  baseline-controlled by record.
- Captures: marketing/proof-v9872/ — staging-annotated.png (markers drawn
  FROM the measured geometry), staging-ready-canvas.png, staging-full.png,
  throw-green.png, launch-flourish.png, midrace-camera-left-her.png +
  midrace-full.png, line-side-after-cars-gone.png (verdict THUMB held at
  her post as the next pair stages), staging-phone.png, staging-tv.png,
  geometry.json, capture-log.txt. Zero page errors across all runs.

## Player-eye score: 8/10

She reads instantly at the line — true 5 ft against the cars, flag beats on
the tree's own clock, and she is simply THERE when you come back to the
line, which is the whole point of a starter. Points off: (1) at gameplay
size the far-plane placement puts her partly behind the far car's nose —
correct depth, but her READY/WAVE read small on a phone; (2) the two-scale
composition means her world-frame distance to the rear bumpers is a
rendering compression, named in __kGeom rather than eliminated — a true
single-scale world is a bigger rebuild than this pass; (3) the verdict
hold is 3 s — felt right in captures, unproven on a real device.
