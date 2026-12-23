# PWA / BRANDING AUDIT — Dec 20, 2026 (read-only)

State of the live tree (worktree spool-club-v9845, HEAD = v9872) before
the 4K branding pass. Nothing in the game tree was changed by this audit.

## Manifest — `manifest.webmanifest` (site root)

- name: "Spool Club — Arcade Drag Racing" · short_name: "Spool Club"
- description: "Chrome SPOOL, turbocharger O's, pink CLUB: arcade drag
  racing at the night meet…"
- start_url `./?source=pwa` · scope `./` · display `standalone`
- background_color `#12041f` · theme_color `#12041f`
- orientation `any` · categories games/entertainment/sports
- shortcuts: Race now / Daily Drop / Garage
- screenshots: 6 × 1920×1080 PNG under `screenshots/`
- icons (12 entries, all `icons/*.png`):
  any-purpose 48/72/96/128/144/152/192/256/384/512 +
  maskable 192/512

## HTML wiring

- `index.html`: `<meta name="theme-color" content="#12041f">`,
  `<link rel="manifest" href="manifest.webmanifest">`,
  `<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">`,
  favicon `<link rel="icon" sizes="192x192" href="icons/icon-192.png">`
- `join.html`, `watch.html`, `trailer.html`, `privacy.html`,
  `terms.html`: favicon = `icons/icon-192.png` (same single file).

## Service worker — `sw.js`

- CACHE name `spoolclub-v9872` (bumped per ship).
- SHELL precache includes `./manifest.webmanifest`,
  `./icons/icon-192.png`, `./icons/icon-512.png`,
  `./icons/maskable-512.png`, `./icons/icon-144.png`,
  `./art/logo-primary-alpha.webp`. Other icon sizes are media-class
  (cache-first + stale-while-revalidate).

## Current icon artwork — what the PWA actually shows today

Every current icon is the **logo lockup on a plain near-black field**:
`art/logo-primary-alpha.webp` composited centered over flat dark
(≈#0a0a12), no scene, no backdrop. Verified visually on icon-512.png.

| file | size | bytes | note |
|---|---|---|---|
| icons/icon-48.png | 48×48 | 2,669 | |
| icons/icon-72.png | 72×72 | 5,427 | |
| icons/icon-96.png | 96×96 | 9,226 | |
| icons/icon-128.png | 128×128 | 15,213 | |
| icons/icon-144.png | 144×144 | 18,952 | precached in SHELL |
| icons/icon-152.png | 152×152 | 20,704 | |
| icons/icon-180.png | 180×180 | 28,127 | byte-identical to apple-touch-icon |
| icons/apple-touch-icon.png | 180×180 | 28,127 | md5 89085272… = icon-180 |
| icons/icon-192.png | 192×192 | 31,947 | favicon for all pages |
| icons/icon-256.png | 256×256 | 53,028 | |
| icons/icon-300.png | 300×300 | 70,778 | not referenced by manifest |
| icons/icon-384.png | 384×384 | 109,398 | |
| icons/icon-512.png | 512×512 | 180,454 | precached in SHELL |
| icons/maskable-192.png | 192×192 | 22,964 | extra padding vs icon-192 |
| icons/maskable-512.png | 512×512 | 132,509 | precached in SHELL |
| icons/store-tile-310.png | 310×310 | 72,197 | store asset, not PWA |
| icons/store-wide-620x300.png | 620×300 | 204,463 | store asset, not PWA |

## The logo asset (LOGO LAW reference)

- Canonical asset: `art/logo-primary-alpha.webp` — 1200×640 RGBA WebP,
  alpha content bbox (20,21)–(1178,618) = **1158×597 content px**.
  `brand/spool-club-logo-primary.webp` is byte-identical
  (md5 1c30b053ef34034a31d3414ccfa5b941, both).
- Owner source: `~/workspace/user/files/image_0_6_20zi.jpg` —
  1264×1008 JPEG poster; the lockup spans ≈1100×530 real px in it.
  Per the Dec 20 env audit, the current asset already sits AT the
  source's real fidelity (≥2.3× headroom at its largest in-game
  display). It is never regenerated or redrawn; this pass only
  composites it, pixel-true.

## What this pass built (owner correction, Dec 20 02:59 MST)

The original brief's backdrop composition was SUPERSEDED by the
owner's correction: "The graphic itself must become femto 4k native,
no background." The staged night-meet backdrop was NOT used. The
deliverable is the logo graphic itself, regenerated K-method from the
key art at generator maximum and extracted to true transparency:

- `marketing/branding/logo-femto-4k.png` / `.webp` — **2944×1520**
  RGBA (4.47M generator px; the old asset's content was 1158×597, so
  the lockup now carries ≈2.5× the linear resolution). Alpha built by
  unmultiply-from-black (the exact inverse of the black-born art;
  rembg/isnet was tried and rejected — it hazed the glow, mean
  alpha 127 with only 16k opaque px). Verified over dark #12041f,
  white, and magenta: no baked-in box, no dark fringe, glow intact.
- `marketing/branding/icons/` — the full PWA icon set derived from
  the graphic alone, transparent padding, no background fill
  (see PWA-SWAP.md).
