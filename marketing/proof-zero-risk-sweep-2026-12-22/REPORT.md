# ZERO-RISK ELIMINATION SWEEP — REPORT
Dec 22, 2026 · Worktree `~/workspace/spool-club-v9845` · STAGED ONLY — nothing published, nothing pushed. Live game stays v9902.

**Directives applied:** Dec 19 zero-risk ruling (every machine an original design under the Spool Club make; internal ids/art paths are NOT renamed) + Dec 22 ~18:26 "eliminate any copyright stuff" + Dec 22 ~18:36 widened standard **"Remove anything questionable at all"** — borderline items were eliminated or reframed fully in-fiction, not argued fine. CUT BEATS CONTORT throughout.

**Coordination honored:** `cars.js`, `sfx.js`, `music.js`, `voice.js` and all audio untouched (D24-b / Sound crews' lanes — D24-b has since run its own widened-standard passes D24-c/D24-d on cars.js). `showroom.js` / `phonejoin.js` untouched. `index.html` received three pure-copy string edits only (H-0 below explains; the file carries the QA crew's staged publish delta, so the edits are left uncommitted to ride with it).

## Per-surface results

| # | Surface | Found | Fixed | Eliminated | Quarantined | Hit-listed |
|---|---------|-------|-------|-----------|-------------|-----------|
| 1 | Game code/text (root + story/) | 25 driver-bible fact/allusion items, 2 fictional-name echoes, 3 index.html strings, assorted comments | 50 replacements across drivers.json + drivers-data.js; 3 index.html strings; nav.js comment | — | — | 0 (all closed) |
| 2 | trailer.html + media | Cancelled trailer still shipped + precached in sw.js | sw.js + diag references repaired | **5 files deleted** | — | 0 |
| 3 | silent-callaway orphan | `~/workspace/spool-club/reels/.silent-callaway-v3.mp4` (15,188,045 B, video-only) | — | **Deleted** | — | 0 |
| 4 | Merch + storefront copy in worktree | Tee builder printing real names; stale PDF copy; pre-rename art notes | build-front-back.py (4 entries), build-pack.py (5 strings), 2 art-notes headers, pits inventory line | Collector-cards PDF deleted (see #5) | 23 itch zips + orbfang scratch copies | Art list (§7), screenshots (§7), KDP plan |
| 5 | Gumroad Collector Cards | Draft product, $12, **published: false, 0 sales**, PDF content = pre-rename real-name text throughout | Local PDF + builder copy eliminated/fixed | Local PDF deleted | — | **Dashboard deletion (H-1)** — API cannot delete |
| 6 | Social/reel banks | 2 banked Dec 11 packages + captions with real names/hashtags; callaway generation records | Live reel scripts verified clean post-cleanup (incl. build_2026_12_22_f488.py) | Orphan (see #3) | jesko-intro + monster-intros packages, hazard caption, 3 JSONs, 3 thumbnails | Frame banks: verify before reuse |
| 7 | Art (visible text + likeness) | Badge-bearing hero derivatives, real-name sample pages, Starman poster, pre-rename store screenshots | — (list-only per brief) | — | — | Ranked list below |

## Eliminations — proof

- **Trailer surface (commit c2d339e9):** `git rm` of `trailer.html`, `trailer.mp4` (7,121,353 B), `trailer-15s.mp4` (2,063,720 B), `trailer.vtt`, `trailer-poster.jpg`. References repaired in the same commit: `sw.js` SHELL no longer precaches `./trailer.html` (grep count for `trailer.html` in sw.js = 0); `diag/test-v9837.js` STORE TRUTH / ENV BUSTS / RENAME checks no longer read the file (remaining conjuncts unchanged — all three checks PASS in the post-sweep diag run); `marketing/.tools/cap-logo-v9874.js` capture list no longer includes `trailer` (edit in worktree; the .tools tree is untracked). `attract.mp4` and `art/storyboard/*` were NOT deleted — they are live attract-mode assets; only trailer.html referenced beat3 (see §7).
- **Orphan (surface 3):** `rm ~/workspace/spool-club/reels/.silent-callaway-v3.mp4` — verified gone; no script or log references it (VIDEO-PIPELINE-REGISTRY already logged it as an unlogged orphan). Recorded in the reels quarantine note.
- **Collector-cards PDF:** `downloads/7e7a07d7c430e0ff/spool-club-season1-collector-cards.pdf` deleted (commit a28ab70a). Extracted text proved full pre-rename content: "Maserati Biturbo", "Ferrari 288 GTO", "Porsche 959", "Ferrari F40 — The last car Enzo Ferrari signed off", "Nissan Skyline GT-R R32/R33/R34", "Toyota Supra Mk4 Turbo", "Built in secret to humiliate Ferrari at Le Mans", etc. The token download path now 404s by design; `build-pack.py` is fixed (below) if a clean pack is ever rebuilt — rebuilding was NOT done (directive: removed, not rebuilt).

## Fixes applied (all local commits, staged only)

- **c2d339e9** — trailer elimination + sw.js + diag repairs (above).
- **a28ab70a** — `build-pack.py`: contents line → "The Twins, Twinheart, Gruppo, Addio"; poster titles MASERATI BITURBO→TWINHEART, FERRARI 288 GTO→GRUPPO ("DAY 2 – THE ADDIO'S FATHER"), FERRARI F40→ADDIO; cover disclaimer "Car names and model marks belong to their makers…" → "Every machine is an original Spool Club design. Specs are the club's own figures; values are club estimates." (Card data itself is read live from the cleaned cars.js. Note: the builder's `assert len(DATA)==48` predates the 92-car roster — the pack is retired; logic left untouched.)
- **b841e4aa** — **Driver bible** (`story/drivers.json` + `story/drivers-data.js`, kept in sync, both parse-verified): fictional driver **Enzo Caruso → Carlo Caruso** (founder-name evocation; his "supercar-derived heart" → "race-bred heart"); **Col. Ruth Calloway (ret.) → Col. Ruth Mercer** (surname one letter off a real brand). 23 fact/allusion reframes to club lore, incl.: Sledgehammer record → "251.4 mph on the club's long course" (synced to D24-d's club mark), ZR1 "1,064 hp of factory American flagship" → club framing, 959 "computer with a crest" → "computer on wheels", Biturbo "first twin-turbo car ever sold" → "the club's first twin-turbo", Gruppo "Group B season" → "the season", XJ220 "V6 scandal" anecdote → club framing, 300ZX "in 1990" cut, 3000GT "gadget 1991" → "of its era", 993 "last air-cooled Turbo" → "last of the club's air-cooled Turbos", P1 "hybrid holy trinity" → "three hybrid kings of that era", Jesko "flew to Sweden" → "flew north", Ford GT "grudge from 1966" → "the club's first era", Alpina "In 1989… crossed Germany" → club framing, Cosmo "gentlemen's 276" → "gentlemanly 276", CT6-V "the factory built… last hand-built American V8" → club-built framing, Ack Attack "394 mph" cut, Sonic Needle "763 mph" → "its top end", R33 "first production car… big German ring" → "first club car… long ring course", R34 "before the movies" → "before the fame". `nav.js` header comment "Tesla roles" → "orbital-egg roles".
- **6caf5cd3** — `merch/monsters/build-front-back.py` printed real names on tee backs: CORVETTE/ZR1X V4-E → KINGVOLT/V4-E, JESKO/ABSOLUT V4-E → GOLDCHASER/V4-E, HONDA CR-X → HAZARD and CARBON/DRAG, engine codes LT7 and K-SERIES removed ("TURBO INLINE-FOUR"). Existing back PNGs on disk verified clean by eye (hazard-back.png reads HAZARD / TURBO INLINE-4 — the PNGs were already clean; the script was the stale artifact). `merch/expansion/art-notes-1-4.md` + `art-notes-5-8.md` gained a NAME LAW superseded header (do not build/list from them).
- **c248a54a** — quarantine (below).
- **Uncommitted by design (worktree edits, documented here):** `index.html` — sl65 taunt "Silk-Glove Sledgehammer" → "Silk-Glove Hammer" (line ~2103); callaway taunt "The 255-mph one-off" → "The 251.4-mph one-off" (line ~2071, synced to the club mark); comment "distant red mannequin Tesla" → "…roadster" (line ~6408). Left uncommitted because index.html carries the QA crew's staged publish delta — the edits ride with it. `marketing/the-pits/ART-INVENTORY.md` — "Callaway Sledgehammer 1400×385, XJ220-class, R33-class, R34-class" → "Ohio Maul…, Absolution-class, Ringrunner-class, Screenstar-class" (file is untracked crew state; edit in worktree). `marketing/.tools/cap-logo-v9874.js` (above).

## Quarantine (banked material — held, not deleted, per Asset Law)

- `~/workspace/spool-club/reels/held-real-names-2026-12-22/` gained: `jesko-intro-2026-12-11/` (captions + burned-in "JESKO ABSOLUT V4-E" overlays, #Jesko #Koenigsegg), `monster-intros-2026-12-11/` ("Honda CR-X Carbon Drag" / "Honda CR-X 'HAZARD'" captions ×7, "Red Corvette ZR1" + #Corvette #ZR1 ×2, INDEX.md), `hazard-intro-2026-12-11/caption.txt`, 3 `media-generation-callaway-*.json`, 3 callaway thumbnails. Registry note: `QUARANTINE-NOTE-SWEEP-2026-12-22.md` in that folder. The live daily reel scripts at reels root were re-verified clean after the morning cleanup (the f488 builder carries no brand text; on-screen text now comes from cars.js club names).
- `marketing/held-real-names-2026-12-22/` (new, with README): 23 itch zips v205–v9901 (pre-rename builds; v9902 pair stays at marketing root) + `orbfang-rebuild-scratch-patched/` (stale pre-rename cars.js/physics.js/wheels.js copies — a second copy of the roster is a second product).

## Gumroad outcome (surface 5)

Product identified via the Gumroad MCP connector: **"Spool Club Season 1 Collector Cards — 48 Printable Twin-Turbo Cards + 4 Posters (PDF)"**, id `ZDGOc5SQskzE9qm49xcJRg==`, permalink `wqwhw`, $12.00, **`published: false`**, **0 sales** (list_sales returned empty). It was never published by this sweep and never will be. **Deletion is not possible through any available tool**: the MCP toolset has no delete (create/publish/unpublish only), and the custom Gumroad connector doc states "The API cannot delete products. Deletion is manual in the Gumroad dashboard." → Hit-list H-1 with exact steps. Because it is an unpublished draft with zero sales, dashboard deletion will not be blocked by sales history.

## Hit list (exact location + proposed fix)

- **H-1 · Gumroad draft product** — `qstnryan.gumroad.com` product id `ZDGOc5SQskzE9qm49xcJRg==` (permalink `wqwhw`). Fix (owner/browser step): sign in at gumroad.com → Products → open the Collector Cards draft → delete product (dashboard-only; the hosted PDF is the pre-rename file eliminated locally in this sweep). Until deleted it remains an unpublished draft — not public, not purchasable.
- **H-2 · Store screenshots (all 6)** — `screenshots/01-daily-drop.png` … `06-leaderboard.png` (Dec 18 captures of the pre-rename build). 01 verified by eye: card title "Nissan Skyline GT-R R34", paddock fact "The McLaren P1's twin-turbo V8…", GT-R grille badge. Fix: recapture all six from the current build before any store use; do not upload the Dec 18 set anywhere. (Any live store page still showing these needs the same swap — browser/store pass, not this sweep.)
- **H-3 · KDP collector almanac plan** — `marketing/kdp-collector-almanac-plan-2026-12-14.md` line 66 asserts "Real car names in text/specs: nominative fair use" as the basis for a future book. That theory is superseded by the Dec 19 zero-risk ruling. Fix: mark the plan superseded / do not build from it (the January Spool storybook is already ruled clean-names-only).
- **H-4 · Reel frame banks** — `~/workspace/spool-club/reels/frames/`, `frames-v2/`, `frames-v3/`, `frames-top3/`, `frames-top3-v2/`, `product-shots/` (Dec 11 banks): frames from pre-rename builds may carry real-name overlays or the F40-vs-MC20 mat art. Fix: name-law check before any reuse; they are banked, not shipped.
- **H-5 · Internal records (no action proposed)** — pre-rename working documents under `marketing/` (scorecards, `car-perfection-audit-2026-12-18.md`, `comparison-spool-vs-sf2-nfsu-sf6-2026-12-18.md`, `rights-risk-reduction-2026-12-16.md`, jesko-research, physics-scale, baseline) name real cars/games as historical record and audit evidence. They are not shipped copy; rewriting them would falsify the record. They stay, classified INTERNAL-ONLY. The one operational fact they carry — the monster-crx badge — is in §7.

## §7 Art — visible-text offenders + QUESTIONABLE-LIKENESS ranked list

List-only per the brief: nothing regenerated, nothing deleted in this section. "Eyeballed" = read visually in this pass; "basis-assessed" = ranked from the basis car's signature strength (the art crew's January visual-QA sweep should eyeball every hero at full resolution — derivatives proved badges survive at larger sizes even where the card-size hero looks clean).

**Visible-text / badge offenders (verified):**
1. `art/monster-crx.jpg` — crxdrag card art: photograph of a real CR-X drag car; small red script badge on the C-pillar (eyeballed); two Dec 18 audits (`marketing/car-perfection-audit-2026-12-18.md`, `special-features-plan-2026-12-18.md`) record a legible Honda badge + CRX lettering. The one clear badge exposure in shipped game art.
2. `merch/expansion/garage-signs/garage-sign-ferrari-f40.jpg` — title text is clean ("ADDIO") but the car carries a legible Ferrari fender shield + nose badge (eyeballed).
3. `merch/expansion/calendar-2027/calendar-2027-01-january-f40.jpg` — same badge-bearing hero render (eyeballed). The other 11 months reuse hero art of the same pipeline (mc20, supra, r34, rx7, p959, gto288, jesko, venomf5, sf90, fordgt, xj220) — badge-check each before any sale.
4. `merch/expansion/desk-mats/desk-mat-f40-vs-mc20.jpg` — caption is clean ("ADDIO vs COMEBACK") but Ferrari shield + Maserati trident on the grille are legible (eyeballed).
5. `merch/collector-cards-sample-page.jpg` + `collector-cards-sample-poster.jpg` — rendered pages of the eliminated PDF: "Maserati Biturbo / Ferrari 288 GTO / Porsche 959 / Ferrari F40 / Callaway SledgeHammer Corvette / Jaguar XJ220 / Nissan Skyline GT-R R32/R33/R34", "'Godzilla' — named by an Australian magazine…", "The last car Enzo Ferrari signed off" (eyeballed). Delete with the product removal (H-1 companion).
6. `merch/posters/starman-poster.jpg` — sellable poster of the Starman gag: red first-gen roadster in orbit with a suited mannequin, "ORBITAL ROADSTER · ZERO TURBOS. STILL IN ORBIT." (eyeballed). No wordmark, but the concept is SpaceX's Starman and the car is the Tesla Roadster's likeness. Do not list for sale.
7. `art/storyboard/beat3-orbital-drift.webp` — the same gag plate; referenced only by the now-deleted trailer.html, so it is unreferenced banked art. Quarantine or delete with the poster decision.
8. `art-gen/starman/` + `art-gen/tesla-flyby/` — gag source art (internal, unshipped). Recommend quarantine alongside #6/#7.
9. `screenshots/*.png` ×6 — see H-2.

**QUESTIONABLE-LIKENESS — car art trade dress, worst first:**

| Rank | Car (id) | Echoes | Evidence | Verdict |
|---|---|---|---|---|
| 1 | Addio (`f40`) | Ferrari F40 — integrated high wing, NACA ducts, pop-up pods, straked intakes; merch derivatives carry the prancing-horse shield | Eyeballed (hero + sign + calendar + mat) | **QUESTIONABLE** |
| 2 | Carbon Drag (`crxdrag`) | Honda CR-X — actual photographed car + badge/script (see offender #1) | Eyeballed + 2 audits | **QUESTIONABLE** |
| 3 | Comeback (`mc20`) | Maserati MC20 — trident on grille legible, MC20 nose/hip signature | Eyeballed (desk mat) | **QUESTIONABLE** |
| 4 | Screenstar (`r34`) | Nissan Skyline GT-R R34 — body signature + GT-R grille badge in card art | Eyeballed (screenshot 01) | **QUESTIONABLE** |
| 5 | Orbital Roadster (`roadster2`) | Tesla Roadster (gen 1) + Starman concept (poster/beat3) | Eyeballed (poster) | **QUESTIONABLE** — in-game egg is owner-ruled; the sellable poster is the exposure |
| 6 | Allrad (`p959`) | Porsche 959 — flush aero body, distinctive rear treatment | Basis-assessed | **QUESTIONABLE** |
| 7 | p993 / p996 / p997 / turbos992 line | Porsche 911 silhouette — the most aggressively defended trade dress in the industry | Basis-assessed | **QUESTIONABLE** |
| 8 | Absolution (`xj220`) | Jaguar XJ220 — long low silhouette, covered rear wheels era shape | Basis-assessed | **QUESTIONABLE** |
| 9 | Ohio Maul (`callaway`) | Callaway Sledgehammer — C4-based aero nose, distinctive one-off | Basis-assessed | **QUESTIONABLE** |
| 10 | Gruppo (`gto288`) | Ferrari 288 GTO — flared arches, slatted rear deck | Basis-assessed | **QUESTIONABLE** |
| 11 | Gearjumper (`jesko`) | Koenigsegg Jesko — dihedral doors + aero signature | Basis-assessed | **QUESTIONABLE** |
| 12 | Kingvolt V4-E (`zr1xv4e`) | Corvette ZR1X (C8) — aero package signature | Basis-assessed | **QUESTIONABLE** |
| 13 | Ironblock (`supra`) | Toyota Supra Mk4 — curved body + tall rear wing | Basis-assessed | **QUESTIONABLE** |
| 14 | Kaiju (`r32`) / Ringrunner (`r33`) | GT-R R32/R33 box-flared signatures | Basis-assessed | **QUESTIONABLE** |
| 15 | Clover (`giulia`) | Alfa Romeo Giulia Quadrifoglio — grille/stance signature | Basis-assessed | **QUESTIONABLE** |
| 16 | Twister (`venomf5`) | Hennessey Venom F5 — teardrop canopy | Basis-assessed | **QUESTIONABLE** |
| 17 | Grudge (`fordgt`) | Ford GT — flying buttresses | Basis-assessed | **QUESTIONABLE** |
| 18 | Tri-Motor (`sf90`) / Torquefill (`p1`) / Polite Violence (`m720`) | SF90 / P1 / 720S headlight-and-aero signatures | Basis-assessed | **QUESTIONABLE** |
| 19 | Twinheart (`biturbo`), Mainframe (`z32`), rotary pair (`rx7`, `cosmo`), Centurion (`saleens7tt`), Cockpit (`vector`), Takumi (`r35`), Grandkid (`skyline2027`) | Distinctive basis shapes, weaker signature elements | Basis-assessed | **QUESTIONABLE** (lower) |
| — | Everything else: all Monsters/concepts (Phantom Strike, Stormarc, Carbon Wraith, Nightforge, Orbfang line, needles, Maglev, rigs, karts, bikes, wedges), generic GT/sedan/truck shapes (amggt, sl65, dbs, m4, rs6, s8, m5g90, bentley, wagoneer, raptor, sho, stagea, legacyb4, soarer, alpina, ct6v) | Generic shape language or original designs | Registry + spot checks | **CLEAR** |

Note for the art crew: the Dec 19 ruling already re-bodied the roster as original designs on paper; this list says where the ART still reads as its basis car. Any repaint pass should start at rank 1 and work down; badges (offenders #1–#4) outrank silhouette.

## Verification

**Brand grep (post-sweep), shipped game files** (root `*.js`/`*.html`/`*.webmanifest` + `story/`, extended list: all D24 marques/models + Callaway, Sledgehammer, Testarossa, Countach, Le Mans, Nürburgring, NHRA, Formula 1, IndyCar, NASCAR, Hellcat, Nismo, Quattro, Wankel, Godzilla, Widowmaker, Büchi, LT7/K-series in merch builders):
- **Player-visible violations remaining: 0.** Every remaining hit classifies INTERNAL-ONLY: data-map keys/values that are internal ids (`f40`, `callaway`, `jesko`, `bentley`… in physics.js/wheels.js/index.html data), the `tesla()` function name + export in arcade.js, engineering-source comments (NHRA dimensions in physics.js comments), the `/rotary|wankel/` engine classifier regex (index.html:2424 — generic engineering term, code only), colloquial id shorthand in comments (screens.js "Jesko switch break", sfx.js art-path comment — sfx.js is the Sound crew's file regardless).
- drivers.json / drivers-data.js: brand grep clean; "Enzo" count 0; both files parse (JSON.parse + node --check).
- Reels bank post-quarantine: remaining root captions/scripts clean; offenders all inside `held-real-names-2026-12-22/`.

**Diag:** `node diag/test-v9837.js` → **761/785 PASS, 24 fails**. The D24 crew measured this same tree (same in-flight QA/Sound staged work) at 761/785 with the same 24 fails before this sweep: the 14 v9902 baseline fails (TREE readability, portrait staging, space captions, CONES, CONE FACTS, MARKER BOARDS, PWA icons, TREE-2 / OBJ-TV / PARKED / SQUAT / TIRE SHAKE / SPOKE-HARMONIC probes, tree-housing gate) + 10 in-flight fails in QA/Sound surfaces (showroom turntable/controls/heading, naming-law wiring, v9871–v9877 cache-bust chain, v9900 intro bytes). **Delta from this sweep: zero new failures** — and the three diag checks this sweep repaired (STORE TRUTH, ENV BUSTS, RENAME surfaces) all PASS. Without the diag repair the suite crashes on the missing trailer.html; the repair is committed with the elimination (c2d339e9).

**Commits (staged, not pushed):** c2d339e9 trailer elimination · a28ab70a collector-cards pack · b841e4aa driver bible · 6caf5cd3 merch builders · c248a54a quarantine. Uncommitted worktree edits (documented above): index.html ×3 strings, marketing/.tools/cap-logo-v9874.js, marketing/the-pits/ART-INVENTORY.md.
