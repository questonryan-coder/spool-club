# Monster Merch Queue — Built to Boost Fourthwall (Spool Club collection)

Built Dec 10, 2026 on owner approval. **Queue only — shop build blocked on
owner's Fourthwall sign-in (auraflof@gmail.com). Do not upload until signed in.**

## Tees — $40, black unisex, front + back
Front = full-scene band (Real-ESRGAN 4x from owner's original uploads, capped
4500px) centered on transparent 4500×5400 canvas. Back = transparent
4500×5400 spec sheet (specs verbatim from cars.js MONSTERS; concept-labeled,
never factory claims).

| Product | Front file | Back file | Band px |
|---|---|---|---|
| Corvette ZR1X V4-E Tee | zr1x-front.png | zr1x-back.png | 4096×1124 |
| Jesko Absolut V4-E Tee | jesko-front.png | jesko-back.png | 4096×1068 |
| Honda CR-X 'HAZARD' Tee | hazard-front.png | hazard-back.png | 3388×1912 |
| Phantom Strike Tee | phantom-front.png | phantom-back.png | 4500×2275 |
| Honda CR-X Carbon Drag Tee | crx-front.png | crx-back.png | 3164×1844 |

## Posters — $25, 12"×18" only (existing shop convention)
STATUS Dec 11 ~00:30 MST: ESRGAN restore batch still running detached
(small-tile variant; log ~/workspace/upscale/monster-rerun.log). Tee bands
all verified; poster files land in this folder as each job verifies —
commit them named-files-only when the batch completes. Batch is resumable:
rerunning batch_monsters.py skips verified outputs.
| Product | File | Px |
|---|---|---|
| Corvette ZR1X V4-E Poster | zr1x-poster.png | 4096×3908 |
| Jesko Absolut V4-E Poster | jesko-poster.png | 4096×4096 |
| Honda CR-X 'HAZARD' Poster | hazard-poster.png | 3109×4500 |
| Phantom Strike Poster | phantom-poster.png | 4500×3000 |
| Honda CR-X Carbon Drag Poster | crx-poster.png | 3164×4096 |

## Build instructions (when sign-in unblocks)
- Collection: existing **Spool Club** collection inside Built to Boost shop.
- **Layer audit (hard): exactly ONE design layer per side/product** — past
  stray-layer defect. Verify front AND back mockups on the public page.
- Tee print: front ~11–12" wide centered chest; back spec sheet centered
  upper back. Check Fourthwall quality rating per side; report honestly.
- Poster: 12"×18" ONLY (disable other sizes), design fills print area.
- Descriptions: factual, concept-labeled ("Monster Class concept build —
  stated numbers are concept claims, not factory specs").
- Also queued behind same sign-in: 11 car-tee front artwork swaps +
  4 lettering designs (Dec 9 records).

## QA done Dec 10
- All 5 backs eyeballed on black: names/specs spelled right, gold/white on
  transparent, no trapped black.
- All 5 front bands eyeballed: cars complete, original wheels, no overlays.
- Rebuild script: build-front-back.py (fronts re-run after ESRGAN batch).
