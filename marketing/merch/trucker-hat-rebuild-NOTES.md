# TRUCKER HAT FRONT — FULL-QUALITY REBUILD · Dec 26, 2026

Owner, on the live Fourthwall mockup: "The hat needs work." Artwork only — no listing changed; the swap happens after the owner sees this art.

## What the old file was

- **File:** `~/workspace/spool-club/marketing/merch-redo-fix-2026-12-22/files/trucker-hat-front.png` (the Dec 22 fix pack; same composition as the live product: wordmark hero + checker band + "EST. 2026").
- **Size:** 2400×1350 RGBA.
- **Root-cause defect:** per the Dec 22 pack's own AUDIT.md, the logo in that file was sourced from the legacy `spool-club/art/logo-primary-alpha.webp` master at **1200×640 native** and placed at ~1820 px wide via Lanczos upscale + unsharp. That upscale is exactly what the live mockup shows: speckled/dithered noise inside the twin turbos, torn fringed edges on the graffiti splashes, muddy color. The checker band and EST line were also carried at that scale, so the whole stack read soft and tacked-on.
- Same defect class as the Dec 22 pack's other pieces — they all share the 1200 px master note. The hat is the first rebuilt from the full-res master.

## What the new file is

- **Design:** `trucker-hat-front-rebuilt.png` — **3400×2089 RGBA, transparent background.**
  - **Logo:** the canonical master `marketing/branding/logo-femto-4k.png` (2944×1520 RGBA), trimmed to its content bbox (2829×1443) and pasted at **native resolution — zero resampling, zero upscale**. Full saturation, clean alpha, no speckle, no fringe.
  - **Checker stripe:** redrawn vector-crisp — 47×2 checks of exactly 60×60 px (2820 px wide, spanning the logo's width, centered), drawn on a 3× supersampled layer.
  - **"EST. 2026":** re-typeset DejaVu Sans Bold, letterspaced (34 px tracking), centered under the stripe, gold **#F5B841** (sampled from the old file's EST gold), flanked by matching gold rules.
  - Composition kept from the Dec 22 design (logo dominant, checker, EST line) — executed as one designed unit sized for a trucker-hat front panel.
- **Proof:** `trucker-hat-front-rebuilt-PROOF.png` (1900×1560) — the design composited on a black front-panel swatch with soft curve shading, labeled as a proof. It is **not** a store mockup.
- **Build script:** `build_hat_rebuild.py` (same folder) — rerunnable.

## QA

- Proof eyeballed: logo crisp at full size, turbos clean (100% crop checked against the old file's crop — the dither/speckle is gone), checker perfectly aligned, EST. 2026 exact, rules level.
- Text verified: SPOOL CLUB / ARCADE DRAG RACING (in the master art), EST. 2026 — no garbled letters.

## Remaining step (owner-gated, not done here)

Upload `trucker-hat-front-rebuilt.png` to the live Fourthwall Trucker Hat product and re-check the storefront mockup. Nothing on Fourthwall was touched by this pass.
