# Spool Club KDP Collector Almanac — Plan (Dec 14, 2026)

**Status:** Plan only. Nothing published, no spend. Queston: “Lets plan that soon.”
**Verdict:** Build it. It is the physical completion object for the completist collector (the payer), print-on-demand $0 inventory, and a quiet associated-product door. It must not cannibalize Collector Cards ($12) — book = the shelf object/story/specs; cards = print-and-cut set.

## Recommended edition (decision-ready)

- **Title (working):** *Spool Club: The Twin-Turbo Collector Almanac — Season 1*
  Subtitle: *93 Machines, Their Stories, Specs, and the Race to Collect Them All*
  - Roster count must be frozen/reconciled before cover copy: `cars.js` currently contains 98 `name:` entries (48 real + Monsters + 37 class machines overlap in counting). Do not print “93” until the exact included roster is locked and counted from the final table of contents.
- **Trim:** **8.5 × 11 in paperback, standard color** — collector/coffee-table feel, art-led. Large-trim pricing, still healthy royalty.
- **Pages:** **112 pages** target (see structure). Standard color minimum is 72, so this clears it.
- **Price:** **$24.99** launch. $19.99 leaves money on the table for a color collector book; $29.99 is viable later as hardcover/premium, risky for first paperback with no reviews.
- **Kindle:** fixed-layout companion **$9.99**, file compressed to ≤15 MB.
- **ISBN:** free KDP ISBN for paperback (imprint “Independently published,” KDP-only). Kindle needs no ISBN. Buy-own ISBN only if Queston wants “Queston Safety Systems” imprint / non-KDP print later — that is a spend decision, not needed to launch.
- **Author:** Queston Ryan (consistent with Aura Stories Book 1). Publisher/imprint line only if own ISBN.

## Economics (Amazon.com, Dec 2026 published rates — verify in KDP calculator at upload)

Formula: royalty = 60% × list (≥$9.99) − printing cost. Expanded Distribution = 40% × list − printing cost.
Rates used: standard color large trim $1.00 + $0.0402/page; premium color large $1.00 + $0.08/page; black large $1.00 + $0.017/page (>110 pp); standard color regular trim $1.00 + $0.0255/page.

### 112-page scenarios, royalty per Amazon sale

| Format | Print cost | $19.99 | $24.99 | $29.99 |
|---|---:|---:|---:|---:|
| **8.5×11 standard color (recommended)** | $5.50 | $6.49 | **$9.49** | $12.49 |
| 8.5×11 premium color | $9.96 | $2.03 | $5.03 | $8.03 |
| 8.5×11 black & white | $2.90 | $9.09 | $12.09 | $15.09 |
| 6×9 standard color | $3.86 | $8.14 | $11.14 | $14.14 |

- Expanded Distribution at $24.99 recommended format: **$4.49/copy** — enable it; bookstores/libraries are bonus, Amazon is the channel.
- 128 pages standard color 8.5×11: print $6.15, royalty $8.85 at $24.99. Page discipline matters: every 16 pages ≈ $0.64/copy.
- **Why not B&W:** highest royalty, kills the product. This is an art book; grayscale twin-turbo posters do not pass the stranger test.
- **Why not premium color:** nearly halves royalty at $24.99 and wipes out Expanded Distribution ($0.04). Standard color on white paper is the sweet spot; order a proof copy and judge color before publish — if standard looks washed, raise price to $29.99 rather than silently eating premium cost.
- **Why not 6×9:** +$1.65/copy vs 8.5×11, but art shrinks, specs crowd, and it reads “novel,” not almanac. Collector object wins.
- Author/proof copies: print cost + shipping; budget one proof (~$5.50 + shipping) — owner spend approval at order time.

