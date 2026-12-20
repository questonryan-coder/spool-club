# v9868 — LEGAL-RISK REGISTER · Spool Club

Owner directive (Dec 19, 2026, 19:37): *"We have to make sure no company can take legal action against spool club."*
Standard applied: **zero G grounds** — no manufacturer names, marks, badges, trade-dress claims, or borrowed assets anywhere a stranger can see them. Compiled Dec 19, 2026, worktree `spool-club-v9845`. Every finding lists: surface · exact item · risk · fix applied or fix owed.

---

## 1. GAME TEXT — names, claims, story

| Item | Risk | Disposition |
|---|---|---|
| 54 display names (50 cars + 4 monsters) carried real manufacturer/model/trim names | Trademark use in commerce | **FIXED by v9863** (live): all renamed to original Spool Club names (Kingvolt V4-E, Goldchaser V4-E, Addio, Ironblock, Kaiju, Screenstar…). Grep-verified zero hits vs a 90+-term banned list. Internal ids/art paths unchanged (never displayed). |
| Factory engine codes in display text (RB26DETT, LT7, VR38…) | Trade dress / model designation | **FIXED by v9863**: all engine strings generic-factual ("5.5L twin-turbo V8"). One survivor found in art: "LT7" baked into `art/monster-zr1x-detail.jpg` spec panel — **FIXED in v9868** (painted out, line re-typeset generically). |
| Heritage Duel card text (owner screenshot, Dec 19 19:03) | Pre-rename names on a live screen | Text sweep is v9863's ship gate (verified zero banned terms before its deploy — live build is v9863). Card ART checked in §2. |
| "Earn-only coins" claims | False advertising (coins ARE purchasable on web) | **FIXED in v9868** in: `marketing/xbox-ready-packet-2026-12-14.md` (×2), `marketing/idxbox-application-packet-2026-12-14.md` (×2), `marketing/itch-listing-2026-12-14.md` (×2), `marketing/comparison-spool-vs-sf2-nfsu-sf6-2026-12-18.md` (×4), `marketing/kdp-collector-almanac-plan-2026-12-14.md`, `marketing/two-wheel-twin-monsters-specs-2026-12-14.md` (×2). Truth used everywhere: coins earned by playing; optional packs $5/500, $10/1,200 + Crew Supporter $5/mo sold on web only via Stripe; console/itch builds contain no purchases; coins buy Stage 1–4 builds + Monster Vault (300), no cash value, no cash-out. Historical audit docs that *record* the old falsehood (aaa-reaudit, passes log, store-listing header) are the correction trail and were left as history. |
| "93 machines" claim | False count | **No occurrence exists in any repo document** (grep-verified). If it lives anywhere, it is in Microsoft Partner Center (product 9NMJHWFNDGK4) — owner's surface, check at submit. Truth: **96 machines total, 91 active, 5 parked** (cars.js). |
| "Real factory specs" (itch copy) | Trade-dress implication | **FIXED**: now "True-to-life specs". "Movie machines" → "screen legends". |
| "Real cars" phrasing | Claim | Occurs only inside the Dec 18 internal audit doc describing the pre-rename state — historical record, not public copy. No public surface makes the claim. |

## 2. GAME ART — badges, emblems, lettering

Audit covered **every display image set**: `art/*.jpg` (49 heroes), `art/front/*.webp` (96), `art/side/*.webp` (96+), `art/bikes/*.jpg` (39 — original fantasy machines, clean), `art/heroes/*.webp` (5 — motion shots, clean), duel/spotlight cards, detail posters. Method: visual-grounding coordinates → harmonic/tile inpaint in the image's own texture → full-image eyeball verification of every cleaned file → zoom re-checks (one miss found and fixed this way: rs6 grille badge, below).

