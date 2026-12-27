# Cast Sticker Sheet v3 — BLACK (rebuilt Dec 26, 2026)

**File:** `cast-sticker-sheet-black-v3.png` — 3400 × 5860 px PNG (≈11.3 × 19.5 in at 300 DPI), solid black sheet, 10 die-cut stickers, each with a thin, crisp, consistent white keyline (≈2.3% of figure height). Built only from current canonical character art in the repo — no generated figures, no substitutions, no lookalikes. No QSS anywhere on the sheet. Supersedes v2, which the owner reviewed and ruled "can be done better" (full rebuild chosen over a composed-scene version).

## How each of the five v2 fixes was handled

1. **Lineup in a void → staggered, designed composition.** No flat rows: the canonical logo is the top hero piece, KONG enthroned is the centerpiece below it, and the eight human cast members are woven around/below at staggered heights and offsets (tops offset by 80–200 px band to band, centers shifted off the row above). No dead corners — Mia and Dex anchor the bottom corners, Keeper and Queston flank KONG at the sides, and the sheet is filled edge to edge with rhythm instead of a grid.
2. **Amputated cars → whole or not at all.** No complete-car art exists anywhere in the pool for Ricky's or Mia's cars (checked `marketing/4k-native/` incl. the femto scenes and k-style cuts, `brand-prep`, the cleanup bank, and `art/crew*` — in every source the cars run off-frame), so per the rule both stickers are now **the person alone, cleanly**:
   - **Ricky:** his car was authored at very low alpha (mean ≈57/255 against his ≈232) — an alpha-threshold separation plus hand cleanup of two remnant fins/wisps removed the car entirely; he keeps his lean pose, hand now resting at his side.
   - **Mia:** her car was fully opaque, so it was removed with a boundary cut that follows her silhouette (sleeve → hand → hip → leg), then five hand-erasure passes took out the door panel, the sill shard beside her leg, and the roof triangle at her shoulder. One element was deliberately kept: the dark window-glass reflection directly behind her resting hand — her fingers wrap its chrome edge, and cutting it would take her fingertips with it. It reads as a reflective panel she leans on, not a car fragment; no door, wheel, or body panel remains anywhere.
3. **True scale → sized for readability.** The game's true-scale law does not bind a sticker sheet. Every character is now big enough to read at a glance: logo and KONG are the hero stickers (logo 2400 px wide, KONG 1560 px tall), humans run 1210–1400 px tall with a sensible presence order. K is no longer shrunk into a corner — with her flag she holds the bottom-center slot at full readable size.
4. **Blobby keylines → tight, crisp contours.** Every alpha contour is cleaned before the keyline is grown: speck/residue components dropped, holes filled, the edge Gaussian-smoothed and re-levelled, then the keyline is distance-grown from the smoothed mask and the whole sticker is built at 1.5× supersample and downscaled — so each border is one consistent thin white line with a sharp die-cut edge (Queston's v2 blob is gone).
5. **Floating figures → contact shadows.** Each sticker carries a soft contact shadow inside its own die-cut: a blurred grey pool shaded into the white keyline under the figure's feet/base, so everyone stands on something (clearly visible under K's and Mia's shoes at full resolution). The logo, having no feet, carries none.

## Sticker sources (every sticker, in sheet order)

| Sticker | Source art |
|---|---|
| Spool Club logo | `art/logo-primary-alpha.webp` — the canonical femto-4K logo (the live in-game logo file), unaltered; its full "ARCADE DRAG RACING" tagline and star sparkles are all present (component cleanup uses an absolute floor for the logo so no letter is ever dropped as a "speck") |
| KONG, enthroned | `marketing/4k-native/cutouts/kong.png` — extraction of the canonical throne form (`art/kong-canonical.webp`), drag-tree light included as authored |
| The Keeper | `marketing/4k-native/cutouts/keeper.png` |
| Queston | `marketing/4k-native/cutouts/queston.png` |
| Nealon | `marketing/4k-native/cutouts/nealon.png` |
| Ricky | `marketing/4k-native/cutouts/ricky.png` — car removed (see fix 2); person art otherwise untouched |
| Zeke | `marketing/4k-native/cutouts/zeke.png` — with Zilla the iguana on his shoulder |
| Mia | `marketing/4k-native/cutouts/mia.png` — car removed (see fix 2); person art otherwise untouched |
| K (flagger) | `marketing/4k-native/cutouts/k.png` — see flag note below |
| Dex | `marketing/4k-native/cutouts/dex.png` |

All identities verified against the Dec 26 canonical cast reference (`marketing/brand-prep/cast-canonical-reference-2026-12-26.jpg`) — same faces, same outfits, same props as v2.

## Left out — and why

- **Nobody from the canonical cast.** All nine cast members with current full-figure art are on the sheet.
- The separate hooded-figure portrait in brand-prep (`character-hooded-figure-2026-12-26.webp`) stays **out**: the cast's hooded member, The Keeper, is already on the sheet, and that portrait's identity was never separately confirmed — flagged rather than guessed, same as v2.
- Ricky's and Mia's cars: out entirely (fix 2) — a car appears whole or not at all, and no whole-car art for either exists in the pool.
- The old sheet's generic green monster truck and all old character versions: still gone.

## Craft notes (things the owner should know, not defects being hidden)

- **K's flag:** in the source cutout the flag cloth is authored at very low alpha (median ≈9–16/255) — the cloth's alpha was lifted inside the flag area only (as v2), and v3 additionally grows K's sticker mask from a lower threshold inside the flag region so the cloth and pole survive contour cleaning as one connected piece with her raised hand. No colors or shapes were redrawn; the flag reads bright green at full resolution.
- **Residue cleanup:** several source cutouts carry faint background residue at low alpha (e.g. a dark disc and smudges around K). All of it sits below the mask threshold or in dropped speck components — none of it reaches the sheet.
- Figures are baked over black inside their cleaned contours (as v2) so semi-transparent dark areas keep their authored values inside the die-cut instead of washing out over the white border.
- Sheet height grew vs v2 (5860 vs 4300 px) because readability sizing (fix 3) is the point of the rebuild — every figure is larger than its v2 counterpart.
