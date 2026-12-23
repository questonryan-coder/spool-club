# PWA SWAP — integration instructions (for the integrating ship)

Staged Dec 20, 2026 under the owner's order: "4k the branding and
then change the pwa image to it" + correction "The graphic itself
must become femto 4k native, no background."

Everything below is mechanical. All staged files live in
`marketing/branding/`. NO manifest or HTML edits are required — the
new icons carry the same filenames, sizes, and purposes as the old
ones; the swap is a file replacement plus the ship's routine
service-worker cache bump.

## The new brand graphic (staging record)

- `marketing/branding/logo-femto-4k.png` — 2944×1520 RGBA, 4,718,151 B
- `marketing/branding/logo-femto-4k.webp` — 2944×1520 RGBA lossless,
  4,007,650 B
- K-method regeneration of the canonical lockup (chrome SPOOL, twin
  turbos as the O's, pink CLUB, "★ ARCADE DRAG RACING ★"), verified
  at 1:1 against the source; alpha by unmultiply-from-black,
  verified over dark/white/magenta (proofs in
  `marketing/branding/scratch/proof-*`).

## Step 1 — replace the icon files (copy over, same paths)

Copy from `marketing/branding/icons/` into `icons/`:

| staged file | → destination | size |
|---|---|---|
| icon-48.png | icons/icon-48.png | 48×48 |
| icon-72.png | icons/icon-72.png | 72×72 |
| icon-96.png | icons/icon-96.png | 96×96 |
| icon-128.png | icons/icon-128.png | 128×128 |
| icon-144.png | icons/icon-144.png | 144×144 |
| icon-152.png | icons/icon-152.png | 152×152 |
| icon-180.png | icons/icon-180.png | 180×180 |
| icon-192.png | icons/icon-192.png | 192×192 |
| icon-256.png | icons/icon-256.png | 256×256 |
| icon-384.png | icons/icon-384.png | 384×384 |
| icon-512.png | icons/icon-512.png | 512×512 |
| maskable-192.png | icons/maskable-192.png | 192×192 |
| maskable-512.png | icons/maskable-512.png | 512×512 |
| apple-touch-icon.png | icons/apple-touch-icon.png | 180×180 |

All icons: the femto-4K graphic alone on TRANSPARENT padding — no
background fill, per the owner's ruling; the manifest's
`background_color: #12041f` (already set) is the backdrop the OS
composites over. The graphic is placed so its corners sit on the
maskable safe circle (Ø 80% of the icon): at 1024-master scale the
graphic is 727×375 centered — maskable cropping can never clip a
letterform. `maskable-*` and `icon-*` are the same artwork for this
reason. `icons/icon-master-1024.png` is the derivation master —
keep it in marketing/branding/, do NOT copy it into the game tree.

Untouched on purpose: `icons/icon-300.png` (not referenced by the
manifest), `icons/store-tile-310.png`, `icons/store-wide-620x300.png`
(store-listing assets, not PWA).

## Step 2 — manifest.webmanifest: NO CHANGES

Names, short_name, colors (`#12041f` / `#12041f`), start_url, scope,
display, shortcuts, screenshots, and all 12 icon entries (src /
sizes / type / purpose) remain exactly correct for the new files.

## Step 3 — index.html and sibling pages: NO CHANGES

`apple-touch-icon` → `icons/apple-touch-icon.png` and the favicon
`icons/icon-192.png` references (index, join, watch, trailer,
privacy, terms) all point at files replaced in Step 1.

## Step 4 — service worker: the ship's routine cache bump does it

`sw.js` precaches `./icons/icon-192.png`, `./icons/icon-512.png`,
`./icons/maskable-512.png`, `./icons/icon-144.png` and
`./manifest.webmanifest` in SHELL, and icons are cache-first media.
The integrating ship's normal `CACHE` version bump
('spoolclub-v9872' → the ship's version) forces the new icons into
the precache; other sizes refresh via stale-while-revalidate.
No sw.js edit beyond the version bump the ship already makes.

## Old icon disposition

Overwritten in place by Step 1 — no orphans, no renames, no stale
references. The outgoing artwork (lockup on flat near-black) exists
only in git history after the swap.

## NOT part of this swap (flagged, needs its own owner call)

Replacing the in-game logo asset `art/logo-primary-alpha.webp`
(and its byte-twin `brand/spool-club-logo-primary.webp`) with
`logo-femto-4k` is a separate decision: that asset feeds logo.js,
attract, panel, and bracket surfaces, and diag tests assert the two
files' byte-identity and its presence across pages. The PWA swap
above stands on its own without it.
