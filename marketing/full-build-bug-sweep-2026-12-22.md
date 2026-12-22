# FULL-BUILD BUG SWEEP — 2026-12-22 (harvest + completion pass)

**Build swept:** v9901 (live), worktree `~/workspace/spool-club-v9845`, branch `v9845-characters`.
**Sources:** the test crew's raw artifacts in `~/workspace/spool-test-crew/` (the crew's own
`full-build-bug-sweep` final report was never written — its sessions, logs and state dumps
were harvested directly), the v9898 build-pass flags, the decprobe finding, plus a fresh
played completion pass run for this sweep on the v9901 tree (desktop / phone / attract /
player-2 join / garage), recorded in `marketing/proof-v9902/probe/played-checks.json`.

Crew sessions desk2, desk5, run1, run2 and the main sweep file (`sweep-results.json`,
against v9895) recorded **zero defects**. The two "breaks play" verdicts (desk3, desk4)
and the v9898 flags were each re-tested against v9901 before being believed.

---

## CONFIRMED DEFECTS

### 1. Two giant orange warning-sign discs in Stackrig-vs-Queen (and Chromerig-vs-Queen) — FIXED in v9902
- **Evidence:** `marketing/proof-v9898/04-stackrig-topend-queen-plume.png` and
  `marketing/proof-v9898/ship/ship2-chromerig-topend.png` — two huge solid orange discs
  with a dark hub and triangular seams sit mid-track behind the Nitro Queen after she
  crosses. Flagged pre-existing by the v9898 pass (present in its unpatched control
  capture) and routed to this sweep.
- **Root cause (code):** they are the Queen's parachute canopies, drawn by `_drawChute89`
  (index.html). The *state* is lawful — trap ~298 mph ⇒ two canopies of 3.0 m at her own
  display scale (physics.js chute table; the diag chute checks pass as designed). The
  *paint* was the defect: a clean saturated radial-gradient ellipse at alpha .96, three
  straight seams converging on a dark hub — at giant-class scale that reads as two
  warning signs, not fabric. The v9889 chute proof had only ever eyeballed the canopy in
  portrait stills, where its own report called the deployed frames "visually subtle."
- **Fix (v9902):** paint only — scalloped blossom edge, six curved panel seams, a lit
  crescent + shaded skirt, slightly translucent. State, true-scale diameter, trail
  geometry, timing and chute drag are byte-for-byte the v9889 design.

