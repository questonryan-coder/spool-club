# AAA RE-AUDIT — v9848 (Dec 18, 2026, evening)

Re-score of `marketing/aaa-standard-audit-2026-12-18.md` (overall **6.3/10**) against the
shipped v9848 build (commit 14d7f4bf, live byte-verified on spoolclubcars.com).
Rule: a 10 claimed without evidence is a fail. Where a platform gate caps us, the gate is
named and only what we control is scored. North star (owner, Dec 18 20:28): **Top-10-arcade
caliber, 10/10 grade** — this table is the distance still to travel, stated plainly.

## Score table

| Axis | Audit (v9847) | Re-audit (v9848) | Evidence |
|---|---|---|---|
| Performance | 6.5 | **7.0** | Measured report (`perf-report-v9848.md`) + package-weight audit (70.0MB download / 72.6MB install, the 99MB figure corrected). Numbers are VM/SwiftShader-bound (race p50 33.3ms) — **60fps on a real device is NOT claimed; a real-device measurement is still owed.** Score rises on truth + telemetry existing, not on proven device fps. |
| Input Integrity | 7.0 | **8.5** | Gamepad disconnect mid-race auto-pauses (dt frozen) behind a branded reconnect prompt; hot-plug re-dispatch; any key/tap/pad clears. Survival-gated. Not 10: no dead-zone/rebind UI; touch parity argued from one handler set, not device-proven. |
| Platform Readiness | 4.0 | **6.5** | Web layer driven to cert shape: two-step big text (24px/30px at ≥1900px), console title-safe inset, offline SW, save integrity (checksummed last-good backup — with a real defect the new gate caught and killed: the backup itself could absorb corruption; fixed and probe-verified). **THE GATE: the real GDK/Live build (Live identity, connected storage, Gamerscore) waits on ID@Xbox approval. Not faked, not scored.** |
| Audio | 7.5 | **8.5** | One stated loudness discipline (music .90 / sfx 1.00 / voice .92 into matched compressor ceilings; SFX master corrected 1.28→1.00); night law scales ALL masters ×0.55 live; crowd bed 0.55→0.36 under the voice; day-alternate chord beds against session fatigue. Announcer chain untouched (locked, survival-gated: 5 tagged lines, maxSim 1). Not 10: not a single-shared-AudioContext rewrite — three masters under one discipline, stated honestly. |
| Game Feel | 7.0 | **7.5** | Lane plates rebuilt to four separated lines (MPH/name collision dead at staging + mid-race, phone + desktop captures); Prize Counter redemption beat (the Keeper slides the prize); attract repairs. Core race feel (shift windows, physics) unchanged this phase — the rise is readability + reward feel only. |
| Presentation / Store | 5.5 | **8.0** | Store packet re-truthed line-by-line (coins ARE purchasable, Crew Supporter $5/mo real — the Dec 14 packet's "earn-only / no purchases" claims were false and are corrected in both copies); in-game false copy fixed everywhere including the player's own "Earn-only, always" line; Mystery Drop has a designed unrevealed state; headings clear the bezel at 1080p; portrait title/pill collision fixed; Prize Counter is a real arcade surface. Store MEDIA re-capture on v9848 is the media lane's next run — screenshots/trailer not yet re-shot, so this is the game's side only. |
| **Overall** | **6.3** | **7.7** | Mean of the six axes. The honest gap to 10: real-device performance proof, the GDK build (gated), a single-bus audio rewrite, and the pixel program below. |

## Pass-by-pass (Phase 2)

1. **Input integrity** — DONE (above). 2. **Suspend/save survival** — DONE: mid-race
snapshot voids to staging with a player-facing notice (no coins lost); checksummed
last-good backup; guardTick corruption-absorption defect found BY the new gate and fixed.
3. **Cloud/achievements** — DONE: achievements + display keys in cloudsave, union merge
(monotonic), display prefs never cloud-overwritten. 4. **Store truth** — DONE (above).
5. **Audio unification** — DONE as a discipline (above). 6. **Performance truth** — DONE:
telemetry + report + weight audit published; device proof owed. 7. **Economy visibility** —
DONE: Club Ledger in the shop (95 coins/day earn-once cap tabled from source constants,
regPay uncapped stated, full-build math shown); **re-pacing verdict: NONE** — the audit's
"week per car" counted only the daily layer. 8. **Platform web layer** — DONE to the GDK
line (above). 9. **Presentation** — DONE (above) + attract (below). 10. **This re-audit** —
with the survival gate at **26/26 ALIVE** and diag **183/183** on the shipped build, and
Phase 1 screens re-verified on the final build (acceptance captures in
`marketing/proof-v9848/`).

## Attract — the Busy Arcade Test (owner standard, Dec 18 20:11)

Scored as ordered: would it stop a stranger mid-stride with 50 other machines flashing?

| Test element | State | Verdict |
|---|---|---|
| Hook legible at distance < 3s | Poster-centered composition (owner-approved baseline: "still the best attract so far"), logo treatment, poster now FILLS its frame at its own aspect — no blurred cover bands | PASS |
| Captions clean | Captions drawn once for the dominant card; the crossfade double-draw ("MIDTHECASTAWD") is dead, verified mid-fade | PASS |
| Deck fits everywhere | Measured inside the frame at 1920/1536/1366/1280/1024/800 widths; grid hardened (minmax(0,…)) for small effective widths (Chromebook scaling) | PASS |
| Motion everywhere | Beat cycle: heroes rotation, demo race, parade, cast — living loop, nothing static | PASS |
| Announcer come-ons | Beats 1 + 5 fire locked announcer call-outs through the single-voice scheduler (champion/challenger lines as call-outs) | PARTIAL |
| **Bespoke attract copy** | Come-ons written FOR the attract need new KONG recordings — **not buildable tonight, not faked** | **OWED** |
| Full-roster parade variety | Heroes rotation is 6 cards (the approved beat math); roster variety lives in the demo-race card rotation across laps | PARTIAL |

**Attract score: 8/10 against the busy-arcade test.** It would stop a glance and hold it;
the last two points are bespoke come-on recordings and a wider hero rotation, both named,
neither faked.

## Femto-pixel standard (owner, Dec 18 20:27) — honest state

"Every pixel accurate at femto scale" is now the binding acceptance standard. Where it
holds today, and where it does not — no rounding up:

- **HOLDS**: lane-plate text (four separated lines, zero overlap at staging/mid-race,
  phone + desktop captures); frame/bezel edges (CSS-exact layered borders, measured deck
  bounds at six widths); hub text (measured fitHub guarantee — CREDITS visible without
  scroll at 915×412 and 412×915).
- **DOES NOT HOLD YET**: legacy car cutouts carry matte fringe at zoomed resolution
  (visible on the current streamliner art edges); the car-perfection audit's split-paint
  class (color truth differing across a car's side/front/rear/card views) has NOT been
  pixel-audited car-by-car across all 96; the five concept-illegible machines
  (stoolracer, mowmonster, snowkart, hydrofang, wavefang) fail concept AND carry the
  shared-body defect. **The re-art five are the first class under the new standard
  (in flight as the next build)**; a full 96-car pixel audit is a defined program with
  zoomed evidence per class, not a completed claim.
- Rule adopted: no pass asserts pixel accuracy without zoomed pixel-evidence in its
  acceptance set.

## Residuals (named, not buried)

- Real two-device P2 test still owed (protocol-level join proven; sandbox blocks the
  browser wss path — never faked).
- Real-device frame pacing unproven (VM numbers labeled as such).
- Result-sheet tail scrolls internally on 412px-tall screens.
- Cabinet focusFirst lands on sub-screens' BACK button first.
- Bespoke attract come-on recordings owed.
- GDK/Live build gated on ID@Xbox approval.
