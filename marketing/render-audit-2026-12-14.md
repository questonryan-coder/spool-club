# Spool Club render audit — 2026-12-14 (v128)

Owner report: laptop, some parts render really well, others not.
Method: code + asset audit (headless Chrome policy-blocked on VM, no screenshots).

## Per-surface findings → fixes
- **Layout (laptop/desktop): BAD.** `.wrap` max-width 560px at every size — whole game was a phone column on a laptop. → 920px ≥900px viewport, 1060px ≥1400px; garage/vault 3→4 cols, specs 4 cols, trophy 3 cols, top-3 merch img 104→190px.
- **Card art (drop/bonus/dossier/modal): CROPPED.** Source art is 3:2 (38× 1920×1280, 33× 1200×800 bikes) displayed 16:9 cover — top/bottom sliced. → aspect-ratio 3/2, object-position center 42%. Display ~876px vs 1200–1920px source = downscale, sharp.
- **Garage/vault mini thumbs: BAD.** Fixed 64px height cover strip — severe crop. → full 3:2 thumbs.
- **Race scene (normal + fullscreen): BAD at height.** All scene art hard-coded to 198px stage (sky 86, asphalt 89, dashes 140, edge 186); fullscreen 60vh stretched empty asphalt, cars stayed 216/184px, lanes split apart. → logical-stage scaling: whole composition scales by H/198, cars/sky/lanes grow together; desktop scene 300–380px; nameplate positioning mirrors scale. Canvas smoothing quality high; DPR cap 2 kept.
- **Intro video: BLURRY on laptop.** intro.mp4 is 960×540 stretched cover across full screen. → desktop: capped min(92vw,1180px), contain, hero.jpg backdrop. Phone unchanged.
- **Attract: SOFT.** Cars drawn up to 460px from 620px-native side art on DPR-2 canvas. → cap 420px, smoothing high, QR pixelated rendering.
- **TV/Xbox mode: UPSCALED.** `.xb-tv .wrap` max-width none → art stretched full 1920/4K. → cap 1280px (1600px ≥1900px).
- **Hero art: OK.** 1920×1280, now locked 3:2 cover.
- **Side/cut art: OK-ish.** 620px wide transparent PNGs, no exact duplicates; hue-variant siblings remain (known). In scaled scene car displays ~335px desktop / ~590px fullscreen — near 1:1, soft on retina fullscreen. Real fix = regenerate side art ≥1240px (future art pass, not fake upscale).
- **JPEG quality:** lowest ~0.55 bpp (needle-class bike art) — acceptable, no re-encode (would not add detail).
- **Merch top-3:** 520px sources, now displayed ~280px wide desktop — sharp. Shirt-image≠actual-shirt defect unchanged, still do-not-promote.

## Honest gaps
- No visual playtest (Chrome policy-blocked); owner laptop verdict owed.
- Side art 620px is the fullscreen sharpness ceiling until regenerated at 2x.
- Pre-existing diag failures (test-drag-v6, test-drops-v36, test-monsters-v38/v39 roster harness; test-share stale SW assert) fail identically on HEAD — not this pass.
