# Cast Sticker Sheet v2 — BLACK (rebuilt Dec 26, 2026)

**File:** `cast-sticker-sheet-black-v2.png` — 3200 × 4300 px PNG (≈10.7 × 14.3 in at 300 DPI), solid black sheet, 10 die-cut stickers, each with a consistent white keyline border (~2.3% of figure height). Built only from current canonical character art in the repo — no generated figures, no substitutions. The generic green monster truck from the old white sheet is gone (not a roster car). No QSS anywhere on the sheet.

## Sticker sources (every sticker, in sheet order)

| Sticker | Source art |
|---|---|
| Spool Club logo | `art/logo-primary-alpha.webp` — the canonical femto-4K logo (the live in-game logo file), unaltered |
| KONG, enthroned | `marketing/4k-native/cutouts/kong.png` — extraction of the canonical throne form (`art/kong-canonical.webp`) |
| The Keeper | `marketing/4k-native/cutouts/keeper.png` |
| Queston | `marketing/4k-native/cutouts/queston.png` |
| K (flagger) | `marketing/4k-native/cutouts/k.png` — see flag note below |
| Nealon | `marketing/4k-native/cutouts/nealon.png` |
| Ricky | `marketing/4k-native/cutouts/ricky.png` — leaning on his car; the car is part of the source art |
| Dex | `marketing/4k-native/cutouts/dex.png` |
| Mia | `marketing/4k-native/cutouts/mia.png` — leaning on her own liveried car; the car is part of the source art |
| Zeke | `marketing/4k-native/cutouts/zeke.png` — with Zilla the iguana on his shoulder |

All identities verified against the Dec 26 canonical cast reference (`marketing/brand-prep/cast-canonical-reference-2026-12-26.jpg`) and the full-body reference — same faces, same outfits, same props.

## Sizing — true scale

Standing figures are sized at one constant 600 px per metre from the heights canon: Keeper 2.03 m · Queston 1.88 m (6'2") · Nealon 1.83 m (6'0") · Ricky 1.80 m · Zeke 1.78 m · Dex 1.76 m · Mia 1.68 m · K 1.52 m (5'0"). KONG is a seated throne piece, so he is sized as the centerpiece rather than by a standing height.

## Left out — and why

- **Nobody from the canonical cast.** All nine cast members with current full-figure art are on the sheet.
- The separate hooded-figure portrait in brand-prep (`character-hooded-figure-2026-12-26.webp`) was **not** added as a tenth figure: the cast's hooded member, The Keeper, is already on the sheet from the current cutout set, and that portrait's identity was never separately confirmed — flagged here rather than guessed.
- The old sheet's truck and all old character versions: removed per the owner's directive.

## Craft notes (things the owner should know, not defects being hidden)

- **K's flag:** in the source cutout the flag cloth is authored at very low alpha (median ≈16/255) — a plain cut loses the cloth and keeps only the pole, while a low threshold drags background residue in around her hair. The cloth's alpha was lifted inside the flag area only, so the green flag survives as part of her sticker; no colors or shapes were redrawn.
- **Ricky's and Mia's cars** run off the right edge of their source frames, so those two stickers carry one straight cut edge — that is the source art's own edge, kept as-is rather than inventing the rest of the cars.
- The cutouts are authored for dark presentation; each figure was baked over black inside its cleaned contour so semi-transparent dark areas (Ricky's car, the throne mist) keep their authored values inside the die-cut instead of washing out over the white border.