**Disposition counts (owner badging rules, Dec 19 19:41 + 19:44 + 19:55):**
- **Replaced with the real canonical logo asset** (`art/logo-primary-alpha.webp`, composited from the file — never redrawn): **52 placements** — 44 hero primary emblems, 6 front, 2 side. The round blue badge used in the first pass was fully replaced by the true logo asset per the 19:55 refinement.
- **Replaced with model-name script** (Spool typography, at the borrowed script's position): zr1 KINGVOLT, r35 TAKUMI, stagea CARDIGAN, legacyb4 VALLEY, amggt LONGHOOD.
- **Removed clean** (no badge sits there on a Spool build): all secondary marks — wheel center caps, tire lettering (Michelin arcs incl. the floor reflection on zr1), fender specks, the monster-crx background "AUTO CLUB RACEWAY" banner + logos, NISMO badge, AUTECH text, V12 Biturbo script, quattro/rings badges, hood specks found on verification (gto288 grille horse, mc20 nose oval, sl65 hood badge).

**Per-set results:**
- Heroes (49): every readable mark scrubbed and verified. Notable: fordgt (col-stretch — stripe continues seamlessly), sho (row-stretch — chrome slats perfect), amggt star, giulia badge+clover, legacyb4 oval, raptor FORD letters + tire arc. **cosmo**: emblem gone; the fill is a visible-but-clean repair (noted honestly — no mark remains). **rs6**: zoom re-check caught a still-legible RS6 grille badge after the first pass — scrubbed and re-verified.
- Fronts (9 scrubbed + logo): callaway rear lettering, dbs wings, m4 roundel+///M+vent badge, p959/p993 crests (+p993 center cap and **brake-caliper PORSCHE lettering**), r35 vent emblem, sf90 shield+cap, sl65 speck, turbos992 crest. p996/p997/mc20 fronts adjudicated clean after grounding+zoom.
- Sides (4): m4 vent ///M, **r34 GT fender badge** (duel card car — Expansion 1), f8/sf90 brake-caliper script — glyphs reduced to **illegible texture (<10 px, unreadable at any display size)**; the wheel art could not take a harder scrub without damage. Zero *readable* marks; recorded as sub-legible, not pixel-gone.
- Duel/spotlight (Expansion 1, by name): `skyline2027` hero+side = **zero marks, clean as shipped**; r34 GT-R hero badge scrubbed (batch), side GT badge scrubbed, front grille plain.
- Detail posters: `monster-jesko-detail.jpg` title "JESKO ABSOLUT V4-E" → **GOLDCHASER V4-E**; `monster-zr1x-detail.jpg` "CORVETTE ZR1X V4-E" ×3 → **KINGVOLT V4-E**, "LT7" removed, and a winged-laurel emblem (borrowed-style mark) replaced with the canonical logo asset.
- **Classification (19:43 bodywork directive): all 49 heroes are STOCK-CLEANED + CLUB-BADGED; zero Spool-edition bodywork regenerations in this pass.** No in-race sprite geometry or DIMS were touched (scale integrity law). The widebody/cutout/canard bodykit language is recorded as the approved direction for any future hero regeneration, in a dedicated bodywork pass with the scale bible updated to match.

## 3. AUDIO — originality

| Asset | Finding |
|---|---|
| `music.js` engine music | In-code attestation: "100% original synthesized WebAudio… no samples, no copyrighted material." Procedural synthesis verified in code. **Clean.** |
| `sfx.js` / `consequences.js` / wheels audio | Procedural WebAudio synthesis from game factors. **Clean.** |
| `audio/announcer-kong/*.mp3` (11 clips) | File tags: `comment=AI Generated`, ffmpeg encoder — original AI-produced KONG voice lines made for this game (the locked announcer set). No sampled third-party performance. **Clean.** |
| `audio/beds/crowd-loop.mp3`, `pits-loop.mp3` | crowd-loop carries the same `AI Generated` production tag; pits-loop ffmpeg-encoded in-house. **Clean.** |
| `art/kings-victory-groove.wav` | **RESIDUAL**: 15 s .wav, no provenance tags, **referenced by no code and not in the service-worker cache list** — an orphan file. Mitigation in place: it does not ship in the runtime. **Fix owed: delete it or document its provenance.** |

## 4. FONTS + THIRD-PARTY ASSETS + CODE

- **Fonts: zero font files in the repo** (no .woff/.ttf/.otf). All type is system stacks (`Arial Black`, `system-ui`, `Segoe UI`, Roboto, Helvetica, ui-monospace) rendered by the player's own OS — nothing embedded, nothing distributed. **Zero font-license risk.**
- **No third-party JS/CSS**: no CDN links anywhere; every .js in the repo is first-party. External URLs in the app are only the project's own surfaces (Stripe buy links, the Built to Boost Fourthwall shop, the project's Supabase backend, spoolclubcars.com). **Clean.**
- Logo asset `art/logo-primary-alpha.webp` is the owner's canonical key art (see §7). K's chest patch and crowd art use it. **Clean.**

