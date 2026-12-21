# v9894 — AAA RUN-ORDER ITEM 1: DECISIONS THROUGH THE WHOLE RACE (SHIPPED + LIVE-VERIFIED)

**What this is:** run-order item 1 from `marketing/aaa-program/PROGRAM.md` — the measured hole was the back ~40% of every run going input-free after launch. This pass fills it with the push-your-luck streak ladder (backlog I), the perfect-shift combo (backlog III), the Out Run fork (backlog V), the controls-audit SELECT-deaf rider, and the owner's same-day addition, REV/GREEN ALIGNMENT. Built on live v9893; no car DATA, physics, wheel suspects, roadster2 unlock, tree/K geometry, announcer audio, or Fourthwall touched.

**Diag:** `diag/test-v9837.js`: **742/759 — the fail set is byte-identical to the v9892/v9893 baseline** (9 `probe:` environment verdicts + 8 assertions encoding owner-ordered v9892 changes). Two cache-bust assertions (v9847 racefs, v9848 device) initially failed because this pass legitimately changed those two files; their pins advanced to `?v=9894` with the files, restoring 742. No new real fails.

**Live verify:** commits b3198529 (code) + eccde810 (report) pushed to BOTH branches (origin/v9845-characters + origin/master at eccde810); GitHub Pages build for eccde810 reported `built`. Live byte-verification via curl against www.spoolclubcars.com: **md5 MATCH 3/3 — index.html (b6eeb890…), sw.js (f0755122…), arcade-pack.js (04846389…)**; live sw.js serves CACHE `spoolclub-v9894`. Visual proof was captured from the local worktree build (the same bytes, md5-identical to live) via the probe rig, per the house pattern.

## The build

**In-run — the SHIFT COMBO.** Every PERFECT shift pays into a pot: `ceil(chain/2)` coins, where *chain* is the run's real consecutive-perfect count (plus the launch link, below). A GOOD / SHORT / REDLINE / too-early shift breaks the chain and the un-banked pot dies with it — the exact grades that already zeroed `shiftStreak` now zero the pot; no new judgment was invented. At the stripe the pot pays on any counted finish, win or lose (it pays for shift craft, not victory); banked coins are locked the moment they're banked. DNF/foul voids the run whole, per the house rule the slips already print.

**The decision.** When the pot reaches 2 with gears still to come, a real decision opens and stays open across gears until taken or the top end closes it: **▲ BANK IT** (pot → locked bank) or **▼ RUN IT** (premium armed: +1 per PERFECT until a drop or the stripe). Inputs are the deck's previously dead race inputs, per the controls audit: touch **#dec-bar** buttons (column view), cabinet **UP/DOWN** (device.js live branch → `window.__spoolDecision`), keyboard **W/S + arrows**, gamepad **D-pad 12/13** (racefs.js). SHIFT on ArrowUp is untouched — the prompt law stands.

**Between races — the STREAK LADDER.** A standard solo win offers the ladder on the slip: **BANK IT** collects the pot; **RUN IT** opens the Out Run fork (⅛ ×0.6 · ¼ ×1 · ½ ×1.5 · 1 mi ×2.2 — `DIST_OPTS` keys 8/4/2/1). Wins add `4 + 2×streak` (× fork multiplier, pot cap 60) and the next rival steps up through `pickRival()`'s existing crew-rung math — not a new rival system. Any loss, DNF, or red light burns the un-banked pot; banking is the only way out. The pot persists (`spoolclub_runit`) until banked or burned; set-piece modes (King, Legend, cups, events, P2, ghost/standard, loaner, share) never touch it — `stdSoloRace()` gates both ends. A plain REMATCH rides the pot at ×1 by default; the slip copy says so.

**REV/GREEN ALIGNMENT (owner addition, Dec 21 — its own item, as ordered).** *One-line implementation: at the launch instant the streak reads the launch code's own existing sample — `comboLaunchAligned = !!orbitalRun.launchPerfect` (needle inside the LAUNCH ZONE at the player's own launch tap; an auto-launch is never aligned) — and an aligned launch seeds the combo pot with the chain's first link (+1).* No new meter, no new UI element, no new input, no new animation system; the existing "hold your revs in the green, launch on green" copy already teaches it, so no copy changed. Out-of-zone at green = a soft launch: no link, clean race otherwise (proven below). The aligned launch prints on the slip's own SHIFTS chain as its first link (`LAUNCH PERFECT · 1→2 PERFECT · …`) and in the combo line ("launch link ✨").

