# TRUCKER HAT FRONT — PALETTE BORDER · Dec 26, 2026

Owner, on the rebuilt design: "Much better and maybe even the border too" → border confirmed ("Add a border around the printed design") → palette call: "Maybe use the pallette for border." Artwork only — no listing changed; the Fourthwall swap follows the owner's look at the proof.

## The palette call

The frame is NOT gold/white. It runs in the **logo's own neon palette**, sampled directly from the canonical master `marketing/branding/logo-femto-4k.png` (median vivid color per hue band; electric blue / violet / green taken as nearest-vivid to their hue targets):

| Stop | Hex | Where it sits on the frame |
|---|---|---|
| Cyan | `#28D7FF` | top |
| Electric blue | `#0166FF` | upper right |
| Violet | `#A018FF` | right |
| Hot pink | `#FF0196` | lower right |
| Amber | `#FFA90A` | bottom |
| Yellow | `#FFD503` | lower left |
| Mint green | `#59FFB3` | left |

The colors are laid out as one **continuous angular gradient** flowing clockwise around the frame (interpolated stop-to-stop, closing the loop green→cyan across the upper left), so the border reads as a single intentional badge frame in the mark's own colors — it echoes the logo's neon edge-light instead of introducing a foreign color. Even-weighted everywhere; the frame serves the logo and never competes with it. (The design's own EST. gold `#F5B841` is untouched inside the stack; the frame's amber stop is the logo-sampled cousin of that gold.)

## Border spec

- **Form:** double-rule frame around the whole stack (logo + checker + EST. line).
  - Outer rule **18 px**, gap **16 px**, inner rule **6 px** (same gradient, thinner — a pinline echo).
  - **Margin:** 72 px of clear space between the inner rule and the design's widest/tallest elements, even on all four sides (measured from the design's content bbox, 2829×1850).
  - **Corners:** slightly rounded, 44 px outer radius — soft enough for a foam trucker panel, no flourishes, no extra text, no second logo.
  - 34 px of transparency outside the frame; the frame is part of the print file.
- **File:** `trucker-hat-front-bordered.png` — **3121×2142 RGBA, transparent background.**
- **Logo integrity:** the design content was cropped losslessly from `trucker-hat-front-rebuilt.png` and pasted 1:1 — verified pixel-identical to the rebuilt file (zero resampling of the logo; only the new frame layer was supersampled, 3×, for clean edges).
- **Proof:** `trucker-hat-front-bordered-PROOF.png` (1900×1560) — bordered design composited on a black front-panel swatch, same recipe as the rebuilt proof, labeled as a proof. It is **not** a store mockup.
- **Build script:** `build_hat_border.py` (same folder) — rerunnable; palette stops are declared at the top.

## Remaining step (owner-gated, not done here)

Upload `trucker-hat-front-bordered.png` to the live Fourthwall Trucker Hat product and re-check the storefront mockup. Nothing on Fourthwall was touched by this pass.