## 5. MERCH — repo assets (Expansion 2 + logo directive)

Convention enforced: machines named **"Spool Club \<Model\>"** (kicker + model), Spool Club branding only, no manufacturer names/emblems in text or art. All items below are **queued/unpublished** designs (QUEUE.md: "Art + queue only — shop builds run separately"), so every fix lands before any sale.

| Surface | Finding | Disposition |
|---|---|---|
| Collector cards ×24 (front+back) | Baked pre-rename names ("CORVETTE ZR1X V4-E", "FERRARI F40"…) + badged hero photos | **REBUILT** from cars.js (renamed data) + scrubbed hero art via `merch/expansion/build-5-8.py` (37 files incl. calendar/fresheners converted back to JPG). Verified visually: KINGVOLT V4-E, ADDIO, SCREENSTAR, Gearjumper… |
| 2027 calendar ×13 | Same | **REBUILT** (same run). |
| Air freshener 02 | Hardcoded "FERRARI F40" in the builder | **FIXED in code** ("SPOOL CLUB ADDIO") + rebuilt. |
| Keychains ×3 | Club badge art only | Clean (badge-form use). |
| Garage signs ×6 | Footers: "FERRARI F40", "CORVETTE ZR1X V4-E" + "LT7", "JESKO ABSOLUT V4-E", "HONDA CR-X 'HAZARD'", "HONDA CR-X CARBON DRAG"; CRX sign's photo was a **real race photo** carrying Honda H, CRX lettering, wing plate, window stickers and door script | **ALL FIXED**: footers re-typeset (ADDIO + corrected 478 hp/426 lb-ft specs, KINGVOLT V4-E, GOLDCHASER V4-E, HAZARD, CARBON DRAG); CRX sign photo **replaced with the scrubbed in-game hero art**. Hazard/phantom-strike signs' car art = in-game monsters, clean. |
| Desk mats ×2 | "CORVETTE ZR1X V4-E" microtext; "FERRARI F40 vs MASERATI MC20" | **FIXED**: KINGVOLT V4-E; ADDIO vs COMEBACK. Per the 19:51 ruling the desk-mat mark question is resolved: **the mat carries the canonical logo** (owner may revisit). |
| Starman poster (`merch/posters/`) | "TESLA ROADSTER STARMAN" + "2008 · IN ORBIT SINCE 2018" (Tesla/SpaceX homage) | **FIXED**: "ORBITAL ROADSTER" (the machine's renamed identity) + "IN ORBIT · THE CLUB'S LONGEST TEST DRIVE". Remaining lines are generic orbit jokes. |
| Monster tees (`merch/monsters/`) | Checked zr1x/crx/jesko fronts | Clean: "MONSTER CLASS" + specs only, no names. |
| `merch/top3/` mockups | **RESIDUAL**: supra-tee.jpg + zr1x-tee.jpg print **pre-scrub hero photos**; desk-mat.jpg + calendar.jpg mockups carry the old microtext/photos | Fix owed: re-render mockups from the fixed assets (the underlying designs are fixed). Mockups only — not print files. |
| Badge sticker art (`merch/badge-sticker-actual.jpg`, `merch/badge.png`) | The blue round badge — flagged off-brand Dec 16; per the 19:50 ruling the **canonical logo is the only brand logo**; the round badge survives only as the car-bodywork badge form | **OWNER-READY ITEM**: live "Spool Club Badge Sticker" (Fourthwall) still renders the blue round badge. Exact change: replace the sticker's art with the canonical logo asset — or formally keep it as the badge-form product. Needs the live-shop step (§6). |
| QUEUE.md | Listed pre-rename sign names | **FIXED** (names now read "Spool Club \<Model\> Garage Sign"). |

## 6. MERCH — live Fourthwall / Built to Boost listings

**Not auditable from this pass** (live-shop work needs the cloud-browser route, which a generic subagent cannot operate). Named, not skipped:
- The 4 products linked in-game have compliant names: *Spool Club Founding Member Tee*, *Spool Club Founding Member Hoodie*, *Spool Club Badge Sticker*, *Phantom Strike Monster Tee* (no manufacturer names).
- **Owed check, by name, on the live shop**: every product from the Dec 19 redo (23 products) — (a) logo rendering = canonical logo asset, (b) **Badge Sticker** art swap per §5, (c) **desk mat** carries the canonical logo per the 19:51 ruling (supersedes the v5a/v5b/v4 candidates), (d) no pre-rename model names in titles/descriptions, (e) shown image = actual product/print.

## 7. THE NAME "SPOOL CLUB" — trademark search (public USPTO)

Search run Dec 19, 2026 against the USPTO index via public search (TSDR records opened and read):
- The two USPTO records surfaced for the query are **not** "Spool Club": Serial **88616231** is **PEACOCK** (Peacock TV LLC, Reg. 8470760, registered Sep 29, 2026) and Serial **75696393** is **THE SIMS** (Electronic Arts Inc., Reg. 2407266, registered Nov 21, 2000, renewed). Both matches were spurious.
- **No federal registration or application for the word mark SPOOL CLUB was found** in, or near, the games (IC 9/41), toys (IC 28), or apparel (IC 25) classes.
- Common-law namesakes found, all in **unrelated fields**: "The Spool Club" restaurant loyalty program (Fezzo's / Rochetto's, Louisiana); **Spool.Club** (spoolclub.com.au), an Australian 3D-printing filament group-buy co-op; a "Spool Club" 3D-print collection on MyMiniFactory (Moonbird Workshop); the "Spool" iOS watchlist app, which calls its subscription tier "Spool Club".
- **Residual + mitigation**: this is a public web search of the USPTO index, **not a formal clearance opinion**. Before any large merch push: (1) direct verification search at tmsearch.uspto.gov, (2) file for SPOOL CLUB in IC 9/28/25/41 under Queston Safety Systems LLC. Current exposure is low (no same-field user found), and the game's use is established and documented.

## 8. ITCH + MICROSOFT SURFACES

- **Itch**: the live page still serves the **v9849** zip. Repo listing copy **FIXED** (§1). Upload of the current build requires the **cloud browser** (house rule) — **owed, parent route**; it ships with the same gate as the game build (§9). One-line owner note is in the BUILD-REPORT.
- **Microsoft packet** (product 9NMJHWFNDGK4): docs **FIXED** (§1). Screenshots **re-shot as direct UI captures of the current build at 1920×1080** (`marketing/proof-v9868/store-1-menu`, `store-2-garage`, `store-3-clubhouse`) — real app UI per the Nov 20 policy lesson, no scenic art. A race-staging capture could not be produced headlessly (seeded garage empty; call-out did not fire) — the v9848 `S5-bracket` capture in `marketing/store-media/` is the fallback, labeled by build. **Submit remains the owner's step** — nothing was submitted.

## 9. SEQUENCING STATE

Live site serves **v9863** (verified Dec 19, 2026 ~19:56 MST: `sw.js` CACHE = `spoolclub-v9863`). v9864–v9867 have **not** landed, so per the sequencing law the **v9868 game stamp/deploy is HELD** — no version stamp, no diag/survival run, no commit/push from this pass. All v9868 art/doc changes are in the worktree, listed in the BUILD-REPORT, ready to ride the v9868 commit when the gate opens.

## 10. RESIDUALS — complete list

1. `art/kings-victory-groove.wav` — orphan audio, undocumented provenance; doesn't ship; delete or document.
2. f8/sf90 side brake-caliper micro-lettering — sub-legible texture, not pixel-gone (harder scrub wrecks the wheels).
3. cosmo hero — emblem removed; fill is a visible-but-clean repair.
4. Logo composites on car bodies are the true asset placed flat (no perspective warp) — per the owner's rule, the real asset or a flag; this is the real asset.
5. `merch/top3/` mockups still show pre-scrub photos/old microtext — re-render from fixed assets.
6. Live Fourthwall audit + badge-sticker art decision + desk-mat canonical-logo application — live-shop steps (§6), browser route.
7. Itch upload — cloud-browser step, gated with the build.
8. Trademark — formal clearance + filing recommended (§7).
9. v9868 deployment — held for v9867 (§9).
