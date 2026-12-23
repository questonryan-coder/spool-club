# Spool Club — Microsoft Store Listing Pack, Updated (Dec 22, 2026)

Product: **Spool Club** · Store ID **9NMJHWFNDGK4** · Partner Center draft
was filled Dec 14, 2026 (all sections Complete, Submit enabled, NOT
submitted). This pack is the Dec 22 UPDATE to that draft: fresh screenshots
from the current build + corrected copy. **The Submit click is the owner's.**
Base packet (unchanged sections): `../microsoft-store-listing-2026-12-14.md`.
Account context: Xbox/Partner Center via spoolclubgames@outlook.com.
Publisher: Queston Safety Systems LLC · Support: auraflof@gmail.com ·
Privacy: https://spoolclubcars.com/privacy.html · Price: Free.

Build captured: the worktree build at capture time (SW `spoolclub-v9896`;
the brief said v9895 — v9896 landed during the capture window; differences
are card-number corrections + green-light determinism, nothing visual).
All screenshots are **direct captures of the ?store=1 Store-mode build**,
1920×1080 PNG (requirement: ≥1366×768), real UI only — Policy 10.1.1.3
compliant (the Nov 20 rule: direct product captures, never scenic art).

## ⚠ BLOCKING DECISION BEFORE SUBMIT — Streak Ladder vs the age rating

The Dec 14 clean-rating position rests on v147: Challenge races and the
Confidence Call (the coin-risk mechanics) are ABSENT in the ?store=1 Store
build, so the IARC "simulated gambling" answer is NO.

**That is no longer the whole truth.** The Streak Ladder (shipped v9894,
Dec 21) is ACTIVE in the Store build — verified by direct capture in
?store=1 on Dec 22 (the BANK IT / RUN IT decision bar fires mid-race;
the pot is earned coins, doubled on a win, burned on a loss). It is a
coin-wager mechanic the v147 gating never covered.