### Kindle edition
70% royalty band $2.99–$12.99, delivery $0.15/MB, must be ≥20% below print price ($9.99 vs $24.99 ✓).
At $9.99 and 15 MB: 0.70 × ($9.99 − $2.25) = **$5.42/sale**. Compress images aggressively; every extra MB costs $0.105/sale. Fixed-layout (Kindle Create / fixed EPUB) to preserve spreads; test on phone + tablet. Kindle Unlimited/KDP Select: optional decision — exclusivity for ebook only, print unaffected; recommend enroll first 90 days for page-read discovery, re-evaluate.

## Page plan — 112 pages from the roster

One machine per page is the collector promise (matches cards/garage completion). Two-per-page halves pages but turns it into a catalog, not an almanac.

- p1 title, p2 copyright/disclaimer/QR, p3 contents, p4–5 “How Spool Club works” (daily drop, coins earned by playing, Monster Stages, garage) + QR to play
- Chapter openers (6 × 1p): Pioneers / JDM / Euro / Modern / Deep Cuts & Monsters / Two-Wheel & Class Machines (final chapter list from locked roster sets)
- Machine pages: 1 per machine — hero art top 55%, name/years/set/rarity, spec block (engine, hp, torque, 0–60, top speed), story (existing `cars.js` story, edited), auction/quiz note where verified, “In-game: coin price / Monster Stage costs” line, checkbox “☐ Collected” (completion mechanic in print)
- Records spreads (4p): quarter-mile kings, mile kings, fastest by class, Jesko vs Top Fuel exception explained honestly
- Back matter: full index/checklist (2p, every machine + page), Collector Cards + Crew quiet door (1p), back-cover QR

Math check: ~93 machine pages + 6 openers + 10 front/records/back = ~109 → pad/trim to **112** (multiple of 4 for print). If locked roster is 98, target **120 pages** (print $5.82, royalty $9.17 at $24.99) — recount at freeze, do not force-fit.

## Art sources & print readiness

- Existing: `art/*.jpg` (61), `art/bikes/*.jpg` (37), `art/side/` cutouts (129), store screenshots, hero/monster art, QR (`art/qr-spoolclub.png`).
- Resolution audit (tonight): most hero art 1920×1280 (41 files) or 1200×800 (33). At 7.5 in wide in-book: 256 dpi / 160 dpi. KDP wants 300 dpi; 1920px is acceptable-with-proof, **1200px will look soft full-width** — those pages get smaller art placement, side-cutout composite, or a 2× upscale/regeneration pass (already owed for side art). Never stretch.
- Cover: original composition (Jesko/Monster hero + roster strip), title legible at thumbnail size, no manufacturer logos/badges. Full wrap PDF with spine (112p standard color spine ≈ 0.28 in — use KDP cover calculator exact).
- Interior PDF: print-ready, embedded fonts, 0.125 in bleed if full-bleed art, CMYK-safe colors (KDP converts RGB; proof copy is the judge).

## Copyright / trademark posture (zero-risk law)

Not legal advice; plan posture for owner decision, attorney review if Queston wants belt-and-suspenders before publish.

- **Real car names in text/specs:** nominative fair use — naming a Ferrari F40 to discuss it is editorial identification, the standard basis for every car almanac/price guide. Conditions we will meet: (1) names used only to identify/discuss the actual cars, (2) no logos, badges, emblems, or brand typography anywhere (cover, pages, marketing), (3) nothing implying affiliation/endorsement — disclaimer on copyright page + back cover: “Spool Club is an independent game and book. All vehicle names are trademarks of their respective owners, used for identification and commentary only. Not affiliated with or endorsed by any manufacturer.”
- **Cover/title risk is the sharp edge:** title leads with Spool Club (our mark), never a manufacturer name in title/subtitle/keywords-as-branding. Amazon metadata keywords: descriptive (“twin turbo cars,” “drag racing game”) — do not stuff brand names to imply official product.
- **Art:** all original/generated game art, no manufacturer press photos, no traced badge art. Check each hero image for visible badges/lettering; blur/remove or swap art where a badge is prominent (same audit as game). Movie-inspired machines stay original names/art (already law).
- **Specs/auction facts:** facts are not copyrightable, but verify every number/story claim before print (accuracy law) — `cars.js` auction notes are “notable public sales, rounded”; re-verify or soften to “reported” with year. No copied brochure/review text; stories are ours, edit for print.
- **AI disclosure:** KDP requires disclosing AI-generated content (text/images) at upload — disclose honestly; it does not block publication.
- Residual risk is low-but-nonzero (any trademark owner can complain; Amazon can delist on complaint). Mitigation = posture above + fast response plan. This is materially safer than merch with car names because a book is expressive/editorial.

