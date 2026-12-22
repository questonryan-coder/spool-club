# SPOOL CLUB ORBFANG — REBUILD SPEC (staged, ship-ready)

Owner order Dec 22, 2026 (03:48–03:51 MST, voice) + amendments 1–9. Queue slot:
**the next version after v9897 (wheel pass) and the effects truth pass** — registered
in `marketing/aaa-program/PROGRAM.md`. Nothing in this folder touches the live build;
integration applies `orbfang.patch` when the slot opens.

## 0. THE FINDING THAT SHAPES THE BUILD

Wavefang was NOT on the active roster. Since v9843 (owner ruling Dec 18) it sits in
`const PARKED` in cars.js — five machines parked as non-strip vehicles ("the two
hydroplane boats (water only)… nothing in the game iterates PARKED, so they are
unreachable — garage, showroom, races, parade, quests"). The v9855 precedent brought
seven machines back when they became strip-drivable ("whatever could be driven on a
dragstrip can return"). **The rebuild is the return:** on four driven rubber spheres
the machine is dragstrip-drivable, so the patch moves the record from PARKED back
into MONSTERS — same id `wavefang`, same slot #84, same save key, so any pre-parking
owner's garage record still resolves to this machine. PARKED drops to four
(Hydrofang, Floatfang, Driftfang, Rail Needle). DRIVERS.md's parked-five note needs
its line updated at integration (a driver is assigned "before it ships" per that
file's own rule — flagged in the checklist, not done here).

## 1. IDENTITY

- MAKE: **Spool Club** · MODEL: **Orbfang** (Fang lineage: Hydrofang, Floatfang,
  Driftfang, Twinfang — no roster collision; "Orbfang" appears nowhere else).
- id `wavefang` (unchanged), num 84, rarity Monster, role class.
- Former identity retired everywhere on live surfaces: name "Wavefang Fastest Boat
  Monster", cls "boat", "Jet hydroplane twin-turbo monster (fantasy)".

## 2. THE MACHINE (all owner amendments)

Former jet hydroplane hull, rebuilt as a land machine:
- **Four sphere wheels** — fully spherical RUBBER ball tires (tread wrapping the
  ball, driven hub at center), one per corner, seated in wide flared arches.
  Rubber is the story: the spheres hook instantly.
- **Wide body kit** — flared, widened stance over the spheres.
- **Twin turbos ARE the taillights** — two exposed snail housings at the stern,
  one each side, compressor faces glowing amber; they feed the exhaust system
  directly (turbos → stacks → fire). Housings glow with heat as boost builds —
  an effects state driven by throttle/boost, never a loop (see §5).
- **Signature exhaust** — a bank of FIVE heat-discolored stacks sweeping up and
  over the stern from the turbos. Effects emit from all five real outlets (§5).
- **Aero** — front canards (dive planes) at the bow corners, front splitter,
  stern aero coherent with the stack/turbo tail.
- **Underglow** — teal pool under the hull, part of the car's lit state (§5).
- **Livery (ONE — the second-livery amendment was cancelled by the owner;
  it belongs to a different car/game)** — full retro racing wrap, the most
  branded machine on the roster: deep teal + cream + burnt orange period scheme
  (night-lit), ORBFANG model script, 84 roundel, and the canonical Spool Club
  logo asset composited unchanged at badge scale (brand law, logo.js — never
  redrawn). All marks original; zero borrowed emblems.

## 3. SPECS — MEASURED, NOT INVENTED (v9843/v9896 card-truth law)

Physics: new class profile `sphere` in physics.js CLASS
{vk:38, kd:0.00013, trac:23.0, wt:0.30, launchTau:0.07, launchSoft:0.14, pb:0.03,
nosRamp:0.20, gears:2, len:8.8, h:2.5} + MTUNE `wavefang:{dz:0, ks:5.954}`.
Inputs: hp 6800, tq 5900, wt 5900 lb, awd:true, top 330.
Measured with the game's own integrator (scratch/calibrate.js + variants*.js,
simTo @240 Hz, skill 1 — the diag method), verified end-to-end through the real
`machine()` path on the patched files (scratch/verify.js — VERIFY CLEAN):

| Card line | Value | Basis |
|---|---|---|
| 0–60 | **2.55 s** | sim 2.546 (anchor, dz 0 — the card reads the sim's own number) |
| Quarter ET | **9.09 s** | sim 9.087 (0.028% from card) |
| Quarter trap | **185 mph** | sim 185.1 |
| Eighth | 6.30 @ 136 | sim (record only) |
| Mile | 19.47 @ 326 | sim (record only — the huge top end is real) |
| Top speed | **330 mph** | cap reached in the 8 km check (63.4 s) |

Old card was 3.3 / 10.4 @ 238 / top 330: launch-poor, as the owner said. The new
car is launch-strong (2.55) and quicker everywhere it is measured; the quarter
trap reads lower than the old card's 238 because that number was a legacy-model
claim the current physics never reproduced (the same class of correction v9896
applied to Maglev Needle and Volt Kart) — in current physics a ~9.0 s MTUNE car
traps 160–190 (cf. Podroller 8.80 @ 160, Twinfang 7.95 @ 188, both sim-verified).
Price 600 / value 2400, set against the Monster class at its measured pace.

## 4. GEOMETRY RECORD (measured from the finished cutout, 2800×821 canvas)

Wheels (wheels.js DATA format [cx, cy, w, h], normalized; centers by visual
grounding on the final art, diameters from hub-to-ground-line measurement;
**integration re-verifies seating with the v9897 wheel-fit tooling**):
- Rear sphere: [0.188, 0.656, 0.159, 0.542] · Front sphere: [0.690, 0.708, 0.128, 0.438]
- DATA: `"wavefang":{"d":"awd","w":[[0.188,0.656,0.159,0.542],[0.690,0.708,0.128,0.438]]}`
- FAMILY: `"wavefang":"sphere"` — NEW family name; the wheel-motion system
  (wheels.js exports FAMILY to it) is being rebuilt by v9897 — integration
  registers/confirms the family there. One wheel system only: the spheres are
  baked in the side art AND carried in DATA exactly as the fixed system requires;
  never a second misaligned overlay (the v9897 defect class).

Exhaust outlets (amendment 1: effects emit from ALL real outlets, in proportion —
recorded here so the effects pass never guesses). Five stack mouths, normalized
[ x, y ] on the side-art canvas, stern→bow order:
`[[0.068,0.103],[0.105,0.084],[0.139,0.068],[0.179,0.052],[0.213,0.060]]`
Legacy single-anchor EXH is set to the bank centroid `[0.139, 0.073]`; the full
list above is the multi-outlet record for the effects truth pass to consume in
whatever multi-point form its audit standardizes.
Turbo (taillight) housing centers: `[0.038,0.389]` and `[0.119,0.393]` — the
boost-glow effect anchors here.
Underglow: pool centered [0.51, 0.945], accent teal #2EE6C8, baked into the
cutout as the static lit state; in-race it renders as cast light under the car
whenever the car's lit states are on (Effects Law — state-driven, no loop).

DIMS (physics.js): wavefang {len:8.80, h:2.50} — unchanged; the hull kept its size.
index.html NOSE_RIGHT already lists wavefang:1 and the new art is nose-right —
no change. SPRITE_BOX stays [0,0,1,1] (full-frame cutout, trimmed like its peers).

## 5. EFFECTS HOOKS (for the effects truth pass, not built here)

- Stack flames/exhaust: emit from the five outlets in §4, proportioned across the
  bank, driven by throttle/shift/boost state.
- Turbo-tail glow: housing emissive rises with boost; brightest on launch and
  shifts; idle = faint amber. Anchors in §4.
- Underglow: on with the car's lit states (staging/race at night), intensity
  steady-state per state — present or not, never pulsing on a timer.
- Sphere motion: inherits the v9897-fixed wheel system (rotation from ground
  truth; spheres are this car's own wheels in DATA + art).

## 6. ART DELIVERABLES (in art-staging/)

- `orbfang-side-final.webp` — **THE owner deliverable**: the car itself, clean
  transparent cutout, 2800×821 RGBA, house side-art standard (rembg isnet +
  house alpha clean, same as diag/cutout-side-art.py). Becomes
  `art/side/wavefang.webp` at integration.
- `orbfang-card.jpg` — 1200×800 card art (night strip scene, same machine).
  Becomes `art/bikes/wavefang.jpg` at integration.
- `proof-inrace-size.jpg` / `proof-card-size.jpg` — readability proofs at
  520 px / 350 px: spheres, stacks, turbo glow, script, roundel all still read.
- Generation sources + finish script in scratch/ (finish_orbfang.py).

## 7. INTEGRATION CHECKLIST (when the queue slot opens)

1. Apply `orbfang.patch` (cars.js, physics.js, wheels.js); bump sideArt `?v=`
   to the ship version; install the two art files at their canonical paths.
2. Run diag (incl. test-physics roster checks — wavefang now iterates as an
   active Monster) + scratch/verify.js against the live tree.
3. Re-verify sphere seating with the v9897 wheel-fit tooling; register the
   "sphere" FAMILY in the rebuilt wheel system.
4. Confirm `sway` removal (the parked boat carried sway:true; the patch drops
   it — a wheeled car must not bob like a boat) and `stream:true` retention
   against the effects pass's flag semantics.
5. Assign a driver per story/DRIVERS.md's rule ("takes a regular by the same
   tag-fit rules before it ships") and update that file's parked-five line;
   sweep story/drivers-data.js (no wavefang entry exists today).
6. Stale-reference sweep: ROSTER-NUMBERS.md, quarter-mile-rankings-all-cars.md,
   car-perfection-audit — update name/specs; historical build reports keep
   their text (history is not rewritten).
7. Ship per house discipline: version bump, proof captures (card, pick panel,
   in-race at line/launch/top-end) in marketing/proof-<version>/, BUILD-REPORT,
   live md5 verify.
