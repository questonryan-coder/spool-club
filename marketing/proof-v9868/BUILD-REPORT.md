# v9868 — THE HYGIENE PASS · BUILD REPORT

Dec 19, 2026 · Worktree `~/workspace/spool-club-v9845` (branch `v9845-characters`) · Owner standard: ZERO RISK.
Full legal detail: **`LEGAL-RISK-REGISTER.md`** (same folder) — the top deliverable of this pass.

## DEPLOYMENT: SHIPPED Dec 19, 2026 ~23:15 MST — see the SHIPPED section at the end of this report (the held text below is the pre-ship record, kept as written)

Live site verified Dec 19, 2026 ~19:56 MST: `sw.js` serves **`spoolclub-v9863`**. v9864–v9867 have not landed, so v9868 was **not** stamped, not diag/survival-run, not committed, not pushed. Every change below is complete in the worktree and rides the v9868 commit the moment the live site serves v9867. Diag/survival: **not run — no stamp exists to run them against.**

## 1. HERO-ART BADGE SCRUB — DONE

- **49 hero JPGs** scrubbed + verified (alpina, amggt, bentley, biturbo, callaway, cosmo, ct6v, dbs, f40, f488, f8, fordgt, giulia, gto288, gto3000, jesko, legacyb4, m4, m5g90, m720, mc20, monster-crx, monster-hazard, monster-phantom, nissanz, p959, p993, p996, p997, r32, r33, r34, r35, raptor, rs6, rx7, s8, sf90, sho, sl65, soarer, stagea, supra, turbos992, venomf5, wagoneer, xj220, z32, zr1) — every readable manufacturer emblem/lettering removed in the image's own texture and eyeball-verified file by file; extra marks found *during* verification were also scrubbed (gto288 grille horse, mc20 nose oval, sl65 hood badge, r35 NISMO, zr1 floor-reflection tire arc, monster-crx racetrack banner + logos, rs6 grille badge caught on zoom re-check).
- **9 front webps** scrubbed (callaway, dbs, m4, p959, p993 incl. caliper lettering, r35, sf90, sl65, turbos992); **4 side webps** (m4, r34 GT badge, f8 + sf90 caliper micro-script → illegible).
- **Duel art (owner-named)**: skyline2027 clean as shipped; r34 scrubbed on all three views.
- **Badging per the owner's rules**: the **real canonical logo asset** (`art/logo-primary-alpha.webp`, composited from the file, never redrawn) placed at **52** borrowed-emblem positions; **model-name script** at 5 borrowed-script positions (KINGVOLT, TAKUMI, CARDIGAN, VALLEY, LONGHOOD); everything else removed clean. Register §2 has the full disposition.
- **Detail posters**: jesko-detail → GOLDCHASER V4-E; zr1x-detail → KINGVOLT V4-E, "LT7" engine code removed, winged-laurel emblem replaced with the logo asset.
- Clean-as-shipped sets: bikes (39), heroes webps (5), hero.jpg, roadster2.jpg, saleens7tt.jpg, vector.jpg, og art.
- Honest notes: cosmo's fill is a visible-but-clean repair; f8/sf90 side caliper glyphs are sub-legible texture, not pixel-gone. Proof: `scrub-fordgt-before-after.jpg`, `scrub-amggt-before-after.jpg`, `scrub-zr1-before-after.jpg` in this folder.
- **All heroes classified stock-cleaned + club-badged; no bodywork regeneration and no sprite/DIMS changes in this pass** (19:43 directive recorded for the dedicated bodywork pass).

## 2. POSTER RESTAGE — DONE (10 plates, corrected heights: Queston 1.88, Nealon 1.83, K-lineup per SCALE_BIBLE)

Rebuilt from current data/art: `marketing/store-media/scale-poster-all-landscape.png`, `scale-poster-all-portrait.png`, `scale-poster-actual-tracks-landscape.png`, `scale-poster-actual-tracks-portrait.png`, `scale-poster-tracks-landscape.png`, `scale-poster-tracks-portrait.png`, `marketing/proof-v9851/03-scale-comparison.png`, `04-scale-comparison-fullbody.png`, `05-cast-lineup-fullbody.png`, `marketing/proof-v9857/cone-next-to-queston-scale.png` (rebuilt by new script `diag/make-cone-queston-scale-v9868.py` — "QUESTON — 1.88 m", cone 0.71 m at one constant 1053 px/m; crown check on the comparison plates: Queston 75.3 units ÷ 40.06 = 1.88 ✓, Nealon 1.83 ✓).

## 3. ITCH — PREPARED, UPLOAD OWED (browser step)

- Repo listing copy (`marketing/itch-listing-2026-12-14.md`) refreshed: false earn-only claims ×2 corrected, "Real factory specs" → "True-to-life specs", "movie machines" → "screen legends"; names/count already current (96 machines, renamed roster).
- The live page still serves the **v9849** zip. **Owner note (one line): itch upload needs one cloud-browser pass once v9867 ships — zip + this copy go up together; nothing for the owner to do.**
- A generic subagent cannot operate the cloud browser; the upload is flagged for the parent route, gated with the build like everything else in §9 of the register.

