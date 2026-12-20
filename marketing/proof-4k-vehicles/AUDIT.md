# 4K VEHICLE AUDIT — v9871 (Dec 20, 2026)

Method: every vehicle asset measured on disk with PIL (file px + alpha-bbox
content px), and its largest displayed size computed from the game's own
layout code on the established 4K reference surface (device px at DPR 2 over
the game's CSS layout — a 3840×2160 display at 200% scaling):

- RACE (side sprites): drawn width = 380 logical px × physics scaleOf disp
  (index.html _bw base) → 760 × disp device px.
- SHOWROOM (side/front/rear): stage 990 CSS px wide × stop fraction
  (front .86, side .94, rear .88) × min(1, disp^0.7), height-capped at
  320 CSS px of stage height (showroom.js layout()), × 2 for DPR.
- The governing size per asset is the larger of its surfaces. Full per-asset
  numbers: shortfall-table.csv (288 assets).

## Findings (verified, supersedes the Dec 19 audit where they differ)

- **228 of 288 assets are below their largest 4K display size** (79 side,
  77 front, 72 rear), shortfall ratios 1.02×–1.38×. 60 assets hold headroom.
- The Dec 19 audit's "sprite fleet holds ~1.8× headroom" was true of the
  RACE view alone; it never priced the showroom's side stop, which displays
  the same sprite at up to 1861 device px. On the full surface set the
  fleet is short almost everywhere — the Maglev is the worst SIDE sprite
  in race terms (1748 device px vs 1390 native = 1.26×) and is short on
  all three of its assets.
- Front/rear: the Dec 19 figure (1.48×) used file width vs raw stage width;
  with the game's own bbox normalization + height cap the true range is
  1.13×–1.38× (worst: jeskov4e rear 1.381×).
- Contact-sheet "masters" are NOT a raise path (front sheets 1792 px wide
  for 12 cars; rear sheets 2288 px — per-car cells are smaller than the
  shipped art). The only raise path is the K method (owner ruling
  Dec 20 00:05): one generation per asset from the current art as
  reference, design-locked, generator maximum size.
- Hero/card JPGs (1200×800) sit at exactly 1.00× of the dossier display —
  not a shortfall; untouched.

## Upgraded in v9871 (K method, design-locked, exactly 2× native px)

| car | asset | before (file / content w) | after (file / content w) | largest display | headroom now |
|---|---|---|---|---|---|
| maglevneedle | side | 1400×264 / 1390 | 2800×528 / 2764 | 1861 | 1.49× |
| maglevneedle | front | 1280×580 / 1264 | 2560×1160 / 2507 | 1434 | 1.75× |
| maglevneedle | rear | 1280×512 / 1263 | 2560×1024 / 2496 | 1633 | 1.53× |
| jeskov4e | side | 1400×336 / 1392 | 2800×672 / 2532 | 1861 | 1.36× |
| jeskov4e | front | 1280×461 / 1261 | 2560×922 / 2471 | 1703 | 1.45× |
| jeskov4e | rear | 1280×415 / 1262 | 2560×830 / 2524 | 1742 | 1.45× |
| p1 | side | 1400×383 / 1396 | 2800×766 / 2752 | 1861 | 1.48× |
| p1 | front | 1280×478 / 1260 | 2560×956 / 2485 | 1698 | 1.46× |
| p1 | rear | 1280×462 / 1260 | 2560×924 / 2520 | 1737 | 1.45× |
| zr1xv4e | side | 1400×341 / 1392 | 2800×682 / 2778 | 1861 | 1.49× |
| zr1xv4e | front | 1280×399 / 1266 | 2560×798 / 2510 | 1703 | 1.47× |
| zr1xv4e | rear | 1280×394 / 1266 | 2560×788 / 2511 | 1742 | 1.44× |
| indyapex | rear | 1120×656 / 1106 | 2240×1312 / 2204 | 1116 | 1.98× |

(Before content widths are the alpha-bbox widths measured in the audit CSV.)

**Indy Apex rear — defect fix, not just resolution:** the old rear art was
itself a diagonal action composition (the car drawn rolled off its contact
patch inside the file) — the root cause of the owner's Dec 20 tumbling-car
screenshot, which the old showroom's synthesized stops then smeared across
the dial. The replacement is the same car (green/black formula machine,
exposed engine, purple wheel centres, tall green wing) re-rendered PARKED
FLAT AND LEVEL from the rear 3/4; its camera sits lower than the old
top-down diagonal because a level rear 3/4 is what a turntable needs.
Verified flat in stops/indyapex-180.png.

Fidelity notes (honest): each generation was compared against its reference
before acceptance — same vehicle, livery, angle, geometry class in all 13.
Panel-level micro-detail differs (inherent to the method; the same property
the owner accepted on K's femto portrait). Two noted micro-differences:
the Maglev rear generation's dorsal fin reads slightly larger; the jeskov4e
and p1 generations carry illegible micro-marks on brake calipers / wheel
centres (texture, not readable scripts — no real brand text anywhere).
Cutout edges on the new sprites are cleaner than the originals (the old
sprites carried green/white keying fringe; rembg isnet cuts replaced it).

## Remainder

215 shortfall assets remain QUEUED-REGEN in ranked order in
shortfall-table.csv, with exact per-asset briefs in REGEN-BRIEFS.md.
The generator (down at 23:26–23:29 MST) recovered and ran clean for all
13 upgrades in this pass.
