# v9902 — THE FINISH BUILD — BUILD REPORT (2026-12-22)

**Commit:** 194e49ca (pushed to origin/v9845-characters AND origin/master)
**Base:** v9901 · **CACHE:** spoolclub-v9902 · busts: wheels.js / cars.js / showroom.js → ?v=9902 (index.html + sw.js shell), join.html cars.js → ?v=9902. xbox.js stays ?v=9901 (unchanged file).
**Diag:** 771/785 PASS — fail set byte-identical to the v9901 baseline (14 known fails, listed at the end). No new fails.

---

## THE FIXES

### (a) Cruise floor — plume never fully empty at cruise (wheels.js `SpoolWheels.factors()`)
Measured on v9901 first: the Nitro Queen's rpm factor is 0 for her whole run (single-speed car — the player tach never sweeps), so her cruise exhaust rested on throttle + topEnd alone and sampled 0.33–0.49 across a full run; the renderer's per-pipe flicker can catch near-empty instants in that band. Ordinary cars dip the same way at a gear-band bottom right after a shift (Monster at 156 mph was the other flagged frame).
Fix: inside the factor model, under power at ≥60 mph and not on the brakes, exhaust never falls below `0.36 + 0.10·topEnd`. Everything above the floor is still the factor sum — the floor is a floor, not a loop. No floor parked (<60 mph), none on the brakes (coast = st.brake), Dec 17/19 effects laws intact. Diag-asserted (3 new checks).

### (b) Announcer chip is KONG (index.html `announcer()`)
Announcer text calls were chipped with the Keeper's bust (`art/crew-crowd/keeper-bust.webp?v=9852`, a v9852 law). SCALE_BIBLE: KONG is the announcer; no surface may hint KONG = the Keeper. Chip is now `art/crew-crowd/kong-torso.webp?v=9902`; the code comments were rewritten to the v9902 law. The `.ann-keeper` CSS class name is internal only and was kept. Live proof: `announcer-call.png` in this folder — a mid-race announcer call carrying the KONG torso chip.

### (c) Streak Ladder STORE GATE (index.html settle, `?store=1`)
In STORE_MODE a riding Streak Ladder win now pays `ldPayS` straight into `coins.bal` — the streak still counts on the slip, the pot is forced to 0, and a loss burns nothing (there is no pot to burn). The BANK IT / RUN IT fork branch is gated `!STORE_MODE && …`, so the wager fork panel never renders in the Store build. Normal mode is behavior-unchanged. This holds the Microsoft clean-rating position: no coin-at-risk gambling mechanic in the Store build.
**Line drawn:** the in-race Shift Combo pot was NOT gated. It is skill-accrued during a race with no buy-in and no fork where the player stakes a banked pot — a different mechanic from the ladder's explicit pot-at-risk wager. If Microsoft's reviewers ever read it otherwise, gating it is a one-line follow-up; the ladder was the named exposure and it is closed.