**The SELECT-deaf rider.** Three layers, one law — between the green and the stripe, SELECT-class input can only reach the decision: (1) device.js `doAction` routes live up/down to the decision instead of menu selection (it already swallowed them; `__spoolDecision` self-gates, so staging behavior is unchanged); (2) the TV/keyboard focus handler skips ArrowUp/Down focus moves while `body.race-running` (closes the remap edge case); (3) the P2 guest's rival-cycling was already phase-guarded. The pad's SELECT button (8) stays unmapped, as before.

**Surfacing — found and fixed in-pass (the readability floor).** First probe round measured a real defect: in `race-fs` (the actual race view), the layout's own law hides the whole control column — `.ctrlwrap` (the meter) at CSS line 611, `#drag-btn/#nos-btn` at line 618 — so the new #dec-bar and the meter prompt were invisible exactly where races happen. The fix rides the channels that ARE visible in fs, without touching the layout: the decision prompt writes persistently to **#drag-msg** (fs-visible, bottom-left, pointer-events:none, never over the boards) and fires **one dragPop per decision opening** — dragPop being the one mid-race message surface the game's v3421 law allows (the announcer is silent mid-race by design and was left alone). The pop is deferred ~90 ms and re-checks liveness, because juice.js canvas-pops "SHIFT SNAP!" over the same shift cascade a beat later; the decision is the last word of its shift. In the column view the meter line and the touch dec-bar carry it, as designed. Feedback never covers boards, cars, or the tree in either view.

**Mechanical Truth.** Every number is computed from the run's real state: chain position (launch link + consecutive PERFECT grades), the premium flag the player armed, gears remaining (`gear < shiftsFor`), the crew rung, the fork distance. No timers, no cosmetic counters, no constant loops. The one thing deliberately NOT done: tightening `shiftZone` — it already tightens per gear (measured: width (21−g·0.9)·mul, start −1.2/gear); the combo needed the stakes, not new physics.

**Program-vs-brief notes.** The program's item-1 text is a single line ("streak ladder + perfect-shift combo"); the concrete mechanics were built from the program's own backlog additions I/III/V plus the assignment brief, and where the two could conflict the program won (Daily Card is item 7's hook and was not touched here; the ladder's between-race half is backlog I verbatim). Cleanup lanes: none of item 1's lanes (text sweep [3], dead-code [3], readability floor [3]) were due in this pass — the readability floor was honored as a constraint, not executed as a sweep.

## Evidence (this directory; probes: `marketing/.tools/probe-v9894*.js`)

All races really driven in the rig (p996 "Fried Egg" vs vector "Cockpit", seeded garage). State proofs are `window.__spoolCombo.state()` readbacks; slips are the game's own text.

| Requirement | Proof |
|---|---|
| Aligned launch starts the streak | S1: `aligned:true, pot:1` at the launch instant; streak shot at gear 2 — `streak:2, pot:4` (1 link + ⌈2/2⌉ + ⌈3/2⌉) — `streak-building-portrait.png` |
| Out-of-zone launch → no streak, clean race | S4: bogged launch, `aligned:false, pot:0`, phase racing; race won clean; slip carries NO launch link — `slip-soft-launch-portrait.png` |
| Launch link on the slip's chain | S1 slip: `SHIFT COMBO — launch link ✨ · 12 rode it home = +12 coins`, SHIFTS line opens `LAUNCH PERFECT ·` (text-verified) — `slip-aligned-chain-portrait.png` |
| Decision moment readable | State `dec:true, pot:2` with the prompt live on all channels: drag-msg readback "🎰 POT +2 RIDING — ▲ BANK IT (safe) · ▼ RUN IT (+1 a perfect)"; pop readback "🎰 POT +2 — ▲ BANK IT · ▼ RUN IT" (×3 probes); meter/dec-bar labels set — `decision-moment-portrait.png`, `decision-moment-landscape.png`, `decision-prompt-portrait.png`, `decision-pop-portrait.png` |
| Banked outcome on the slip | S2 (both viewports): BANK at pot 2 → slip "SHIFT COMBO — 2 banked + 7 rode it home = +9 coins" — `slip-banked-portrait.png`, `slip-banked-landscape.png` |
| RUN IT premium + lost streak | S3: RUN IT → `prem:true`; redline miss → `lost:2, pot:0`; a fresh chain re-earned +2 and the slip now tells both halves — `slip-lost-streak-portrait.png` |
| Ladder full circuit | Offer on a win → RUN IT seeds 4 → fork ¼ → riding race (`riding:true, pot:4`) → win: "+6 joins the pot. 10 coins riding" → BANK: panel "🏦 BANKED +10", coins 10008 → 10027 — `slip-ladder-offer.png`, `slip-ladder-grown.png`, `slip-ladder-banked.png` |
| Ladder burn | Three riding races lost across probes; slip: "🔥 STREAK LADDER BURNED — the un-banked +4 died with that run" — `slip-ladder-burned.png` |

