# v9891 — THE FULL-ROSTER PARADE PASS

**Owner directives (Dec 21, 2026):** (a) 00:47 audit found the credits
parade held only 84 of 96 cars and its wheels never rotated (static
`<img>` glide); owner tapped "Fix both in the next ship" 00:48.
(b) 00:50 add-on: the Orbital Roadster also performs its femto barrel
roll in the parade. AAA backlog item (10), pulled forward by the owner.
Base: live v9890 (CACHE spoolclub-v9890). CACHE now **spoolclub-v9891**;
arcade-pack.js bust **?v=9891** in index.html + sw.js SHELL.

## ⚠️ Brief correction — the roll car is `roadster2`, not `podroller`

The dispatch brief named the parade roll car "(id: podroller)". The
code truth: **`roadster2` is the "Orbital Roadster"** (thruster=true,
v9889 sig family "thruster") — the only car whose sig state can roll.
**`podroller` is the "Podroller V4-E"** (thruster=false, sig family
"none") — it can never roll, in a race or a parade. The roll is
implemented generically for any `rec.thruster` car (= roadster2 only),
so the parade roll the owner asked for happens on the correct car.
The brief's parenthetical was wrong; this note is the correction of
record.

## What shipped (arcade-pack.js only, plus cache/busts)

1. **Full roster.** PARADE_IDS now holds all **96** cars. The 12 added
   at their rankings-file ET positions, the ranked 84 keeping their
   exact relative order (diag-asserted): ackattack + driftfang after
   carbonwraith · floatfang after podroller · lightningbolt after
   salvanoscbx · dunereins after indyapex · saltreins after sf90 ·
   hydrofang + wavefang + sonicneedle + machneedle after mc20 ·
   railneedle after wagoneer · maglevneedle after r32. First stays
   nitroqueen, last stays stoolracer. `carRecord()` now also searches
   PARKED (lookup only — nothing iterates PARKED into garage, showroom
   or race lists; the parked five parade, they do not shelve).
2. **Rotating wheels.** The CSS `<img>` glide is deleted. Each lane
   (`#parade-lane`, `#finale-lane`) gets ONE canvas under a single
   shared rAF loop; every car is drawn through **SpoolWheels.drawCar**
   — the race renderer — fed its true ground speed (px/s ÷ its own
   scale-law px-per-metre → mph). Scale-law heights kept exactly
   (clamp(24,62,40×(H/1.28)^0.55), fixed 12px ground line, no size
   jitter); spawn cadence 580 ms and paradeRoar kept. Entry offset is
   now per-car (own estimated width + 40px) — strictly further
   off-screen than the old fixed −360px, which the widest new machines
   (Rail Needle ≈400px at parade height) would have poked out of.
   Wheel-less machines (Maglev + the four other fangs) carry no wheel
   data, so drawCar draws no discs — they cross on the sprite alone.
3. **The parade roll.** A thruster car gets a real `PHYS.sigNew` state
   at spawn; the state is stepped every frame and fires once at
   mid-crossing (`burstClean`, 0.9 s — the race's own inputs). The
   body transform is the race side view's own (vertical flip + lift
   arc about the car's centre, read from `sig.roll`). Exactly one full
   2π turn, zero time lost (crossing duration/speed never touched).
   No other car's flip ever leaves 1. State-driven — no CSS spin, no
   canned animation (the Honesty Clause was not needed: the wheel
   system reuse worked in full).

## Instrumented proof (probe-parade-v9891.js, phone 412×915)

All **13/13 verdicts PASS** on the final run (probe iterated 5 runs;
the physics verdicts were exact in every run that could sample them —
early runs' failures were instrument flaws, each diagnosed and fixed
in the open: mod-360 aliasing at snapshot cadence, wall-clock rulers
under frame starvation, the 60 s roll's finale handover freezing
mid-crossing cars):

- ROSTER 96 + ALL RESOLVE — ids=96, unresolved=[]
- ALL 96 SEEN CROSSING — 96/96 distinct ids active
- ROLLING TRUTH dth/dx == 1/r — **8/8 cars at 0–1% error**
  (nitroqueen 8.76 vs 8.77 deg/px · zr1 5.62 vs 5.62 · fordgt 5.75 vs
  5.74 · m4 6.09 vs 6.12 · crushking 7.16 vs 7.22 …) — the wheels turn
  exactly as fast as the ground passes, per car, per its own radius
- FEED UNMANGLED om == mph/rm — **80/80 cars at 0% error**
- TRANSLATION == fed ground speed (parade's own clock) — **6/6 at 0–1%**
- MAGLEV CLEAN — 15 samples, wheels=0, flips=[1], no fake rotation
- ORBITAL ROLL (credits) — flip to **−1.00**, rollK 1.00, angle
  **6.283 = 2π** · ORBITAL ROLL (finale) — flip **−0.99**, angle 6.283
- NO OTHER CAR ROTATES — both lanes, every sample flip exactly 1
- ZERO page errors, ZERO draw errors (7,446 draws in the final run)

Eyeball: `parade-roll-window.png`, `parade-late-loop.png`,
`parade-finale.png` + lane crops in this folder — cars on the ground
line at true scale in both lanes, wheel discs present.

## Gates

- **diag 750/759** on the shipped tree. All 9 fails are `probe:`
  verdicts read from battery-probe result files written during
  tonight's starved battery (see below) — every static/source check
  passes, including the 10 new v9891 checks and the 36 cache pins the
  v9890 ship left stale (advanced to spoolclub-v9891 per house
  pattern; the two script busts this era moved — attract 9890,
  arcade-pack 9891 — re-pinned to truth in the historical checks).
  Pristine-v9890 control in this environment: 711/751.
- **Parade probe 13/13** (above) — the gate this ship adds.
- **Battery under tonight's conditions — environment-attributed, by
  control.** The box rebooted mid-battery and ran at load ~17 with
  other lanes active; probes starved (races not completing, "no
  sample in band", sessions closed). Where measurements completed on
  the shipped tree they passed: drivetrain partial 4/8 PASS / 0 FAIL
  before the reboot kill; obj scenery 97.6% sand pixels (its one fail
  was the rig's race-completion timeout). **Pristine v9890 control,
  same night, same load:** survival dead set **identical 6/6**
  (xbox layer, P2 handshake, Standard Run, Cast poster, Announcer
  REAL clock, Scale law); body fails a subset of the shipped tree's
  with byte-identical evidence (nitroqueen squat 0.00 vs z32 0.53 on
  both); wheel fails the same no-sample class and crashed reading
  undefined. No battery failure is attributable to this pass — it
  touches only the credits/finale parade; the parade-adjacent
  survival items (Credits via hub, ROLL CREDITS, dance egg) read
  ALIVE. The standing announcer-clock / P2-handshake murk is
  unchanged and remains on the parent's board.
- Announcer audio: untouched. Save keys and car ids: untouched.
  Slip: untouched.

## Honest score: 8.7/10

The parade is now the whole roster, rolling true and — for one car —
rolling over, proven to 0–1% by instruments built for the purpose.
Held back from higher: the full battery could not be completed
cleanly tonight on either tree (environment, control-verified), so
the race-side gates rest on the diag + control comparison rather than
a fresh all-green battery; and the parade lane still sits behind the
credits' fixed buttons at the frame's bottom edge (pre-existing
layout, unchanged by this pass).