### (d) Roadster2 re-homed — first Drag King crown (index.html + cars.js + showroom.js)
State found: roadster2's only grant path was the Orbital Catch chain, removed by the v9892 owner ruling. No code granted it anywhere after that, while `soul.js` LEGEND requires every active machine owned (except maglevneedle) — so the secret car AND the Legend endgame were both unfinishable.
Decision: grant on the player's **first-ever Drag King crown** (the kingMode crowned-win branch), following the existing Monster King grant pattern (which grants Kingvolt zr1xv4e): `garage.push({id:"roadster2", day, monster:true})` + a slip message, once-only guarded.
Why this point: (1) it is a crown-for-a-crown trade — the Roadster's own copy now says it leaves the Drag King's pit with you; (2) it sits at the same progression altitude as the other crown grant, so the secret car stays an endgame prize, not a shop item; (3) rejected alternatives: Monster King crown (already carries the Kingvolt grant, and it is the Legend's Final gate — stacking the secret car there would double-gate the endgame), Crew Bracket (pays coins only; a coin-priced secret car contradicts its "secret machine" framing).
Also shipped: `renderGarageRoadster()` + boot call, creating the `#roadster-card` bay card (the anchors at index.html ~2573/2588 finally have a card — the card element was never created before, so even a granted Roadster had no bay home). Copy corrected everywhere the dead chain was named: cars.js roadster2 story ("earned by dethroning the Drag King — take his crown in the King series and the Roadster leaves his pit with you") and both showroom.js lock strings. roadster2 is the only `secret:true` car, so the generic lock copy is safe. Trophy "r2" (checks the garage contains roadster2) now earnable; the Legend endgame is finishable again.

### (e) Chute canopies repaint as blossoms, not warning discs (index.html `_drawChute89`, paint only)
The bug sweep's one confirmed visual defect: in Stackrig-vs-Queen (and Chromerig-vs-Queen) frames, two giant saturated orange discs with a dark hub and straight seams sat behind the Queen — they are her parachute canopies at giant-class scale (trap ~298 mph ⇒ 2 canopies × 3.0 m at her own display scale; the state was always lawful — the v9889 paint had only ever been eyeballed in portrait stills). Repaint: scalloped blossom edge (28-point polar path), clipped highlight crescent + shaded skirt, six curved panel seams, smaller/lighter hub; call-site alphas 0.96→0.88 (near) and 0.85→0.78 (far). State, true-scale diameter, trail geometry, timing and chute drag untouched.
Proof: `chute-blossom-full.png` in this folder — the exact defect matchup and moment (Stackrig vs Queen, sig state chute "full", chuteOpen=1; Stackrig ET 7.457 vs Queen ET 5.972 @ 287.8 mph): the canopies read as translucent fabric blossoms. Compare the v9898 defect frame `marketing/proof-v9898/04-stackrig-topend-queen-plume.png`. Also `chute-blossom-first.png` (blossom state) and `probe/queen-cruise-165.png` (the Queen's header plume strong at 176 mph under the new cruise floor).

### (f) Shop links checked against the live Fourthwall storefront
All five in-game Fourthwall links fetched live 2026-12-22 ~18:21 UTC: Founding Member Tee $40 ✓ · Founding Member Hoodie $60 InStock ✓ · Phantom Strike Monster Tee $40 ✓ · `/collections/spool-club` ✓ · sticker — the rename moved it: old `/products/spool-club-badge-sticker` → new `/products/spool-club-logo-sticker` ("Spool Club Logo Sticker", $10, InStock). The Prize Counter card in index.html now points at the new slug. That was the only link that had moved.

---

## BUG SWEEP VERDICTS (full report: marketing/full-build-bug-sweep-2026-12-22.md)
The crew's final sweep report was never written; its raw artifacts were harvested and every claim re-tested on v9901 before being believed.
- **dec-bar popout (decprobe):** ALREADY FIXED in v9897 (racefs.js placement rules + fs-keep list; decPaint forces display with !important). No action.
- **Daily Drop collect (desk3 "breaks play"):** NOT A DEFECT — probe artifact. Desk3 drove DOM clicks with visibility-only checks during the intro film gate (PRESS START plays the welcome film over the hub by design; a tap skips it), and its own run died on the probe's own syntax error. Real-mouse proof on v9901: elementFromPoint at the collect button's center returns the button itself; garage 0→1; no page errors.
- **Big-garage re-entry (desk4 "breaks play"):** NOT REPRODUCED. Desk4's session was rig-sick (CDP screenshot timeouts in its own log, zero game console errors). Re-test on v9901 with a seeded 92-car garage: hub reached, garage renders all 92 card images (full grid, no pager), 92 unique images counted.
- **Orange warning-sign discs:** CONFIRMED paint defect → fixed in (e) above.
- **Played checks on v9901 (all PASS):** desktop + phone (390×844) boot→hub; race screen (canvas 1280×630, phase tree1); attract `?attract=1`; join.html P2 boots as a full Lane-2 client; 92-car garage render. Only console errors were Supabase websocket tunnel failures from the sandbox network (environmental, not the game). Evidence: `probe/played-checks.json` + 7 screenshots in `probe/`.

---

## VERIFICATION
- Diag: **771/785 PASS**, fail set byte-identical to the v9901 baseline (diff-verified). The 14 known fails: v9880 TREE light readability · portrait staging pops yield to tree · space captions fitted via fitLine · v9856 CONES juice foreground · v9858 CONE FACTS (juice) · v9861 MARKER BOARDS · all 14 PWA icons byte-equal staged femto set · v9880 probe TREE-2 bulb sequence · v9881 probe OBJ-TV trap scenery · v9882 probe PARKED staging sprite · v9884 owner gate tree housing floodlights · v9884 probe SQUAT SCALES · v9884 probe TIRE SHAKE · v9887 probe SPOKE-HARMONIC RETENTION.
- Live verify (www.spoolclubcars.com, redirects followed): **all 6 changed files served byte-identical to the worktree** — GitHub Pages rolled on poll try 6 (~19:06 UTC). Served = local MD5: index.html `df0843f21c8b0436ee7b4b3bd8aa3211` · wheels.js `dc88a0c1c04fc60b867941e0a5d83789` · cars.js `855971a99a6d65506b55c320df174d71` · showroom.js `7ec6a7794ce362dbddbaf0d1164c162c` · sw.js `263b727e8534f808d6c32a1ed5d970ea` · join.html `ef9526a28e128391607c2ff15321c288`. **v9902 is live.**
- Itch zips (built from the live-verified v9902 tree; the file set replicates the v9901 zips exactly — 609 files):
  - **Full:** `marketing/spool-club-itch-v9902.zip` — 147,684,657 bytes, 609 files, no directory entries (same format as the v9901 full zip). All 609 files md5-identical to the worktree.
  - **Slim:** `marketing/spool-club-itch-v9902-slim.zip` — **51,091,710 bytes** (hard ceiling 60 MB; v9901 slim was 50,947,250). Same 609-file set as the full zip. All 74 code/audio files (js/html/mp3/png/wav/webmanifest) md5-identical to the full build. sw.js inside declares `spoolclub-v9902`. Art recompressed per the v9901 recipe: car art (bikes/crew/cut/front/rear/side) capped 1024px long edge, scenic (art root/heroes/storyboard/uploaded/attract) capped 2048px, WebP q80 → second pass q75 method 6, JPEG q80, alpha preserved. Videos: 720p-class (long edge ≤1280), MP4 H.264 CRF28, WebM VP9 CRF34, original audio copied through — ffprobe confirms an audio stream in all 7 videos (AAC ×6, Opus ×1).
  - Brand-name grep over the slim build's code: the only hits for real manufacturer/model strings are **internal identifiers** — car-id keys in the physics/wheels data tables (`nissanz`, `skyline2027`, `bentley`, `alpina`, `jesko`), art file paths (`art/nissanz.jpg`), and code comments. Every player-visible display name is a Spool Club original ("Love Letter", "Grandkid", "Goldchaser V4-E"…). Zero real names player-visible — identical posture to the v9901 zip the parent verified.
  - Known inherited gap (unchanged from v9901, flagged for the record): the itch file set does not include `story/drivers-data.js`; the game guards its absence (`window.SPOOL_DRIVERS ? … : empty index`), so the itch build boots and plays with driver dossiers empty. Replicated deliberately to keep the v9902 set identical to the verified v9901 method; adding it is a one-file decision for the owner/parent if wanted.

## OWNER STEPS (not done by the machine — hard limits)
1. **Microsoft Submit click** — product 9NMJHWFNDGK4, pack ready; the Submit click is the owner's.
2. **Race a Friend two-device retest** — needs two physical devices.
3. **itch screenshot deletions** — 6 old screenshots (positions 6–11 on project 5618934); deletion resisted automation in 4 attempts — owner taps only.
4. **ID@Xbox EIN** — identity step, owner's.
5. **itch upload** — the parent dispatches the v9902 slim zip upload once this report lands.

## HONEST PLAYER SCORE: 7.3/10
v9900 scored 7.0. This pass adds no new content and no new modes, so the score moves only on what a player actually feels: the worst visual wart in the game — two traffic signs blooming behind the Queen at the top end of every giant-class race — is gone, replaced by canopies that read as fabric; cruise plumes no longer blink out at speed; the announcer's face finally matches his voice; and the secret car plus the Legend endgame, dead since v9892, can actually be earned again. The 14 standing diag fails are unchanged (mostly probe-level visual polish items), the core loop is untouched, and nothing here makes a race more fun minute-to-minute — it makes the finished game stop looking and feeling unfinished. 7.3, honestly: a finish pass, not a leap.
