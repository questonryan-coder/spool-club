# LOGO ADOPTION — integration spec (build-ready)

Owner approval: Dec 20, 2026 03:09 MST — the femto-4K logo becomes
the in-game logo EVERYWHERE. This spec is read-only recon over the
v9872 tree (HEAD 5f1aa96c) plus the v9873 defect pass's in-flight
working tree; it edits nothing. The adoption ships as ONE commit
sequence together with the PWA icon swap (PWA-SWAP.md), after the
v9873 defect pass commits. Staged source of the new graphic:
`marketing/branding/logo-femto-4k.webp` (lossless, 2944×1520 RGBA,
4,007,650 B; md5 24626d141729ae6f5c8a12ffefa3a945).

## 0. The swap in one paragraph

Every live logo surface loads ONE path — `art/logo-primary-alpha.webp`
— either as a DOM `<img>`, through `logo.js` (`SpoolLogo`), or as a
canvas preload. Replacing that file (plus its one byte-twin) therefore
reaches every surface. The swap is a pure file replacement at the same
path for all DOM and natural-aspect canvas surfaces, with exactly ONE
code adjustment: `logo.js:10` hardcodes the old asset's aspect
(`RATIO=640/1200`) and must become `1520/2944` in the same commit, or
every canvas-drawn logo (gantry, barrier, billboard, finish sign, wall
board, center logo, attract signs) renders stretched +3.30% vertically.

## 1. Surface map — everywhere the logo lives

### 1a. DOM `<img>` surfaces (pure file replacement; height:auto / contain)

| # | Surface | File:line | Display size (CSS px) |
|---|---|---|---|
| 1 | Boot splash | index.html:1475 | width min(520px, 86vw) |
| 2 | Header logo (home + intro) | index.html:1483, 1492 | width min(560px, 86vw); portrait override min(300px, 62vw) !important (index.html:1095) |
| 3 | Hub logo | index.html:1510 | fit.js injected CSS: width 186px !important, max-height 19dvh !important |
| 4 | Footer logo | index.html:1697 | width min(200px, 50vw) (index.html:1331) |
| 5 | Checkout overlay | index.html (checkout-loading block) | width min(460px, 84vw) |
| 6 | Timeslip fallback img (only if SpoolLogo missing) | index.html:5420 | height 42px, width auto |
| 7 | Panel cab logo | panel.js:67; CSS panel.js:24 | width clamp(84px, 11vw, 132px) |
| 8 | Pink-slip banner logo | pinkslip.js:107; CSS pinkslip.js:40 | height 2.6em, width auto (hidden <900px, pinkslip.js:38) |
| 9 | Arcade-pack roll logo | arcade-pack.js:143; CSS arcade-pack.js:115 | width min(300px, 62vw) |
| 10 | Attract DOM logo | attract.js:200; CSS attract.js:223 | width min(47vw, 680px), max-height 31dvh, object-fit contain |
| 11 | Attract beat-1 logo — **largest display in the game** | attract.js CSS :254 | width min(76vw, 1020px), max-height 52dvh, contain |
| 12 | Attract portrait logo | attract.js CSS :247 | width min(63vw, 520px), max-height 18dvh |
| 13 | Join page header | join.html:28; CSS join.html:9 | width min(290px, 76vw) |
| 14 | Watch page header | watch.html:8 | width min(520px, 88vw, 60dvh) |
| 15 | Trailer page header | trailer.html:30 | width min(520px, 88vw, 60dvh) |
| 16 | Privacy / Terms headers | privacy.html:1, terms.html:1 | width min(300px, 80vw) |

### 1b. `logo.js` module surfaces (file replacement + RATIO fix)

`logo.js:9` SRC = the primary path. Consumers:

- `SpoolLogo.html()` — index.html:5420 (timeslip header). Sizes by
  height: `height:3.2em; width:auto; max-width:100%` (logo.js html()).
- `SpoolLogo.draw(ctx,…)` — canvas signs, all through RATIO:
  index.html:3618 wall board segment logo (px≈13 → w≈46px);
  index.html:3996 finish-line sign (px 17 → w≈61px);
  index.html:4322 + 4793 center logo (px ≤44 → w≈157px);
  index.html:4386 billboard (px max(6, H*0.02), club:false);
  index.html:4466 barrier (px max(7, 13*_t1));
  index.html:4487–4488 gantry plate (px fitted by a measure() loop,
  "never clipped"); attract.js:590 (explicit width W*0.24);
  attract.js:1250 (explicit width W*0.27).
