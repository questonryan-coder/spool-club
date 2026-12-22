# v9898 — TOP-EXIT EFFECTS · BUILD REPORT

Dec 22, 2026. Status: **SHIPPED AND LIVE-VERIFIED** (ship record at the
end of this file). Built and proof-captured earlier the same day while
v9897 (wheel pass) was ahead of it in the owner-locked run order
(`marketing/aaa-program/PROGRAM.md`); shipped with full house
discipline (diag, hunk commits, push both branches, live byte-verify)
the moment v9897 landed. It kept its number — v9897 shipped as exactly
one version.

Patch: `v9898-top-exit-effects.patch` (applies to the v9896 index.html;
all 9 inline scripts pass `node --check`). Proofs in this folder are real
canvas captures of the patched build running.

## What it does

Four cars on the roster have exhausts that exit the **top** of the car.
Until now the game drew their flame horizontally backward off the pipe
opening — the wrong direction, convicted in the Dec 22 exhaust-exit
audit (`marketing/exhaust-exit-audit-2026-12-22.md`). v9898 gives the
top-exit class effects that leave from the measured pipe opening,
traveling the way the pipe points:

- **Stackrig Wasteland Rig** and **Chromerig Wasteland Rig** — vertical
  stacks: jet direction (−0.14, −0.99), essentially straight up.
- **Nitro Monster Top Fuel Dragster** and **Nitro Queen Top Fuel
  Dragster** — zoomie headers: jet direction (−0.52, −0.86), up and
  back at the headers' own angle.

Mechanics, both race views:

- The side-view jet is anchored exactly on the pipe opening and fired
  along the car's direction vector, with the jet's room cap re-aimed so
  the flame can actually climb; shock diamonds and ground glow follow
  the jet instead of sitting at the bumper; heat-shimmer particles rise
  off the stacks, driven by the same drive value.
- Shift-pop sparks and launch smoke (player and rival) leave along the
  pipe — up for these cars — instead of streaming backward.
- The rear-chase view gets a matching upward flame for the class
  (modeled on Hazard's proven stack jets — Hazard's hood-exit module is
  the standing precedent and is untouched).
- **Drive is the existing factor model, unchanged** — throttle/load,
  rpm, launch age, shift event and grade, nitrous flow, top-end speed,
  via the same `_flameK` the rear effects use. Effects Law holds:
  nothing is a constant loop, and the parked law still gates staging
  (k = 0 at staging, so no stack flame at the line — see proof 01/05).

## Proof captures (this folder)

- `00-control-current-build-topend.png` — the **unpatched** build, same
  matchup at the same moment: Nitro Queen's flame pours flat backward
  off its rear (wrong), Stackrig shows no upward flame. The "before."
- `01-stackrig-staging.png` — parked law respected: no flame at the line.
- `02-stackrig-launch.png` — Stackrig launches: an orange plume rises
  up-back off the stack top, tire smoke at the drives.
- `03-stackrig-shift-queen-plume.png` — at the shift, Nitro Queen (rival,
  143 mph) streams a long orange jet up-back off its zoomie headers.
- `04-stackrig-topend-queen-plume.png` — top end: the Queen's up-plume
  at 287 mph is the biggest flame in the set.
- `05-nitroqueen-staging.png` — Queen staged, clean.
- `06-nitroqueen-launch.png` — the money frame: the Queen launches and a
  blue plume blasts **up** out of its headers, tire smoke at the slick.
  In the control build this flame points at the ground behind the car.
- `07-nitroqueen-topend.png` — Queen at 172 mph. Honest frame: no plume
  visible at this instant (see score).
- `contact-sheet.png` — the set at a glance.
- Chromerig Wasteland Rig and Nitro Monster Top Fuel Dragster carry the
  identical treatment (same direction vectors as their captured twins)
  but were not separately captured; that gap is stated, not hidden.
  Nitro Queen is single-speed, so no shift frame exists for it.

## Honest player-eye score: 7.5 / 10

What lands: at launch and at the shift, the fix is unmistakable — the
flame leaves the pipe it should leave from, at the angle the art draws,
sized to the car, and the Queen's launch plume looks like a Top Fuel car
should. The direction defect is gone in every captured racing frame.

What holds it back:

1. **Top-end cruise can still look empty.** In `07`, at 172 mph, the
   Queen shows no visible header flame at the grabbed instant — the
   factor model's cruise value for the fuel class dips low between
   events, the same "vanishing cruise" the comparison board documents
   for ordinary cars. That is a drive-value question for the owner's
   board verdict (a cruise floor would lift this too), not a direction
   bug — but a player watching only top end could think nothing changed.
2. **Residual:** in the rear-chase view, boost particle spawns for the
   four cars still emit at the rear sill line (the flame itself is
   correct there now). Minor, visible only in that view, noted for the
   ship pass.
3. **Pre-existing artifact found, NOT from this patch:** two giant
   orange warning-sign discs appear mid-track in the Stackrig-vs-Queen
   matchup at speed — they are in the control capture
   (`00-control...`) on the **current unpatched build** too. Out of
   scope here; flagged for the bug sweep.

## Dependency

