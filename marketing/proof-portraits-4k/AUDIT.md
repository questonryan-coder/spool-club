# PORTRAIT 4K SWAP — AUDIT (Dec 19, 2026, owner defect 23:12 + additions 23:15 / 23:18 MST)

Owner rulings: (1) Beat the Crew portraits "small and poor quality on tv" — swap for larger 4K versions. (2) Crew Bracket screen: empty right void, one-word info column, ribbon overlap, clipped gauge text, duplicated FIRST PASS header — "the 4k image can be seen here on tv with better layout." (3) Prize Counter: same right void, Keeper small, name plate split mid-word ("PRI ZE COUNTER") — "The prize counter will have a nice upgrade."

Base: v9868 commit 27ff0d60 (live sw spoolclub-v9868). Femto masters: marketing/4k-native/, all 1600×2848. NO asset in this pass is upscaled; every number below is native pixels. Nothing here is literally 3840 wide — the masters are 1600 wide, and the honest claim is maximum-native-per-surface.

## Surface audit (before)

| Surface | File loaded | Native px | Displayed size | Verdict |
|---|---|---|---|---|
| Hub Beat the Crew cards (index.html + fit.js .hub-cc img) | art/crew/{nealon,mia,dex,ricky,queston}.webp | 910–944 × 1537–1594 (waist-up, 0.5926 aspect) | 62×92 CSS desktop; 56×72 phone; 44×52 short-landscape. Face ≈ 23% of the frame height | DEFECT — tiny box, face small, reads soft on TV |
| Rival split (attract.js drawRivalSplit, canvas) | same art/crew files | same | panel height 0.56×H: at 3840×2160 → 1210 px tall, 717 px wide per crew panel | OK — asset downscaled 1.29× by the surface; no change |
| Crew Bracket stage portrait (pinkslip.js .ps-portrait) | same art/crew files | same | 104×132 CSS desktop; fit.js ≤640px squeeze → 76×96, third stage column crushed to ~75px | DEFECT ×5 (owner screenshot, see below) |
| Crew Bracket ladder thumbs / taunt float / last-quote | same art/crew files | same | 16×21 / 44×56 / 38×48 CSS | OK at size; unchanged |
| Crew dossier (cycles.js) | same art/crew files | same | 92×118 CSS | OK at size; unchanged |
| Race rival cut-in (juice.js) | art/crew/{mia,dex,ricky}.webp | same | 46×64 canvas px | OK at size; unchanged |
| Zeke tune header (index.html) | art/crew/zeke.webp | 928×1566 | 48×62 CSS | OK at size; unchanged |
| Garage driver view | — | — | DRIVER lines are text-only (soulDriverHTML); no portrait element exists | Checked — no portrait, no defect |
| Legend Race | — | — | soul.js logic/text; the Maglev moment uses art/crew-fullbody/* (separate lane) | Checked — no art/crew portrait surface |
| Credits | art/credits-finale.webp (composed scene) + nightmeet backdrops | — | full-screen background | Checked — no art/crew portraits on this screen |
| K (art/crew/k.webp) | not referenced by any game code (staging K uses art/crew-crowd/k-full.webp) | 944×1594 | — | Untouched; K-gate spot-checked after the ship |
| Prize Counter Keeper (prizecounter.js) | art/crew-crowd/keeper-counter.webp | **151×380** | stage 176×146, img height 192 CSS (168 at ≤480px) | DEFECT — the smallest portrait asset in the game, upscaled ~1.3× at display |
| Prize Counter name plate (.pc-cf-plate) | HTML span over .pc-counter-front | — | 6.5px font | DEFECT — the counter-front :after panel seams (every ~58px) paint OVER the plate (no z-index), splitting "PRIZE COUNTER" mid-word |

## Crew Bracket defects (owner screenshot 23:15, reproduced in headless baseline `before-bracket-phone.png`)

1. Card 318px wide in a 412px frame — the ≤640px .screen-page pager gutter (padding-right:70px, screens.js) leaves the right fifth void; UP/DOWN pager floats over it.
2. .ps-stage third column (dial + tuning) crushed by fit.js ≤640 grid (0.75fr ≈ 75px): "Turbo 18 PSI · Gearing · Nitrous · Launch 5200 · BOOST = MONEY" wraps one word per line.
3. .ps-ribbon (driver name, cyan) is wider than the squeezed bubble and overlaps the portrait column / taunt text.
4. .ps-dial (104px at ≤640) overflows its ~75px column — "18 PSI READY" clipped at the circle edge.
5. .ps-vs header duplicates: driver already contains the epithet and crew == round name for Nealon → "YOU vs NEALON "FIRST PASS" RYAN · FIRST PASS · FIRST PASS · NIGHT 1".

## Build (this ship)

- NEW card cuts `art/crew/{queston,nealon,mia,dex,ricky}-card.webp` — chest-up, aspect 1.30, from the femto masters (Queston from queston-femto-final.webp), anatomy measured per master (head/chin/chest/waist grounded): queston 1447×1114, nealon 1312×1009, mia 1354×1042, dex 1432×1102, ricky 1203×925. Faces carry 33–46% of frame height (was ~23%).
- NEW Keeper cut `art/crew/keeper-counter-4k.webp` — 1050×1155 from keeper-femto.webp (hood top → counter surface; hooded, face in shadow, canon unchanged). Was 151×380.
- Hub: cards load the -card cuts (?v=9870); .hub-cc img box 62×92 → 118×91 (phone 104×80, short-landscape 84×64).
- Bracket: stage portrait loads the -card cut at up to 380px wide on desktop / full card width on phone; stage grid rebuilt (portrait | bubble | dial with real column widths at every breakpoint); dial 150px desktop / 120px phone with text sized to fit; ribbon nowrap + ellipsis inside a bubble with top margin; .ps-vs line de-duplicated; fit.js ps-card overrides rewritten to the same geometry; pink + shop screen sections reclaim the pager gutter (margin-right:-62px ≤640px, -68px short-landscape — the #drag-scene precedent) so the frame fills edge to edge.
- Prize Counter: keeper stage rebuilt large (320px tall desktop, 340px phone stacked), img from the 4K cut, counter front 28% with the plate at z-index 3 above the seam layer, plate font 6.5px → 13px, text whole.
- Version stamp v9870 (v9869 is reserved for The Pits). Busts: fit.js / pinkslip.js / prizecounter.js → ?v=9870 in index.html + sw.js SHELL; sw CACHE spoolclub-v9870.
