# v9883 — AAA CYCLE 2: THE VISIBLE WAY IN (first-minute funnel)

Shipped Dec 20 2026 off v9882 (HEAD 29496df8). Charter + full record:
`marketing/aaa-program/cycle-02.md` (ANALYZE → IMPROVE → UPDATE).
Base discipline: good-parts lock held — v9880 K, v9881 objects, v9882
wheels untouched (regression probes below); announcer untouched; nav
law untouched; no half screens (captures at portrait + landscape + TV).

## Headline

The funnel's front door was broken in a way that hid itself: **the
enter click dismissed its own gate** (target-phase handler sets
`introPlayWanted`, the same click bubbles to #intro's dismiss
listener — stack-traced in this ship's verification). The welcome
film and the v9844 poster beat have been unreachable on entry; the
gate failed open and looked like a fast load. v9883 restores the
designed gate, keeps its exit visible for 100% of its running time,
lands the RACE door on the STAGE IT control on every form factor,
and makes the tutorial's "Race!" button true.

## Changes

- **index.html** — gate click listener returns early for clicks on
  `#intro-ui` (the enter button); `#intro-skip` chip element + CSS
  (visible under `.playing` / `.poster-on`, pointer-events:none);
  `showPosterBeat` renames the chip to "TAP TO CONTINUE ▸";
  polish.js bust → ?v=9883, fit.js bust → ?v=9883.
- **fit.js** — RACE door scrolls to `#drag-btn` (deck-top fallback) +
  a 450 ms settle loop (≤6 tries, stops on screen change / in-view)
  whose corrective `__spoolPages.flip(1)` answers the TV oversize-span
  straddle (button offsetTop 3066 vs span start 3072).
- **polish.js** — tutorial final "Race!" button lands on STAGE IT
  with the same settle loop after closing the box.
- **sw.js** — CACHE `spoolclub-v9883`; shell busts for fit/polish.
- **diag/test-v9837.js** — CACHE/bust tokens advanced; +16 v9883
  assertions (wiring + the funnel probe record as a standing gate).

## Before / after (fresh-profile stranger, phone portrait)

| Measure | v9882 | v9883 |
|---|---|---|
| Welcome film on entry | never plays | plays |
| Poster beat on entry | never runs | runs |
| Gate exit visible | 0% of gate time | 100% |
| Taps to first control | 7 (9 via tutorial) | **5** (6 via tutorial) |
| DOWN flips RACE door → STAGE IT | 3 | **0** |

## Gates

- Diag **595/595** (579 baseline + 16 new).
- Survival **25/26 twice**; the dead entry (Race snapshot) is
  **byte-identical on a pristine v9882 control run in this session**
  (stash-controlled) — documented flake family since v9858, no
  regression. (A git-worktree control was attempted first and died
  on the VM disk quota; the stash control replaced it.)
- Object probe **18/18**, wheel probe **14/14** — re-run green on
  the v9883 tree (their shipped records restored afterward).
- Funnel after-probe **7/7** (`funnel-probe-after.json`): chip at
  opacity 1 during play; poster beat reached through the real gate
  chain (a decodable VP8 WebM stood in for the film bytes — the
  capture rig has no H.264 codec; every line of gate code is the
  shipped code); STAGE IT in view at portrait (5/6), landscape (3/7),
  TV (4/4, whole at span top); guided path = 5 taps to burnout live.
- Captures in this folder: `after-gate-chip-{portrait,landscape,tv}.png`,
  `after-poster-chip-portrait.png`, `after-stageit-{portrait,landscape,tv}.png`,
  `after-staging-portrait.png`; before-set + `funnel-probe-before.json`
  from the ANALYZE walk.
- Live byte-verify: **PASS** — live CACHE `spoolclub-v9883`; md5
  match 4/4 on www.spoolclubcars.com (sw.js 9a44f165…, index.html
  29d91fcc…, fit.js 8e5873cc…, polish.js b5c91d4e…). First check
  still served v9882 (Pages deploy lag ~5 min); re-check confirmed
  the v9883 bytes. Commit 50e67528 on both origin/v9845-characters
  and origin/master.

## Honest score

First minute: **5/10 → 7/10**. The welcome plays with a visible
exit; the door lands on the button everywhere; the tutorial pays
off. Not higher: the film is still 960×540 (4K rebirth owed,
separate pipeline); the hub's five crew cards still show coin-gated
RACE buttons to a 0-coin newcomer (F3d — owner's economics call,
argued in cycle-02.md); real-device load time unmeasured by this rig.

## Residuals / owner-flagged

- **Behavior change the owner will see:** entry now plays the
  welcome film (skippable via the chip) instead of jumping straight
  to the hub. This is the gate as designed and built (v9844's poster
  beat depends on it). If he prefers the accidental instant entry,
  the revert is the one listener guard in the gate script.
- Cycle 3 pointers (in cycle-02.md): F2 top-end decision design
  brief; F3d crew-card coin wall; deck internal paging read; F4
  attract silence (platform-bound).
