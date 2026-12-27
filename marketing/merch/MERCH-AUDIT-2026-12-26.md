# SPOOL CLUB MERCH AUDIT — 2026-12-26

**Owner's order:** "Check all spool club merch for improvements."
**Type:** Audit only. Nothing was changed, uploaded, or edited. Every finding below is for the owner to rule on.
**Method:** Live storefront read (built-to-boost-shop.fourthwall.com, /collections/all + all 20 product pages, Dec 27 ~03:13–03:25 UTC), live product mockups downloaded and viewed, design files measured with PIL in both marketing trees (~/workspace/spool-club-v9845/marketing/ and ~/workspace/spool-club/marketing/), specs cross-checked against the game's own data (cars.js / arcade-pack.js), and the in-game shop cards read from index.html + merch/ assets.

---

## HEADLINE

- **20 products live** in the Built to Boost shop; **4 merch cards** in the game.
- **9 of the 20 live products report OutOfStock** in Fourthwall's own published metadata — including the Founding Member Tee and all five Monster tees — while the game actively promotes two of them.
- **3 of the 4 in-game merch cards show a design that is NOT the product the buyer receives** (Founding Tee, Founding Hoodie, Phantom Strike).
- Every cast-bearing product (Cast Poster Tee, Cast Poster Print, Mia Solo Tee, Cast Sticker Sheet) still carries the **pre-canonical Dec 18 cast versions**; K (Goldmane) and KONG appear on no cast product.
- Verified clean: Founding live designs (retired badge purged, logo-law clean, Jan 5 end date in copy and on the print), the Desk Mat, and the Monster-tee spec sheets — Phantom Strike, Crush King, and Nightforge back-print specs match cars.js **exactly**, no real car names anywhere on the redo backs.

## STATUS KEY

- **FIXED** — resolved before this audit, verified live.
- **IN FLIGHT** — work already ordered/underway; the live-state gap is still reported.
- **OPEN** — needs an owner ruling or a fix pass.

---

## INVENTORY — LIVE STOREFRONT (20 products)

Availability is Fourthwall's own published state (page OG metadata) as read Dec 27 ~03:14–03:21 UTC. Pages still render size selectors on OutOfStock items, so confirm in admin + a test cart before acting — but this is the state Fourthwall itself publishes.

| # | Product | Price | Availability (as read) | Design file (local) | Resolution |
|---|---------|-------|------------------------|---------------------|------------|
| 1 | Spool Club Founding Member Tee | $40 | **OutOfStock** | merch-redo-fix-2026-12-22 founding-tee-front/back | 4500×5400 |
| 2 | Spool Club Founding Member Hoodie | $60 | InStock | merch-redo-fix-2026-12-22 founding-hoodie-front/back | 4500×5400 |
| 3 | Mia Solo Tee | $40 | **OutOfStock** | merch-redo-2026-12-18 mia front/back | 4500×5400 |
| 4 | Crush King Monster Tee | $40 | **OutOfStock** | merch-redo-2026-12-18 monster-crushking front/back | 4500×5400 |
| 5 | Nightforge Concept Monster Tee | $40 | **OutOfStock** | merch-redo-2026-12-18 monster-nightforge front/back | 4500×5400 |
| 6 | Carbon Wraith Concept Monster Tee | $40 | **OutOfStock** | merch-redo-2026-12-18 monster-carbonwraith front/back | 4500×5400 |
| 7 | Stormarc Concept Monster Tee | $40 | **OutOfStock** | merch-redo-2026-12-18 monster-stormarc front/back | 4500×5400 |
| 8 | Phantom Strike Monster Tee | $40 | **OutOfStock** | merch-redo-2026-12-18 monster-phantom front/back | 4500×5400 |
| 9 | Spool Club — Cast Poster Tee | $40 | **OutOfStock** | merch-redo-2026-12-18 cast-tee-front/back | 4500×5400 |
| 10 | Spool Club Cast Poster — 12×18 Print | $25 | InStock | merch-redo-2026-12-18 cast-poster-12x18 | 3600×5400 (300 dpi ✓) |
| 11 | Spool Club Cast Sticker Sheet | $10 | InStock | legacy sheet (3 competing files, see F-13) | 3300×2550 |
| 12 | Spool Club Logo Sticker | $10 | InStock | merch-redo-fix-2026-12-22 logo-sticker-black | 2948×1630 |
| 13 | Spool Club Trucker Hat | $40 | InStock | merch-redo-fix-2026-12-22 trucker-hat-front (live) | 2400×1350 |
| 14 | Spool Desk Mat | $40 | InStock | merch-redo-fix-2026-12-22 desk-mat (v5b-based final) | 9450×4650 |
| 15 | Built to Boost — Fitted Hat | $40 | InStock | not located locally (see F-14) | — |
| 16 | Double the Boost — Die-Cut Sticker | $10 | InStock | not located locally (see F-14) | — |
| 17 | Built to Boost — Blueprint Edition Tee | $40 | InStock | not located locally (see F-14) | — |
| 18 | Double the Boost — Chest Hit Tee | $40 | InStock | not located locally (see F-14) | — |
| 19 | Double the Boost — Twin Turbo Hoodie | $60 | **OutOfStock** | not located locally (see F-14) | — |
| 20 | Double the Boost — Twin Turbo Tee | $40 | InStock | not located locally (see F-14) | — |

