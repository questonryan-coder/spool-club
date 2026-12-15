# Spool Club v131 — Physics v2, Sound Pack, True Relative Scale

## Physics v2 (`physics.js`, pure module, node-diag tested)
- Per-class profile (14 classes): traction cap rising with weight
  transfer/downforce, aero drag coefficient, launch ramp (boats plane,
  trains load, karts snap), gear-band powerband, nitrous ramp-in+taper.
- Calibration law (balance protection): A0 reproduces each machine's
  spec 0–60 under the v2 profile; per-machine vkScale reproduces the
  v130 quarter ET. Roster-wide quarter drift ≤0.05%, 0–60 err ≤0.007s
  (diag/test-physics-v131.js). Kings unchanged: Top Fuel pair 7.41,
  Jesko V4-E 7.76 (only Top Fuel beats it), real ZR1/SF90 9.61,
  Jesko/Venom dead tie as legacy. Mile: Top Fuel 18.6 still king.
- Fixed-step 240 Hz integration: identical results at any frame rate.
- Compatibility: ETs preserved, so best ETs, SCG1 ghost codes and board
  entries stay valid; new submissions tag `phys:2`. Sub-60 mph machine
  (bar stool) keeps the legacy curve verbatim.
- Player skill envelope unchanged: launch/shift/nitrous factors, rival
  stumbles, King/Monster-King multipliers all ride on top as before.

## Sound pack (`sfx.js`, synthesized, no samples)
Menu click (race controls excluded), coin, unlock sting, burnout screech
pitch-tracked to tire heat + sticky chirp in the 65–88% zone + smoke-out,
perfect-shift chime rising with streak, missed-shift grind/redline,
photo-finish heartbeat (close + near finish, stops at finish), win/lose
stings with crowd, crowd swell on dead-even splits and close finishes,
turbo spool whistle tracking staging revs. Global mute respected on every
cue; context created only from interaction/unlocked race (autoplay-safe).
Writes no save keys.

## True relative scale (`scaleOf` in physics.js)
Real length/height per class with per-machine overrides (streamliners
5.5 m, Raptor/Wagoneer, wagons, snowmobile/mower/stool, Jesko/ZR1X).
Display width = (len/4.6 m)^0.55 clamped [0.42, 1.85] vs the 216 px
player / 184 px rival car reference: train 1.85×, rocket 1.85×, rig
1.70×, Top Fuel 1.55×, boat 1.45×, truck 1.07×, car 1.00×, bike 0.67×,
kart 0.61×, stool 0.56×. Tall classes (h ≥ 1.9 m: truck/rig/train/
rocket/chariot/hover/boat) get a higher height cap (0.66w, max 86
logical px) so they read tall without leaving the lane. Applied in the
race canvas, DOM markers, ghost, and attract lanes.

## Honest gaps
No audio listening test or visual playtest on this VM (headless Chrome
policy-blocked) — mix levels and scale read are engineered + diag-proven;
owner laptop/phone verdict is the real check. Side art remains 620 px
native, so the largest machines (train/rocket at 1.85×) will look softer
in fullscreen until a 2× art pass.