These effects are built in the game's **current** effects language on
purpose. If the comparison board
(`marketing/effects-comparison-2026-12-22/`) moves the owner to change
the general language (staging presence, cruise floor, rocket-style
multiplier), the top-exit effects get the same treatment in that same
pass — they share the drive model, so it is a values change, not a
rebuild. (At ship time the cruise-floor question was still with the
owner; v9898 shipped on the pure factor model, as built.)

## Ship record (Dec 22, 2026, ship pass)

**Commits:** patch (index.html only — the staged
`v9898-top-exit-effects.patch` applied clean against the v9897 tree) →
busts (sw.js CACHE `spoolclub-v9898`; diag pins advanced) → this report
+ ship proofs + PROGRAM.md. Pushed to BOTH branches
(origin/v9845-characters + origin/master).

**Diag:** `diag/test-v9837.js`, two runs on the shipped tree:
**745/759 both runs, fail set byte-identical to the v9897 baseline
run 2** (`diag-fails-v9898-run1.txt` / `diag-fails-v9898-run2.txt` vs
`../proof-v9897/diag-fails-baseline-run2.txt`). No new fail is
attributable to v9898; the stable PARKED staging fail remains
pre-existing baseline, untouched by this pass.

**Fresh ship proofs** (`ship/`, harness
`marketing/.tools/cap-fx-truth6-2026-12-22.js` — canvas-bitmap grabs at
state-verified instants, in-frame HUD is the ground truth):

- **Stackrig Wasteland Rig** — `ship-stackrig-launch.png`: genuine race
  frame (ET 0.709), the orange jet climbs up-back off the stack top —
  the rig-class direction proof. `ship-stackrig-staging.png`: at the
  line, zero stack flame — parked law holds.
- **Nitro Queen Top Fuel Dragster** — `ship-nitroqueen-launch.png`
  (racing, smoke at the slick) and, clearest of the set,
  `ship2-chromerig-topend.png`: the Queen at 288.5 mph in the far lane
  streaming a long orange plume **up-back** off its zoomie headers, in
  the shipped tree. `ship-nitroqueen-staging.png`: staged clean.
- **Chromerig Wasteland Rig** — genuine racing frames
  (`ship3-chromerig-launch.png` ET 0.695, tire smoke at the drives;
  `ship3-chromerig-shift.png` at the shift pop; `ship2-chromerig-topend.png`
  at 125.5 mph): no backward flame off the stack tops in any frame —
  the convicted artifact is absent. Its own plume was not isolated
  in-frame (rival occlusion at launch, cruise timing at top end); it
  carries the identical vector and treatment as Stackrig, whose plume
  is captured. Stated, not hidden.
- **Nitro Monster Top Fuel Dragster** — `ship2-nitromonster-launch.png`
  (ET 0.369, launching, smoke at the slick) and
  `ship2-nitromonster-topend.png` (156.4 mph): no plume at the grabbed
  top-end instant — the same cruise dip the build report documents for
  the Queen (proof 07). The dragster-class direction proof is the
  Queen's plume set above; the Monster shares its vector exactly.
- **Parked law, both classes:** one staging frame per car in `ship/`
  (stackrig, chromerig, nitromonster, nitroqueen) — every car clean at
  the line, no flame at standstill.
- Rig note: several mid-race grabs returned the parked staging bitmap
  (the intermittent renderer-park this rig is known for; in-frame
  ET 0.000 gives them away). Those frames were discarded and re-shot;
  every frame cited above was verified a live race frame by its
  in-frame HUD before being used as evidence.
- The two giant orange warning-sign discs appear in
  `ship2-chromerig-topend.png` exactly as in the build pass's control
  capture — pre-existing on the unpatched build, out of scope, already
  flagged for the bug sweep.

**Live verification:** curl against www.spoolclubcars.com — after the
Pages build rolled (tries 1–11 served the v9897 bytes, try 12 matched),
**md5 MATCH on both changed files**: index.html
`7b44eaed581caff8fd3c3e76b935c836`, sw.js
`2211130b6c89ef335c4a3a38fd805485` — identical to the shipped tree;
the matched sw.js carries CACHE `spoolclub-v9898`. Both branches at
e5fe3954 (report commit follows on top).

**Side deliverable:** the store crew's owed frame — the Streak Ladder
BANK IT / RUN IT decision bar painted in the fullscreen popout — saved
as `marketing/store-update-2026-12-22/shots/04-streak-decision.png`
(probe `marketing/.tools/probe-decbar-ship-v9898.js`; verdict PASS:
bar computed flex at a live decision, BANK IT click banked the pot).
Method note, stated plainly: the frame was captured on the shipped
tree, whose index.html + sw.js are md5-identical to the live origin
(verified above) — this rig's headless Chrome cannot traverse the
egress proxy to the live origin (`ERR_TUNNEL_CONNECTION_FAILED` on
every attempt), while curl verifies the bytes. The bytes in the frame
are the live build's bytes; the capture path is the house local-server
pattern, same as the v9897 proofs and the store pack's own captures.

**Honest player-eye score: 7.5/10** — unchanged from the build report,
because the ship pass changed nothing about the effects themselves.
The direction defect is gone in every racing frame the rig could hold
still, and the parked law holds for all four cars. Still held back by
the two things the build report named: top-end cruise can read empty
between events (a drive-value question sitting with the owner, not a
direction bug), and the rear-chase boost-particle residual at the rear
sill line. The owner's phone on the live build remains the final
verdict.