**Not live (inventory gaps):** the **calendar ($30)** — no live product and no design file located; the **standalone badge sticker** — a 3000×3000 design file exists, no live product. (Note: the badge art itself is the retired circular mark — see F-13; if a badge sticker is ever listed it should not be that art.)

**Pattern in the stock-outs:** the OutOfStock set is the heavyweight-blank family (the 6.5 oz combed-cotton tees + the 16.5 oz DtB hoodie). The lighter organic DtB tees, the 8.25 oz Founding Hoodie, and all hard goods report InStock. That reads as a supplier-side stock-out or deactivation of specific blanks, not a site-wide state.

## INVENTORY — IN-GAME SHOP (4 cards, index.html lines 1735–1740)

| Card | Shows | Links to | Match verdict |
|------|-------|----------|---------------|
| Founding Member Tee $40 | merch/founding-tee-actual.jpg | Live product (OutOfStock) | **MISMATCH — wrong design shown (F-02)** |
| Founding Member Hoodie $60 | merch/founding-hoodie-actual.jpg | Live product (InStock) | **MISMATCH — wrong design shown (F-03)** |
| Logo Sticker $10 | merch/badge-sticker-actual.jpg | Live Logo Sticker | MATCH ✓ (post-Dec 26 black fix; file name is stale — F-16) |
| Phantom Strike Monster Tee $40 | merch/phantom-tee-actual.jpg | Live product (OutOfStock) | **MISMATCH — wrong front shown (F-04)** |

Plus a "See the whole collection →" link to /collections/spool-club. No other merch cards exist in the game code (store.js only hides external-commerce links in Microsoft Store builds).

---

## FINDINGS — RANKED

### SEVERITY 1 — MISLEADING TO A BUYER

**F-01 · 9 of 20 live products are OutOfStock — including everything the game promotes. (OPEN)**
Evidence: Fourthwall OG availability read Dec 27 ~03:14–03:21 UTC. OutOfStock: Founding Member Tee, Mia Solo Tee, Crush King, Nightforge, Carbon Wraith, Stormarc, Phantom Strike, Cast Poster Tee, DtB Twin Turbo Hoodie. The game's shop cards promote the Founding Tee and the Phantom Strike Tee — both unbuyable per the shop's own metadata.
Fix: confirm in Fourthwall admin; restock or re-activate the heavyweight blanks (or move those products to an in-stock blank). Until a product is buyable, pull or badge its in-game card. Add a standing stock check to the merch routine — this state was invisible from the storefront pages themselves.