- `SpoolLogo.measure()` returns `px*3.56` (logo.js). It is a WIDTH
  calibrated on the old geometry; the gantry loop only needs widths to
  stay comparable, so measure() needs NO change (see §2 note).

### 1c. Natural-aspect canvas surface (pure replacement)

- attract.js:~1082 — the attract race-canvas logo is drawn with
  `lh = lw * lg.naturalHeight / lg.naturalWidth`, lw = min(W*0.52, 340):
  it reads the file's own aspect at runtime and self-adapts.
  attract.js:435 merely preloads the path.

### 1d. Plumbing

- sw.js SHELL precaches `./art/logo-primary-alpha.webp` and
  `./logo.js?v=6861`; index.html:1712 loads `logo.js?v=6861`.
  Path unchanged → no precache edit beyond the ship's CACHE bump
  and the logo.js ?v= stamp bump (§5).
- Timing tower: NO timing-tower logo surface exists in the tree
  (the tower is still an open proposal in track canon; the floodlight
  towers and skyline in index.html are procedural scenery with no logo
  asset). The gantry arch logo plate (§1b) is the trackside logo sign.

## 2. Aspect / layout analysis — old vs new

| | Old asset | New graphic |
|---|---|---|
| Canvas | 1200×640 | 2944×1520 |
| Canvas aspect | 1.8750 (640/1200 = 0.53333) | 1.9368 (1520/2944 = 0.51630) |
| Content bbox (alpha ≥128) | (27,24)–(1170,615) = 1143×591 | (69,54)–(2879,1486) = 2810×1432 |
| Content aspect (≥128) | 1.934 | 1.962 |
| Transparent margins L/T/R/B | 2.25% / 3.75% / 2.50% / 3.91% | 2.34% / 3.55% / 2.21% / 2.24% |
| Bytes | 476,246 | 4,007,650 (lossless) |

Consequences, surface by surface:

- **Width-sized DOM (rows 1–5, 7, 9–15):** rendered box height drops
  3.20% at the same width; the lockup's share of the width is nearly
  unchanged (95.25% → 95.45%), so nothing reflows visibly. No CSS
  edits. object-fit:contain surfaces (attract rows 10–12) letterbox
  inside their max-height caps exactly as before.
- **Height-sized DOM (rows 6, 8, and SpoolLogo.html):** the lockup
  renders +3.30% WIDER at the same height. html() is protected by
  max-width:100% + contain. The pink-slip banner is nowrap with the
  sub-text beside the logo — +3.3% logo width is the only crowding
  risk in the swap; the banner hides logo+sub below 900px anyway.
  Verify in captures (§6), no pre-emptive CSS change.
- **Canvas (logo.js):** RATIO 640/1200 → 1520/2944 is REQUIRED.
  Without it every drawn logo is +3.30% too tall. measure() (3.56)
  stays: sign widths are the constrained dimension, and with the
  corrected RATIO the drawn heights land 3.20% shorter at the same
  widths — inside every sign's existing headroom (the gantry loop
  re-fits by measure() unchanged).
- **Faint-glow edge note:** the new file's alpha ≥1 bbox is the FULL
  frame — glow lives in semi-alpha out to the edges, where the old
  file had ~25px of true transparency. On the game's dark surfaces
  this is invisible (and is the same property the branding pass
  verified over dark/magenta/white). No surface composites the logo
  over a light background. No action; noted for capture eyeballing.
- **Resolution headroom gained:** the biggest surface (row 11,
  1020 CSS px ≈ 2040 device px @DPR2) was fed by 1143 content px
  before (0.56×, visibly soft); the new content is 2810 px (1.38×).
  Header (560 CSS px ≈ 1120 device px) goes 1.02× → 2.51×.
- **Precache weight (decision point, §7):** the logo sits in the
  sw.js SHELL precache; the lossless file is 8.4× the old bytes
  (+3.53 MB one-time, cache-first thereafter).

## 3. Byte-twins and copies (by hash, verified this recon)

md5 of the current asset: `1c30b053ef34034a31d3414ccfa5b941`.
Exhaustive md5 sweep (tree root, art/, brand/, icons/, screenshots/,
downloads/, story/, merch/) finds EXACTLY TWO byte-identical copies:

1. `art/logo-primary-alpha.webp` (1200×640, 476,246 B) — the asset.
2. `brand/spool-club-logo-primary.webp` (same md5) — the brand twin.

`art/logo-primary.webp` does NOT exist (see §4 — a stale test names
it). `art/og-logo.jpg` (1200×630) is a DERIVATIVE composite (logo on
opaque), not a copy, and is referenced by no live page, script, or
manifest (grep-verified) — a dormant derived file; §5 step 3
regenerates it from the new graphic so the derived set stays truthful.
Store derivatives under `marketing/store-logos/` and
`marketing/brand-prep/` (71/150/300px logo tiles, box art, heroes) are
listing assets, not game-tree files — out of this ship's scope; they
refresh with the store packets, not the game build.