Before Submit, ONE of these must happen:
- **(A — recommended, matches the owner's Dec 14 "smartest" ruling pattern)**
  Gate the ladder's coin risk in ?store=1 the same way Challenge/Confidence
  were gated (ladder may run as pure progression; no pot burn in the Store
  build), keep the IARC answer NO, ship the clean ratings.
- **(B)** Re-answer IARC simulated gambling = YES and accept the Dec 14
  ratings profile (ESRB Everyone / PEGI 3 held; ACB R18, GAMR 16,
  PCBP 12, DGSC PG15 followed last time).
Note: Store-build coins are earn-only (no purchase path in-build), which
mitigates but does not change the questionnaire's letter. The features
copy below advertises the Streak Ladder **only if it stays in the Store
build** — under option (A) with the ladder reduced to progression, keep
the bullet but drop "bank the pot or run it" wording; under a full gate,
delete the bullet.

## Screenshots (replace the draft's six, in this order)
All in `shots/` beside this file — five verified frames ship now:
1. `02-kzoom-launch.png` — the launch: K throws the flag as the tree lights
2. `03-top-end.png` — top end at the stripe, live lane scoreboards
3. `01-daily-drop.png` — Today's Drop card with the full spec sheet
4. `06-garage-full.png` — season board + the collection bays (96 owned)
5. `07-timeslip.png` — the paper timeslip: splits, speed trace, shift grades
OWED — a sixth frame, the BANK IT / RUN IT decision: the decision state
verifiably fires in the ?store=1 build (pot 2 at gear 2, capture-logged),
but the bar only paints inside the phone fullscreen race view; six attempts
at 1920×1080 (desktop + mobile-emulated) never saw it paint (computed
display stayed "none"), and the one existing proof frame (v9895 phone rig,
915×412) is under the 1366×768 minimum. Capture it in the fs geometry at
store size before or after submit and slot it at #3 — do not substitute a
different moment under that label. Side flag for the build crew: verify the
dec-bar paints for real desktop-browser players, not only in the phone fs
view — the headless rig may be the gap, but it is worth one real-device look.
Logo / poster / box art / hero: reuse `../store-logos/` unchanged — verified
Dec 22 to carry the ONE canonical logo (chrome SPOOL, turbos as the O's,
pink CLUB). No trailer (none exists; both game trailers were cancelled).

## Copy updates (delta vs the Dec 14 packet)

**Short description — REPLACE with:**
Spool Club is a free arcade drag-racing and collecting game. Daily-drop
collecting, a garage and vault, ghost racing, leaderboards, Monster
Stages — and the Streak Ladder: bank your shift-combo pot or run it for
double. Drag race 96 machines; six new machines arrive every month
through 2027, growing the roster to 168. Coins earned by playing;
optional coin packs if you want a shortcut.

**Description — REPLACE the two middle paragraphs of the Dec 14 text with:**
Collect 96 machines — twin-turbo legends, Top Fuel dragsters, streamliner
bikes, karts, boats, trains and the Monster class — each with its own
physics, engine voice and shift feel. Six new machines arrive every month
through 2027, growing the roster to 168. A new collectible drops daily;
the Vault holds the rarest machines behind real achievements.

Clean shifts build a coin pot on the Streak Ladder: BANK IT to lock the
pot safe, or RUN IT and let it ride — win and the pot doubles, lose and
it burns, across seven rungs of quicker cars. Race your best-time ghost,
swap ghost codes with friends, and chase the club boards. Five Monster
Stage boss nights run from the Foundry to the Icebox.
*(Delete the Streak Ladder paragraph if the pre-submit decision gates it.)*
Keep the Dec 14 closing paragraph (physics, garage, free-forever) as-is —
it re-verified accurate Dec 22.

**Features bullets — REPLACE the Dec 14 list with:**
- Daily-drop collecting: a new machine on the line every day
- 96 machines today, growing to 168 with monthly releases through 2027
- Streak Ladder: bank the pot or run it for double across 7 rungs *(conditional — see flag)*
- Garage, Vault, Monster Stages, ghost racing, leaderboards
- Keyboard + controller, cloud save, offline after first load
- Free forever; coins earned by playing

**Everything else from the Dec 14 packet stands** (keywords, categories
Games → Racing & flying + Simulation, age-rating questionnaire answers
other than the flagged one, system requirements ~70 MB — re-verified
against the v9848 package audit; certification notes — with the streak-
ladder caveat added above).

## Accuracy fixes in this update (audit, Dec 22)
| # | Was (Dec 14 packet / draft) | Now | Why |
|---|---|---|---|
| 1 | Screenshots from a v140-era build | Fresh direct captures of the current build, Store mode | Draft's six predate v9892–v9896 (K/tree fix, streak ladder, timeslip logo, phone-audit pass) |
| 2 | No Streak Ladder anywhere | Featured in short desc, description, features — flagged conditional | Shipped v9894; verified live in ?store=1 |
| 3 | "drag race 96 machines" (static) | "+ six new machines monthly through 2027 → 168" | 2027 slate written + Jan batch produced; 168 is the cap |
| 4 | Cert notes: "coin-risk mechanics absent in Store build" (unqualified) | Qualified: true for Challenge/Confidence Call (v147); the Streak Ladder is a NEW coin-risk mechanic present in ?store=1 | Verified by capture Dec 22 — see the blocking decision |
| 5 | Race a Friend: not advertised | Still not advertised | In-build, but its two-device retest gate hasn't passed |

## What remains for the owner
1. Decide the Streak Ladder question above (A or B) — if (A), the gate
   ships as a build change first; the pack is then final as written.
2. In Partner Center (product 9NMJHWFNDGK4): swap in the five screenshots
   (plus the owed decision frame when captured), paste the updated short
   description / description / features.
3. If (B): redo the IARC questionnaire with simulated gambling = YES.
4. Click **Submit**. (Windows install/controller playtest on his laptop
   remains the standing optional check from the Dec 14 readiness doc.)


---

**BLOCKING DECISION RESOLVED (Dec 23, 00:25 MST — owner ruling: "Gate the Streak Ladder coin risk out of the store build, then submit").**
The remaining coin risk was the in-race SHIFT COMBO pot (the runIt ladder settlement was already gated at v9902). v9903 gate, same law as v9902 (pays out — nothing rides, nothing burns): (1) comboBreak auto-banks the pot in STORE_MODE instead of burning it; (2) the BANK IT / RUN IT decision never opens in STORE_MODE (comboDec store-gated, so the decision bar, meter call and drag-msg never fire); (3) settlement prints the store line ("the combo pays out — nothing rides, nothing burns"); (4) the streak meter's "miss breaks it" copy is store-conditional ("pays at the stripe"). Web build byte-for-byte behavior unchanged. Verified: diag/test-store-v9903-ladder.js ALL PASS (incl. v147 wager/confidence gates intact); pre-existing failures in test-store-v147 (SW v156 pin) and test-store-v142 (description truth) are unchanged by this gate — they pre-date it on the staged build.
**Cert notes may now read, unqualified: "Coin-risk mechanics are absent in the Store build."** Age-rating questionnaire: simulated gambling = NO for this package. Publish of the staged v9903 build to live is the remaining machine step before the Partner Center submit.