**F-02 · In-game Founding Tee card shows a different shirt than the buyer receives. (OPEN)**
Evidence: game asset merch/founding-tee-actual.jpg (rendered Dec 21, pre-fix) shows a small chest-hit logo front and a plain big-logo back. The live product (mockups read Dec 27) is the Dec 22 fix design: full founding composition on the front (canonical logo hero + "FOUNDING MEMBER" + "EST. 2026 · ARCADE DRAG RACING") and a back with FOUNDING RUN / ENDS JAN 5, 2027 + logo + checker band + QR + SPOOLCLUBCARS.COM. The received product is arguably better — but it is not what was shown.
Fix: re-render the card image from the live product mockups.

**F-03 · In-game Founding Hoodie card — same mismatch. (OPEN)**
Evidence: merch/founding-hoodie-actual.jpg shows the same pre-fix design; the live hoodie carries the fix design (front composition placed clear of the pocket; back identical to the tee back).
Fix: re-render from the live product, same pass as F-02.

**F-04 · In-game Phantom Strike card shows a front that is not the live design — and the car reads nearly invisible on it. (OPEN)**
Evidence: merch/phantom-tee-actual.jpg shows a sparse front (small car, "MONSTER CLASS / 1,350 HP · 280 MPH · 8.3s @ 168" only — no title, no stat chips, no logo). The live front (Dec 18 design, verified on the product page) carries the full title + car + chips + logo. On the card, the dark car on black nearly disappears at card size.
Fix: re-render from the live product; if the card is re-shot at small size, use the front's title/chips zone so the card reads.