## 4. Diag / tests — what pins the logo, exact updates

**Current ship gate** = `diag/test-v9837.js` (439 checks, cumulative
master suite) + `diag/test-survival-v9847.js`. Findings:

- The current gate contains NO byte, hash, or pixel-dimension pin on
  the logo asset. Nothing in the gate breaks from the file swap.
- Logo-adjacent gate checks that must KEEP passing (do not disturb
  the strings they assert): test-v9837.js:306 (fit.js hub-logo CSS
  186px), :531 and :592 (index.html SpoolLogo.draw call-site strings
  for the wall board). The adoption edits logo.js internals only —
  no call site changes — so all three stay green by construction.
- Survival suite: no logo references at all.

**Historical dedicated test** — `diag/test-v6861.js` ("primary logo is
the ONLY logo display"). It is NOT in the current gate and is already
broken pre-swap in two places; the adoption ship repairs it because
it touches exactly these files/strings:

- Line 15 asserts `art/logo-primary.webp` byte-equals the alpha
  asset — **the file does not exist**; the read throws today.
  UPDATE: delete line 15's assertion (the two real copies are the
  art asset + brand twin), or restore the file as a third copy.
  Spec recommendation: delete it — two copies is the true state.
- Line 16 asserts brand twin byte-equals the art asset — the house
  byte-identity rule. UPDATE: none needed; it stays green BY
  CONSTRUCTION if §5 step 2 replaces both copies with identical
  bytes in the same commit. Never replace one without the other.
- Line 18 asserts version stamps `logo.js?v=6861`, `attract.js?v=6861`,
  `spoolclub-v6861` — already stale today (CACHE is v9872+).
  UPDATE: refresh the three expected strings to the adoption ship's
  stamps, so the dedicated logo test is fully green again after the
  ship. (Pre-existing staleness — not caused by the swap; flagged,
  not hidden.)
- Lines 7, 12 (path presence in logo.js/panel.js/pinkslip.js) and
  lines 19–20 (derived files exist: og-logo.jpg, icons, store logo):
  stay green automatically — paths and filenames do not change, and
  §5 regenerates og-logo.jpg and the icons first.

**Presence-only historical tests** (assert the path string appears;
unchanged by the swap, no action): diag/test-v5949.js:8,
test-v6621.js:5, test-v7005.js:11, test-v7029.js:9, test-v7077.js:10,
test-v7437.js:12, test-v7461.js:15 (sw precache string).

**New assertions the adoption ship ADDS** to the master suite
(alongside its other checks, same commit as the asset):

1. art/logo-primary-alpha.webp decodes at exactly 2944×1520.
2. brand/spool-club-logo-primary.webp byte-equals the art asset.
3. logo.js contains `1520/2944` and does NOT contain `640/1200`.
4. The 14 PWA icon files of PWA-SWAP step 1 exist at their staged
   byte sizes (or md5s) under icons/.
5. sw.js CACHE name equals the ship version and SHELL still lists
   `./art/logo-primary-alpha.webp`.

## 5. Combined ship checklist (PWA icons + in-game adoption, one ship)

Precondition: v9873 defect pass committed; working tree carries no
defect-pass leftovers. Then, in order:

1. **Icons** — copy the 14 staged files from
   `marketing/branding/icons/` over `icons/` at identical paths
   (table in PWA-SWAP.md step 1). Manifest and HTML: no changes.
2. **Primary asset + twin** — copy
   `marketing/branding/logo-femto-4k.webp` →
   `art/logo-primary-alpha.webp`, and the SAME bytes →
   `brand/spool-club-logo-primary.webp`. Verify: md5 of staged
   source = art copy = brand copy (24626d14… for the staged file).
3. **Derived og** — regenerate `art/og-logo.jpg` from the new
   graphic (lockup composited on #12041f, 1200×630, same framing as
   the outgoing file). Dormant but kept truthful.
4. **logo.js** — line 10: `var RATIO=1520/2944;` (comment updated:
   "native asset aspect, never stretched"); version field →
   the ship's version number.
5. **Stamps** — index.html `logo.js?v=6861` → ship version; sw.js
   SHELL `logo.js?v=6861` → ship version; sw.js CACHE name → ship
   version (this one bump forces the new icons AND the new logo
   through the precache; PWA-SWAP step 4).