## 4. MICROSOFT PACKET — FIXED + SCREENSHOTS RE-SHOT

- False claims corrected in `xbox-ready-packet-2026-12-14.md` (description rewrite: 96 original machines, no earn-only; IARC line) and `idxbox-application-packet-2026-12-14.md` (×2). The store listing doc was already re-truthed Dec 18 (v9848). **"93 machines" exists in no repo doc** — if present, it's in Partner Center; owner's submit-time check.
- Screenshots: **direct UI captures of the current build at 1920×1080** (headless capture of the real app, policy-compliant): `store-1-menu-1920x1080.png`, `store-2-garage-1920x1080.png`, `store-3-clubhouse-1920x1080.png` in this folder. Race-staging capture not obtainable headlessly (empty seeded garage; call-out didn't fire) — v9848's `S5-bracket` in store-media is the labeled fallback.
- **Nothing submitted. Submit remains the owner's step.**

## 5. MERCH (Expansion 2 + logo directive) — REPO FIXED, LIVE SHOP NAMED

- **Rebuilt from renamed data + scrubbed art**: collector cards ×24, 2027 calendar ×13, air fresheners ×3, keychains ×3 (builder `merch/expansion/build-5-8.py` repointed at this worktree; the one hardcoded name, "FERRARI F40", fixed in code to "SPOOL CLUB ADDIO").
- **Garage signs ×6**: footers re-typeset to Spool Club model names (+ F40 specs corrected to cars.js 478 hp / 426 lb-ft); the CRX sign's real-world race photo (Honda H, CRX script, stickers, door lettering) replaced with the scrubbed in-game hero.
- **Desk mats ×2** microtext fixed (KINGVOLT V4-E; ADDIO vs COMEBACK). **Starman poster** → ORBITAL ROADSTER. **QUEUE.md** names updated.
- **Live Fourthwall**: not auditable from a generic subagent — the register (§6) names the exact owed checks for the Dec 19 redo's 23 products, incl. the **Badge Sticker** art decision and the **desk-mat canonical-logo** application (19:51 ruling resolves the v5a/v5b/v4 question: the mat carries the canonical logo).

## 6. LEGAL-RISK REGISTER — DELIVERED

`LEGAL-RISK-REGISTER.md`: game text/art/audio, fonts (none embedded — zero risk), third-party assets (none — all first-party code), merch repo + live, itch/Microsoft/posters, and a **USPTO trademark search for "Spool Club"** — the two surfaced federal records are PEACOCK (88616231) and THE SIMS (75696393), both spurious; **no SPOOL CLUB federal mark found** in games/toys/apparel; unrelated-field namesakes listed verbatim with the mitigation (direct tmsearch verification + filing). 9 named residuals, each with its mitigation.

## SCORE: 8/10

Everything executable inside this pass is done and verified by eye. The missing 2 points are all gated, not skipped: the v9868 stamp/deploy + diag/survival (held for v9867 by the sequencing law), the itch upload and the live-Fourthwall audit (cloud-browser steps a generic subagent cannot run — both named with exact instructions in the register), and the badge-sticker/desk-mat live applications of the canonical logo.

## SHIPPED — v9868 (Dec 19, 2026, ~23:15 MST)

- **Commit `27ff0d60`** on `v9845-characters`, pushed to **origin/master + origin/v9845-characters** (both refs 9bdad96b → 27ff0d60). 142 files: the 132 tracked hygiene changes (minus `marketing/car-perfection-passes-log.md`, a v9864-era log entry left unstaged as out-of-scope), the stamp (sw.js + diag), this proof folder, and `diag/make-cone-queston-scale-v9868.py`. Staged-set scan verified **zero out-of-scope files** (no .tools, 4k-native, race-a-friend, the-pits, world-scale, proof-v9866/v9867, story/, or kong-torso content).
- **Stamp**: sw CACHE `spoolclub-v9868`; diag token advanced with it (22 byte positions across 18 lines). No JS files changed in this pass, so no `?v=` bumps.
- **Diag: 420/420** (run from the worktree root; the closing check asserts the v9868 cache token).
- **Survival: 26/26 ALL ALIVE**, outright — no baseline control needed.
- **Live byte-verify: 5/5 MATCH** against www.spoolclubcars.com — sw.js (live CACHE reads `spoolclub-v9868`), art/giulia.jpg, art/gto3000.jpg, art/r35.jpg, art/front/r35.webp all serve the exact worktree md5s. Deploy lag note: the first ~9 minutes after push served the v9867 bytes (Pages build + Fastly max-age=600); the flip was observed at ~23:15 MST and the full sample then matched.
- **Ship-night quota note**: the host EDQUOT flap blocked even single-byte writes for ~10 minutes mid-ship; the stamp was applied as in-place byte patches (7→8) once headroom returned. To free that headroom, `~/workspace/visual_grounding/` (~90 MB of regenerable per-call tool scratch from the night's measurement calls, results already delivered) was deleted — disclosed here, nothing else was removed.
- Still owed (unchanged from the build report, all parent/browser routes): the itch upload (zip + refreshed copy, one cloud-browser pass), the live Fourthwall audit/fixes, and the owner's Microsoft Partner Center submit.
