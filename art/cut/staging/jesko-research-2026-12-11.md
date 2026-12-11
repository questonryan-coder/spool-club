# Jesko Absolut V4 — research-grounded fix (2026-12-11)

Owner: "The jesko still might need some work, go research a bit." ZR1X/other monsters untouched.

## Research facts (Koenigsegg official + Wikipedia, via parent brief)
- Jesko Absolut = low-drag variant: NO rear wing (Attack's boomerang wing removed).
- TWIN rear hood fins (F-15 twin stabilizers) for high-speed stability.
- Elongated long tail (+85 mm): length 4,845 mm, height 1,210 mm → length:height ≈ 4.0:1; wheelbase 2,700 mm = 55.7% of length.
- Dished/removable rear wheel covers; streamlined front splitter winglets; smoother front louvers.
- Seamless fighter-jet surfaces; removable hardtop canopy; 20" front / 21" rear wheels; 1,600 hp on E85.
- Game car: Jesko Absolut V4-E monster (5.0L TT hybrid AWD, cars.js) — monster mods on Absolut base.
Sources: koenigsegg.com (Jesko Absolut), en.wikipedia.org/wiki/Koenigsegg_Jesko.

## Defects found in v3 (cutout + staging v3 + tee front v3)
1. Giant flat black polygon slab over the roof (painted canopy/fin completion) — read as a hat, not a canopy or fins.
2. Single dorsal fin/slab instead of twin rear hood fins.
3. Canopy/glass shape wrong: flat black hole, no curved hardtop glass.
4. Proportions: car bbox ratio 3.24:1 vs real Absolut 4.0:1 — too tall/short, tail not elongated.
5. Wheels equal size; rear dished cover weak.
6. Nose/splitter too aggressive (Attack-like) vs Absolut streamlined splitter winglets.

## V4 fixes
- Body rebuilt (image edit, 3 passes): slab removed; twin slim vertical rear fins, low + swept, near fin full / far fin hinted offset, tips near roofline; no rear wing; long tapered tail; low smooth hardtop canopy with curved glass; seamless carbon; smooth nose/splitter; rear wheel larger with dished aero cover, front open 5-spoke; purple/orange monster underglow kept.
- Body ratio 3.84:1 (2576×670) — close to real 4.0:1 within the 620px scale band; game cutout car 600px wide on 620 canvas, nose-right, scale-checked beside ZR1X at 216px render.
- Updated: art/cut/jeskov4e.png (deployed, SW/cache v101), staging v4, tee front v4 + mockup staged.
- Honest limit: fins read slightly more swept/horizontal in pure side profile than the real car's; body is a spec-true interpretation, not source pixels.