### 2. Top-end cruise plume can read empty — FIXED in v9902 (cruise floor)
- **Evidence:** v9898 honest score notes (`07-nitroqueen-topend.png`, Queen at 172 mph,
  no visible header flame at the grabbed instant) and the Dec 22 effects comparison
  board (`marketing/effects-comparison-2026-12-22/NOTE.md`: cruise k "can sit at or
  below the renderer's cutoff… an ordinary car's exhaust can vanish for stretches").
- **Measured for this sweep (live, v9901 tree):** the Queen's rpm factor is **0 for the
  whole run** — a single-speed car gives the player tach nothing to sweep — so her
  cruise exhaust rested on throttle + top-end alone, reading 0.33–0.49 across a full
  sampled run; the renderer's per-pipe flicker can catch near-empty instants in that
  band. Ordinary cars dip the same way at a gear-band bottom right after a shift.
- **Fix (v9902):** a small floor inside `SpoolWheels.factors()` — under power at
  ≥60 mph, exhaust never falls below 0.36 + 0.10·topEnd. No floor parked, none on the
  brakes (coast), everything above the floor still the factor sum. Diag-asserted.

### 3. Orbital Roadster (roadster2) unearnable since v9892 — FIXED in v9902
- The v9892 owner ruling removed the Orbital Catch chain; no grant path for roadster2
  existed anywhere after it, while `soul.js`'s Legend unlock requires every active
  machine owned — so the secret car *and* the Legend endgame were both unfinishable.
- **Fix (v9902):** re-homed to the first Drag King crown (see the v9902 build report for
  the reasoning), with its garage bay card (`renderGarageRoadster`, the `#roadster-card`
  anchor finally has a card) and all stale "Orbital Catch" copy corrected (cars.js story,
  showroom lock labels).

### 4. In-game shop link pointed at the retired sticker slug — FIXED in v9902
- Fourthwall renamed "Spool Club Badge Sticker" → "Spool Club Logo Sticker"; the product
  URL moved from `/products/spool-club-badge-sticker` to `/products/spool-club-logo-sticker`
  (verified live: new slug serves the product, $10, InStock). The Prize Counter card in
  index.html still pointed at the old slug. **Fix:** updated. The other four in-game
  Fourthwall links (Founding tee, Founding hoodie, Phantom Strike tee, Spool Club
  collection) were fetched live during this sweep and all resolve.

---

## REPORTED, RE-TESTED, NOT DEFECTS

### 5. "Daily Drop has no working collect control after dismissing the welcome card" (desk3) — NOT REPRODUCED; probe artifact
- Desk3's probe drove the page with DOM clicks and visibility-only checks. Two facts it
  could not see: (1) the intro film gate stays on top of the hub for its whole window
  (by design — PRESS START plays the welcome film, tap skips it), so DOM-driven probes
  interact with a UI a human can't tap yet; (2) desk4's attempt at the same flow died on
  the probe's own `SyntaxError: missing ) after argument list` before testing anything.
- **Real-input proof on v9901** (this sweep, mouse only): PRESS START → tap film to skip
  → poster beat → hub → Daily Drop door → GOT IT → scroll → real click on
  `#b-collect` — `elementFromPoint` at the button's center returns the button itself and
  the garage count goes 0 → 1, no page errors. The collect handler, button and flow are
  sound. Recorded in `marketing/proof-v9902/probe/played-checks.json` + the drop
  micro-tests run for this sweep.

### 6. "Returning player with a full garage never reaches the hub" (desk4) — NOT REPRODUCED
- Desk4's session was rig-sick: its own log records CDP screenshot timeouts
  (`Page.captureScreenshot` timeouts on the drop and re-entry shots) in the same session,
  and no console/page errors were recorded against the game.
- **Re-test on v9901** (this sweep): garage seeded with all 92 roster machines
  (day 20000, the crew's own seed shape), page reloaded — enter button at ~11.7 s, hub
  reached immediately after; the garage then renders all 92 card images (no pager —
  the full grid renders; 92 unique card images counted across the scroll). Slow-ish
  first paint with a full garage on this VM's headless rig, but never stuck.

### 7. Streak Ladder decision bar (#dec-bar) missing in the race popout (decprobe) — ALREADY FIXED (v9897)
- Verified in the v9901 code: `racefs.js` placement rules keep `dec-bar` in the popout
  (fs-keep list) and `decPaint` sets its display with `!important` priority. No action.

---

## COMPLETION PASS (this sweep, v9901 tree — all PASS)
- **Boot/enter** (desktop 1280×800 and phone 390×844): hub reached, no page errors.
- **Race flow:** race screen stages (canvas live, phase reaches the tree), played races
  complete and settle (see the v9902 chute/announcer proof runs).
- **Player 2:** `join.html` boots as the full Lane-2 client (garage, live race, Prize
  Counter, records) with no errors; the two-device retest remains an owner step.
- **Attract:** `?attract=1` cold-opens into the attract scene (element visible, canvases
  running).
- **Garage:** full-collection render + scroll audit (see #6); car modal path exercised
  by the crew on v9895 with no defects.
- **Landscape:** the fx-truth and chute proof runs at 1306×800 play clean.
- Only console noise observed: Supabase realtime websocket failures — the sandbox's
  network tunnel, not the game (the live site connects normally).

## OWNER STEPS CARRIED (not machine-fixable)
Microsoft Store Submit click · Race a Friend two-device retest · itch screenshot
deletions · ID@Xbox EIN. (See the v9902 build report.)
