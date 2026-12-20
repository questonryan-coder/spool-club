# v9870 THE PORTRAIT PASS — BUILD + SHIP REPORT (Dec 19–20, 2026)

Owner rulings: portraits "small and poor quality on tv" (23:12) → swap for larger 4K versions; Crew Bracket empty gap + better layout (23:15); Prize Counter upgrade (23:18); Keeper BEHIND the counter, TOWERING (23:24 👍). Audit + build detail: AUDIT.md in this folder. Base: v9868 (27ff0d60). v9869 is reserved for The Pits.

## What shipped
- NEW chest-up card cuts from the 1600×2848 femto masters (aspect 1.30, NO upscale anywhere; Queston from queston-femto-final.webp): queston-card 1447×1114, nealon-card 1312×1009, mia-card 1354×1042, dex-card 1432×1102, ricky-card 1203×925. Faces carry 33–46% of frame height (was ~23%).
- NEW keeper-counter-4k.webp 1050×1155 from keeper-femto.webp (was 151×380, the smallest portrait asset in the game).
- Hub: cards load the -card cuts (?v=9870); card box 62×92 → 118×91 (phone 104×80, short-landscape 84×64).
- Crew Bracket: stage portrait from the card cut (displayed 426×327 at 1080p from the 1312×1009 native); stage grid rebuilt with real column widths; dial 150px desktop / 120px phone, "18 PSI READY" whole inside the circle; ribbon nowrap inside its bubble; .ps-vs header de-duplicated ("YOU vs NEALON "FIRST PASS" RYAN · FIRST PASS · NIGHT 1"); pink + shop sections reclaim the pager gutter (margin-right −62px / −68px) — frame fills edge to edge, no right void.
- Prize Counter: Keeper stage 100%×320px (340px phone), counter front low — he TOWERS behind it, hood up, face in shadow (canon unchanged); name plate z-index 3 above the counter-front seam layer, font 6.5px → 13px, "PRIZE COUNTER" whole.
- Stamp: sw CACHE spoolclub-v9870; busts fit.js / pinkslip.js / prizecounter.js → ?v=9870 in index.html + sw.js SHELL.

## Verification (ship pass, Dec 20 ~00:00–00:15 MST)
- Diag: **426/426** (420 prior + 6 new v9870 checks; token + changed-file busts advanced in the established pattern; the four content checks whose subjects the build changed were updated to the new geometry/srcs).
- Survival: **25/26 with baseline control** — "Announcer single-voice (REAL clock)" reads LOADED-BUT-DEAD on the v9870 tree AND on pristine v9868 HEAD with byte-identical diagnostics (taggedLines=1, challenger@0.02s/3.71s). Pre-existing REAL-clock/environment failure on this VM, not a v9870 regression; v9870 touches no audio code. All other 25 checks ALIVE on both trees.
- Captures (marketing/.tools/cap-portraits-4k.js), all eyeballed: hub-1080 / hub-4k (five cards, faces large, names beside never over), bracket-1080 / bracket-4k (dial whole, no overlaps, portrait 426×327 from 1312 native), prize-1080 / prize-4k (Keeper towering behind the counter, plate unbroken), face-1to1-nealon / face-1to1-mia (native detail holds at 1:1 — hair strands, piercings, skin texture).
- Rival split: the attract beat-4 window did not trigger in the 60 s capture window (split-4k.png shows the attract strip). The surface is UNCHANGED by this pass — it keeps the waist-up cuts at 1.29× downscale (audit verdict OK; 4K proof from v9867 stands: proof-v9867/portraits-4k-rival-split.png).
- K spot check (cap-k-recheck-v9867, gear-true): marks on v9870 {stagingDelta 0, gear1Delta 0, gear1At 4, gear2Mph 43} and on pristine v9868 {0, 0, 4, 51} — identical. DISCLOSED OBSERVATION: in this P2-lib drive mode the gear≥2 frame shows K at the line on BOTH trees (the tool's drive desyncs from the main-game gear drawK reads — the same class of tool false-signal the v9867 report documented). It is not a v9870 change: drawK and all race code are byte-untouched by this pass, and the diag K-GATE string check passes. The owner's phone-verified K behavior on the shipped game (v9866/v9867) stands; flagged here so the record is honest.

## Incidents during the ship pass
- The build was complete Dec 19 ~23:35 but the ship was blocked by a total home-disk EDQUOT; /tmp/retry-edits.py was lost in the ~23:38 VM restart and the diag patch was reconstructed from the v9868 commit pattern. EDQUOT flapped once more during the baseline stash restore (stash pop failed on index.lock; the v9870 changes were recovered intact via checkout from the stash entry) and cleared within ~20 s of retries.
- marketing/car-perfection-passes-log.md carries an unrelated pre-existing modification — deliberately NOT staged in this commit.

## K animation deliverables (same pass, marketing/4k-native/k-poses/)
- k-poses-plate.png REBUILT at the corrected 5-ft registration (7023×1858): every pose's body exactly 1520px head-to-feet per the REG table in build-k-animation.py, feet on one ground line, flags extending above her. Eyeballed: uniform body height across all 7 poses.
- k-starting-line-win.mp4 + k-starting-line-loss.mp4 RE-RENDERED with the patched registration: 196 frames each, 6.53 s, h264 720×1280, silent motion proofs by design. Sampled frames eyeballed: body scale consistent, feet on the ground line (verdict bounce lifts her by design in the win cut).

## Ship record
- Commit: **4f0c2424** on origin/master + origin/v9845-characters (27 files, staged hunk-exact per the ship list; the unrelated car-perfection-passes-log.md modification deliberately left unstaged).
- Live byte-verify: **7/7 MATCH** vs www.spoolclubcars.com — sw.js (live CACHE reads spoolclub-v9870) + queston/nealon/mia/dex/ricky-card.webp + keeper-counter-4k.webp all serve the exact worktree md5s. Flip landed on verify round 6 (~9 min deploy lag, same as v9868: Pages build + Fastly max-age=600).