6. **Diag** — add the §4 adoption block to the master suite; repair
   diag/test-v6861.js lines 15 and 18 as specified. Run the FULL
   gate (master suite + survival) — all green BEFORE commit.
7. **Commit** as one adoption ship: icons + art asset + brand twin +
   og + logo.js + stamps + diag. Never split the asset from its
   test updates.
8. **Live verify** — byte-compare served `art/logo-primary-alpha.webp`
   and the precached icons against the tree (the house byte-verify),
   then the §6 capture set.

Out of scope for this ship (do not touch): icon-300.png,
store tiles (PWA-SWAP), marketing store/brand-prep derivatives,
merch assets, and the baked car badging in §6 below (§7 of this
spec's numbering: see "Baked-in placements").

## 6. Baked-in placements — NOT swappable (out of scope)

v9868 composited the OLD logo asset's pixels directly INTO car art
as make badging. There are no separate overlay files (find-verified:
no badge/logo overlay files exist under art/). Recorded in
`marketing/proof-v9868/LEGAL-RISK-REGISTER.md` §2 and
`marketing/proof-v9868/BUILD-REPORT.md`:

- **52 placements, all baked**: 44 hero primary emblems
  (art/*.jpg hero set), 6 front views (art/front/*.webp),
  2 side views (art/side/*.webp). The monster-zr1x detail poster's
  emblem replacement is part of the hero set.
- Also baked: the logo on K's chest patch and crowd art
  (LEGAL-RISK-REGISTER §4) — character art, same class.
- Disposition: these stay as-is in the adoption ship. They are the
  old graphic at badge scale (tens of px on a car nose) — the
  difference is not resolvable at display size. The vehicle 4K lane
  owns car art: WHEN a badged car regenerates, its badging must be
  composited from the NEW asset (`art/logo-primary-alpha.webp`
  post-adoption), never redrawn — that instruction belongs in the
  vehicle lane's briefs, and this spec is its source.

## 7. Capture / verification list (integrating ship)

Phone portrait + TV (1920×1080) full frames unless noted; eyeball
every frame for the black-box class, clipped letterforms, and
proportion (no vertical stretch — compare SPOOL letter height
against the staged reference at 1:1):

1. Home/menu header logo — phone portrait + TV.
2. Attract default logo — TV. **Attract beat-1 logo — TV, plus a
   native-res 1:1 crop of the letterforms** (the 1020px surface;
   this is the letterform proof for the whole adoption).
3. Attract portrait logo — phone portrait.
4. Boot splash — phone portrait.
5. Race view canvas signs — TV: gantry plate, center logo, wall
   board segment, finish sign (one staging frame + one race frame).
6. Panel cab logo — phone landscape + TV.
7. Pink-slip banner — wide phone landscape or TV (logo visible
   only ≥900px wide): check the +3.3% width against the sub-text.
8. Timeslip header (SpoolLogo.html) — phone.
9. Hub logo + footer logo — phone portrait.
10. Join, watch, trailer, privacy, terms headers — phone (one
    montage pass is fine; all five load the same path).
11. PWA: installed home-screen icon (from swapped icon-512 /
    maskable-512 over the manifest #12041f) — phone screenshot of
    the actual installed icon, plus the splash screen.
12. Byte-verify: served logo + served icons vs tree (§5 step 8).

## 8. Open decision for the integrating ship (flagged, not blocking)

Precache weight: the staged lossless WebP is 4,007,650 B vs the old
476,246 B, and the file sits in the sw.js SHELL precache, so first
install/first paint downloads +3.53 MB once (cache-first after).
Options: (a) ship the lossless bytes as staged — fidelity law wins,
one-time cost; (b) ship a high-quality lossy encode at the same
2944×1520 as the in-game bytes (all copies identical to EACH OTHER;
the lossless staging master stays the source of record). This spec
recommends (a): the femto standard is native fidelity, the cost is
one-time, and a second encode of the brand mark is exactly the kind
of quiet compromise the logo law exists to prevent. If the ship
chooses (b), it must record the encode settings and new md5 in its
build report and in §4 assertion 1–2 expectations.

## Readiness

**9/10.** The map is complete and hash-verified: 16 DOM surfaces,
9 SpoolLogo.draw call sites + html(), 1 natural-aspect canvas
surface, exactly 2 byte copies, 0 byte/dimension pins in the current
gate, 52 baked placements bounded and recorded. The single required
code change (RATIO) is one line with its math proven above. Held
back from 10 by the two judgment calls the ship itself must record:
the §8 encode decision and the test-v6861 line-15 repair choice
(delete vs restore) — both specified with a recommendation.