Harness honesty: cross-process puppeteer launch timing in this VM was too slow for the needle (several auto-launches, all correctly unaligned); the aligned/fast launches were landed by an in-page rAF watcher clicking the game's own launch button at the green bulb — the reflexes a phone player has, through the game's real input. Nothing was injected into game state.

## Player-eye verdict — is the back half engaging now?

**Yes — with one honest asterisk.** Before this pass, gears 3–6 of a 6-speed run were: wait for the zone, tap, repeat, with the streak a cosmetic counter. Now every perfect shift is money on the table, the pot forces a genuine gamble at least once a run (bank the sure thing or pay for the premium with real risk), and a missed shift hurts in coins, not just pride. The between-race ladder turns "one more race" into a decision with a price on both sides — the probe's own burned pots (+4, three times) are the proof the risk is real: the riding races were lost on the light to quicker stepped rivals, and the pot died exactly as the copy promises. The aligned launch gives the launch a second layer beyond reaction: revs AND timing, one judgment.

The asterisk: the decision's loudest signal (the pop) shares the standard 0.95 s pop lifecycle and the same sky band as juice's canvas callout for the shift that opened it — a player mid-rhythm could catch only the tail of it. The persistent drag-msg line carries the prompt for the rest of the gear, and the choice stays open across gears, so a missed pop costs nothing but a beat. If the owner wants it louder, the follow-up is a dedicated decision treatment in the fs HUD — a design call, not a defect. Score as a player: **8.5/10** — the loop is real, the risk is real, the launch means more; the pop could shout louder.

## Files

- `index.html` — combo/ladder state + machinery, decision surfacing (dec-bar, meter branch, drag-msg prompt, deferred pop), slip settlement + ladder panel, foul burn, alignment read, probe hook `__spoolCombo`/`__spoolDecision`; script busts device/racefs → `?v=9894`.
- `device.js` — live UP/DOWN → decision; TV focus gate under `race-running`.
- `racefs.js` — gamepad D-pad 12/13 → decision (edge-triggered).
- `sw.js` — CACHE `spoolclub-v9894`; device/racefs shell entries → `?v=9894`.
- `diag/test-v9837.js` — version pins 9893 → 9894 (47) + the two file-bust pins for the files this pass changed.
- Probes: `marketing/.tools/probe-v9894.js`, `probe-v9894b.js`, `probe-v9894c.js`, `probe-v9894d.js`, `probe-v9894-diag*.js`.

## Ship log

- Code commit **b3198529**, report commit **eccde810**, both pushed to `origin/v9845-characters` and `origin/master` (both at eccde810).
- Pages build for eccde810: `built` (checked via the Pages builds API after ~7 min in `building`).
- Live md5 (www.spoolclubcars.com): index.html **b6eeb8906bb919a7bd15e2e7b8fa0b2e MATCH** · sw.js **f07551229bdb9c7afe5e60bb5596de38 MATCH** · arcade-pack.js **04846389636f7bfd6cd574c342782d1c MATCH** — 3/3.
- Live sw.js CACHE: `spoolclub-v9894`.
- Diag at ship: 742/759, baseline-identical fail set.