## QR & funnel
- QR → https://spoolclubcars.com (existing QR asset, regenerate print-crisp vector/high-res, test from proof copy). Place: back cover, p2, how-to-play spread. UTM/source param (e.g. `?src=book`) so book-driven plays are measurable — confirm param does not break store-mode/PWA before print.
- In-game door (quiet, associated): Clubhouse/Crew section “The Almanac” card → Amazon link, never mid-race. Book back matter doors to Collector Cards + Crew. Associated-products law satisfied both directions.

## Launch tie-ins
- **Collector Cards ($12):** bundle story “cards to cut, almanac to shelve”; book buyers get cards door, card buyers get book door. No discount promise until margins proven.
- **Giveaway:** future giveaway prize = signed/proof almanac + tee (self-funding math re-run then). Current Dec 15–22 giveaway/CLUB10 unchanged — book will not be ready, do not promise it there.
- **Microsoft Store / Xbox:** book launch post timed to cert pass / ID@Xbox milestone (“now on Microsoft Store, almanac on Amazon”) — one announcement, two surfaces. Store build itself stays clean (no book pitch in `?store=1` unless policy-checked; web door only).
- **Founding/Crew:** Founders named in acknowledgments if book ships after Jan 5, 2027 close — strong completion/identity hook; decide before layout lock.
- Author Central page claim (already owed for Aura Stories) covers both books; series page “Spool Club” for Season 2 almanac.

## Build timeline (machine-led, owner taps only)
1. **Freeze roster + count** (1 session): lock included machines, chapter sets, recount pages.
2. **Data export + fact pass** (1–2 sessions): pull `cars.js` → book JSON, verify specs/auction claims, edit stories to print length.
3. **Art audit/upscale** (1–2 sessions): badge scan, 1200px remediation list, cover art.
4. **Layout build** (2–3 sessions): scripted PDF generation (repeatable for Season 2), 112p interior + wrap cover, QR tests.
5. **Proof order** (owner spend ~print+shipping, 3–7 days delivery): eyeball color/softness/spine; fix class-wide.
6. **KDP upload** (1 session + owner publish tap): metadata, categories (Automotive / Games), AI disclosure, free ISBN, Expanded Distribution on, Kindle fixed-layout.
7. **Launch doors**: in-game card, site, reel/post, Author Central.
Realistic: **2–3 weeks** part-time machine pace; proof shipping is the long pole. Season 2 edition when roster/season turns — new ISBN, “Season 2” cover, completists re-buy.

## Decision points for Queston
1. Price/format: **8.5×11 standard color $24.99** (recommended) vs $29.99 premium positioning vs 6×9 cheaper.
2. Roster freeze: all machines vs Season 1 only (48 + Monsters) with class machines as Season 2 book.
3. Founders acknowledgment page (yes/no, affects lock date).
4. Kindle Unlimited enrollment first 90 days (yes/no).
5. Free KDP ISBN (recommended) vs buy own for QSS imprint (spend).
6. Proof copy spend approval when layout is ready (~$10 landed).

## Sources checked Dec 14, 2026
KDP 2026 printing/royalty rates, free-ISBN limits, Kindle 70% band/delivery, nominative fair use — via web search summaries of KDP help pages; re-verify exact figures in KDP's own calculator at upload (rates change).
