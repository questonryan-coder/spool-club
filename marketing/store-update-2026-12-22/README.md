# Spool Club — Store Listing Update (Dec 22, 2026)

Owner directive (Dec 22 ~02:49 MST): "update itch and Microsoft with
screenshots and make sure everything is accurate." Screenshots sell by
choosing the game's best REAL moments — direct captures only (Policy
10.1.1.3 rule, Nov 20). Nothing in this pack is composited or staged art.

## Contents
- `itch-listing-2026-12-22.md` — corrected itch copy, paste-ready, with the
  apply checklist for the cloud-browser route. **The itch page itself is
  NOT yet updated** — itch edits go through the cloud browser only (house
  rule), which a background subagent cannot drive. Everything is staged
  here for a one-pass apply. Build zip untouched (frozen 1.0 lands Dec 24).
- `microsoft-listing-pack-2026-12-22.md` — the complete updated Microsoft
  pack for product 9NMJHWFNDGK4, ready for the owner's Partner Center
  pass + Submit click. Contains one BLOCKING pre-submit decision (the
  Streak Ladder vs the IARC simulated-gambling answer).
- `shots/` — five direct captures, 1920×1080 PNG, from the ?store=1
  Store-mode build (worktree at capture time: SW `spoolclub-v9896` — the
  brief said v9895; v9896 landed during the capture window, differences
  are card numbers + green-light determinism, nothing visual). The rig
  could not reach the live origin (the VM egress proxy returned an
  identical stub for every URL), so captures ran on the house local-server
  pattern against the shipped worktree, the same pattern the v9895 ship
  verification used.
  - `01-daily-drop.png` — Today's Drop: Zero Lag (EPIC, Drop #16), full
    spec sheet, COLLECT IT, Auction Game.
  - `02-kzoom-launch.png` — the launch beat: K mid-flag-throw at the lit
    tree, COLD bubble, dial board 11.78, full button deck. (Zoom state
    logged z=2.31, phase tree2.)
  - `03-top-end.png` — top end at the 1/4 stripe, both lanes' scoreboards
    live (ET 9.491 @ 144.4 vs 10.543 @ 116.0). Honest label: a top-end
    frame, NOT a photo finish — three engineered close-finish hunts
    (mirror + sandbagged shifts) never beat a ~1.1 s margin, so no frame
    is labeled "photo finish."
  - `06-garage-full.png` — Crew Championship season board + The Pioneers
    Bay collection cards, all 96 machines owned (garage value ≈ $98.9M).
  - `07-timeslip.png` — the paper timeslip: full splits, speed trace,
    PERFECT shift grades, ladder rung banner, canonical logo.
  - `itch-cover-630x500.png` — straight crop of the launch capture.
  - `not-used/` — rejected frames, kept for the record: the parade/credits
    frames (cars render as a thin bottom strip under a scenic credits
    overlay — scenic-dominant, fails the store rule), three blowout stripe
    candidates, the attract-moment frames, and a mid-race frame that does
    NOT show the decision bar (mislabeled in round 1; corrected here).
- OWED: the BANK IT / RUN IT screenshot — see the note in either listing
  doc. The decision state is verified live in the Store build; the bar
  paints only in the phone fullscreen race geometry, which the desktop
  rig could not reproduce at store size in six attempts.

## Capture tooling (marketing/.tools/)
cap-store-v9895.js (main set) · cap-drop-fix.js (drop card) ·
cap-fix-round2.js / cap-fix-round3.js (garage, parade, decision hunts) ·
cap-decision-final.js / cap-decision-mobile.js (decision, same-tick reads).
Run logs: shots/capture-log.json + console output in the task record.