**F-05 · Cast Sticker Sheet: the live listing is the OLD sheet, and its copy promises a retired badge. (IN FLIGHT — v4 art; live gap OPEN)**
Evidence: live mockup read Dec 27 — white background, white die-cut borders, the pre-canonical painterly cast (7 figures), the landscape logo sticker, and the **generic green monster truck** the owner ordered out (it matches no roster car). No K sticker, no KONG sticker. The v4 replacement (current cast, black, Mud King #65 centerpiece, KONG removed per owner ruling) was committed Dec 27 (4096af86) but is **not live** — the swap waits on owner approval of the v4 art. Separately, the live description still says the sheet carries "the cast, **the badge**, and the Crush King" — the circular badge was retired Dec 22 and is not on the sheet: copy↔product mismatch. The spec line "0.12″ white sticker border" also contradicts the black direction of the replacement.
Fix: on v4 approval — swap the listing art AND rewrite the description (drop "the badge", correct the border/background spec) in the same pass.

**F-06 · Cast Poster Tee description overpromises the back print. (OPEN)**
Evidence: description claims the back carries "the crew credits and the club's 96-car roster." The live back (mockup read Dec 27) carries "96 CARS. ONE CLUB." + 7 crew credits + logo + QR — no 96-car roster list exists on it.
Fix: correct the description to what the back actually carries (crew credits + the 96-cars headline), or print a real roster back in a future redo. Copy fix is the honest minimum.

**F-07 · Logo Sticker page copy now contradicts the product. (OPEN — product itself FIXED)**
The sticker product is fixed and verified (black, live, Dec 26). The product page still carries the vendor boilerplate: "The vinyl is white and a transparent background isn't possible." Next to mockups of a black sticker, that line now reads as a contradiction to a buyer.
Fix: trim or annotate that disclaimer in the description if the platform allows; lowest-cost copy edit on this list.

### SEVERITY 2 — QUALITY

**F-08 · Every cast product carries pre-canonical character versions; K and KONG are missing from all of them. (OPEN; sheet covered by v4)**
Evidence: Cast Poster Tee front, Cast Poster Print, Mia Solo Tee front, and the live sticker sheet all use the Dec 18 painterly cast pool (Mia with pink-streak hair pointing, teal-haired Dex with glasses, cap-and-point Ricky, hoodie Nealon, arms-crossed Queston, Keeper silhouette, Zeke with iguana). The governing reference is the owner's Dec 26 canonical cast reference; merch Mia also predates the owner's Dec 24 "Mia is still not right" flag in-game. No cast product includes K (Goldmane) or KONG.
Fix: after the v4 sticker sheet proves the pattern, re-render the cast products from canonical art (poster and cast tee first — they are the cast hero pieces). Until then these products sell yesterday's cast.

**F-09 · Mia Solo Tee front print contains an unexplained dark chevron artifact. (OPEN)**
Evidence: live front mockup (read Dec 27) — a large, very-low-contrast dark angular "V"/chevron shape sits at the upper right of the front print, reading as a leftover background fragment or a printing error next to the portrait and the "MIA / BOOST / REYES" type.
Fix: inspect mia front file (4500×5400, merch-redo-2026-12-18), remove the fragment, re-upload. The tee is currently OutOfStock (F-01) — fix the file before it returns.

**F-10 · Trucker Hat: live design still carries the degraded logo; two rebuilt candidates now exist locally, neither live. (IN FLIGHT)**
Evidence: live mockup (read Dec 27) shows the speckled/dithered logo and torn splash edges the owner flagged Dec 26 ("The hat needs work"). Root cause per the Dec 22 fix-pack audit: the logo was placed from the legacy 1200×640 master and Lanczos-upscaled. Rebuilds committed Dec 27: trucker-hat-front-rebuilt.png (3400×2089, canonical 2944-master pasted with zero resampling) and trucker-hat-front-bordered.png (3121×2142, adds the owner's palette-border call). Artwork only — **the live listing still uses the degraded file.**
Fix: owner picks the candidate (bordered is the later ruling), swap the live design file, verify the live mockup.

**F-11 · Cast Poster Tee front: the hero cast graphic renders as a thin strip with a large empty field above it. (OPEN)**
Evidence: design file cast-tee-front.png (4500×5400) and the live mockup agree — logo at top, then a wide empty black band, then the 7-figure crew strip low over the checker band. On the body it reads as a stamp, not a designed cast graphic; the figures are small and hard to read.
Fix: in the F-08 canonical re-render, compose the cast at hero scale (the poster's composition is the model) instead of a strip.

**F-12 · Phantom Strike front: car is low-contrast on black. (OPEN)**
Evidence: live front mockup — the car is rim-lit and reads at full size, but dark-on-black; at card/thumbnail sizes it fades (see F-04). Same defect class the owner flagged in-game for Apex Formula / Indy Apex ("almost invisible").
Fix: lift the car's rim/underglow in the print file or add a subtle backdrop glow behind the car zone; verify at thumbnail size, not full size.

**F-13 · No record exists of which design file is live on which product. (OPEN — bookkeeping)**
Evidence: the Dec 22 fix-pack audit closed with "Local files only. Nothing uploaded, nothing live changed" — yet the founding, desk-mat, and hat fix files ARE live (verified in mockups), uploaded piecemeal and undocumented. The sticker sheet exists as three different 3300×2550 files with three different hashes across the Dec 18, batch-b, and Dec 22 sets; the cast poster has a competing low-res batch-b variant (1408×1760 vs the redo's 3600×5400) in the tree. From outside, "which file is live" can only be settled per-product by reading mockups.
Fix: one live-file registry (product → file → hash → upload date) kept with the merch files; future uploads logged the day they happen. This is the root cause under F-02/F-03/F-04 — the game cards were rendered from a state nobody tracked.

### SEVERITY 3 — POLISH

**F-14 · Double the Boost / Built to Boost design files are not in either marketing tree. (OPEN — audit limitation)**
The six DtB/shop-brand products could be verified from their pages only (their descriptions' front/back claims are consistent and their backs are designed as described ✓). No local design files were found, so art quality and resolution could not be file-verified. Fix: archive the DtB source files into the merch tree with the registry from F-13. (The DtB "badge" is Built to Boost shop-brand art, not the Spool Club logo — outside logo-law scope.)

**F-15 · Monster-tee naming is inconsistent; one back print mislabels its class. (OPEN)**
Nightforge / Carbon Wraith / Stormarc titles carry "Concept"; Crush King and Phantom Strike titles don't. The Crush King back header reads "CONCEPT · MONSTER CLASS" while cars.js classes Crush King as "Monster class" (Phantom Strike and Nightforge are the true concepts — their headers are correct). Fix: align titles, and drop "CONCEPT" from the Crush King back in its next file pass.

**F-16 · Small presentation nits. (OPEN)**
(a) Desk Mat gallery is thin — 3 images vs 5 on comparable products. (b) The game's sticker card art file is still named badge-sticker-actual.jpg although it now (correctly) shows the logo sticker — cosmetic naming debt. (c) Cast Poster Print description says "wordmark up top" — the art carries the canonical logo artwork; wording nit only. (d) Founding Hoodie back mockup: the draped hood partially covers the "FOUNDING RUN" header in the mockup image — the design file itself is correct; a mockup-drape artifact, noted so it isn't mistaken for a print defect.

---

## VERIFIED CLEAN (checked, no finding)

- **Founding Member Tee + Hoodie (live designs):** the Dec 22 fix design is live on both — retired circular badge fully purged (it was on BOTH sides of the Dec 18 design), exactly one canonical logo per side, "The founding run ends Jan 5, 2027" in the copy AND printed on the back. Logo-law clean.
- **Desk Mat (live):** Dec 22 fix final — night-strip scene, truthful timing plate ("96 CARS · ONE CLUB" replaced the placeholder "ET 0.000 / MPH ∞"), canonical logo, no badge. 9450×4650.
- **Monster-tee spec truth:** Phantom Strike front chips + back spec sheet match cars.js id "phantom" exactly (1,350 HP · 885 LB-FT · 1.8 S · 280 MPH · 8.3 S @ 168 MPH · 4.0L twin-turbo hybrid V8 concept). Crush King back matches cars.js id "crushking" exactly (1,500 HP · 1,400 LB-FT · 3.6 S · 110 MPH · 12.5 S @ 105 MPH). Nightforge back matches cars.js id "nightforge" exactly (1,700 HP · 1,350 LB-FT · 1.6 S · 290 MPH · 7.8 S @ 180 MPH · plasma-reactor hybrid). No real car names on any redo back (the IP-flagged names were in the older monster batch, not the Dec 18 redo).
- **Mia Solo Tee back:** crew credits (names + nicknames) match the game's cast data exactly.
- **Cast Poster Print art:** canonical logo top-left, "INSERT COIN" at the line as the copy states; 3600×5400 = true 300 dpi at 12×18. (Cast versions are F-08.)
- **Logo Sticker:** FIXED Dec 26 — black backing, logo pixel-identical to the master, live-verified at $10. Only residual: the hair-thin white die-cut rim inherent to white vinyl (already disclosed to the owner) and the stale disclaimer copy (F-07).
- **DtB tees:** front/back coverage as described on their pages (Blueprint, Chest Hit, Twin Turbo all carry designed backs).
- **File resolutions:** every Spool Club tee front/back in the redo sets is 4500×5400 (full print standard); no low-res file was found live on any Spool Club product except the hat's degraded logo placement (F-10) and the unresolved poster variant risk (F-13).

## IN FLIGHT AT AUDIT TIME (not re-audited as open defects)

- **Logo Sticker** — FIXED Dec 26 evening, black, live-verified.
- **Trucker Hat** — rebuild ordered and produced Dec 27 (two candidates, see F-10); live swap still owed.
- **Cast Sticker Sheet v4** — art produced and committed Dec 27 (4096af86): current cast, black, Mud King Monster Truck (#65) as centerpiece, KONG removed per owner ruling. Live listing still carries the old sheet until the owner approves v4 and it is swapped (F-05).

## LIMITATIONS

Availability is Fourthwall's published OG state, not an admin read — confirm in admin before acting on F-01. Which local file is live was settled by mockup comparison where mockups exist; for products without a readable mockup difference (poster variants), the registry gap (F-13) stands. DtB art was page-verified only (F-14). Nothing in this audit changed any file, listing, or price.

— Audit read live Dec 26–27, 2026. Report: marketing/merch/MERCH-AUDIT-2026-12-26.md
