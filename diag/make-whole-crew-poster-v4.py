#!/usr/bin/env python3
"""Whole-crew poster v4 — v3 + the fleet behind the crew (owner, Dec 19 2026:
"keep us this scale but put vehicles behind us").

IDENTICAL to v3 for the people: same 8 figures, same order (K between
Queston and Nealon, no KONG), same 540 px/m true scale, same gold ground
line, same ft/in labels, title and footer. The canvas widens (2800 -> 7900)
so the cars can stand at the SAME true scale without clipping — at
540 px/m a single 4.6 m car is ~2,480 px wide, wider than the whole v3
frame, so the frame grows; the people do not move a pixel relative to
each other.

Cars: the game's own side-profile cutouts (art/cut/<id>.webp), alpha-cropped
(>40, the house load_vehicle method from make-scale-poster-all-v9851.py),
scaled by REAL LENGTH from physics.js DIMS (the disp law: width = len x PPM),
wheels on the same ground line, graded a touch darker/cooler so the crew
stays in front. Fleet: Ford GT (4.76 m) left, Supra (4.52 m) centre,
McLaren P1 (4.58 m) right — blue / red / orange, all facing right as drawn.

The Needles (Sonic 16.5 m, Mach 17.5 m, Maglev 26.0 m) cannot stand in
this frame at true scale — the Maglev alone would need 14,040 px of
width. The longest machine that fits honestly is a production car.
"""
from PIL import Image, ImageDraw, ImageFont
import numpy as np

ROOT = "/home/hatch/workspace/spool-club-v9845"
PPM = 540
W, H = 7900, 1560
GROUND = 1330

CREW = [  # name, matte, height m, ft/in label — v3 order and values, unchanged
    ("MIA",       "mia-fullbody.png",     1.68, "5'6\""),
    ("DEX",       "dex-fullbody.png",     1.76, "5'9\""),
    ("ZEKE",      "zeke-fullbody.png",    1.78, "5'10\""),
    ("RICKY",     "ricky-fullbody.png",   1.80, "5'11\""),
    ("THE KEEPER", "keeper-fullbody.png", 2.03, "6'8\""),
    ("QUESTON",   "queston-fullbody.png", 1.88, "6'2\""),
    ("K",         "k-fullbody.png",       1.52, "5'0\""),
    ("NEALON",    "nealon-fullbody.png",  1.83, "6'0\""),
]
# id, DIMS len m (physics.js), display name
CARS = [("fordgt", 4.76), ("supra", 4.52), ("p1", 4.58)]
CAR_GAP = 90  # px between cars (~0.17 m of tarmac)

canvas = Image.new('RGB', (W, H), (7, 10, 22))
d = ImageDraw.Draw(canvas, 'RGBA')
for r in range(700, 0, -50):
    d.ellipse([W // 2 - r, GROUND - 560 - r // 3, W // 2 + r, GROUND - 560 + r // 3],
              fill=(18, 24, 44, 255))

# ---- the fleet, behind -------------------------------------------------
def load_car(cid):
    im = Image.open(f"{ROOT}/art/cut/{cid}.webp").convert("RGBA")
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 40)
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

def depth_grade(im):
    """A touch darker and cooler — the depth cue. Alpha untouched."""
    arr = np.asarray(im).astype(np.float32)
    arr[..., 0] *= 0.72
    arr[..., 1] *= 0.78
    arr[..., 2] *= 0.90
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")

cars = []
fleet_w = 0
for cid, len_m in CARS:
    im = load_car(cid)
    tw = round(len_m * PPM)
    im = im.resize((tw, round(im.height * tw / im.width)), Image.LANCZOS)
    cars.append((cid, len_m, depth_grade(im)))
    fleet_w += tw
fleet_w += CAR_GAP * (len(cars) - 1)
x = (W - fleet_w) // 2
for cid, len_m, im in cars:
    canvas.paste(im, (x, GROUND - im.height), im)
    print(f"car {cid}: len {len_m} m -> {im.width} px wide, {im.height} px tall "
          f"({im.height / PPM:.2f} m drawn height), x {x}..{x + im.width}")
    x += im.width + CAR_GAP

# ---- the crew, in front — v3 code verbatim ------------------------------
figs, total_w = [], 0
for name, fn, h, ft in CREW:
    im = Image.open(f'{ROOT}/art/crew-fullbody/{fn}').convert('RGBA')
    im = im.crop(im.getchannel('A').getbbox())
    th = round(h * PPM)
    im = im.resize((round(im.width * th / im.height), th), Image.LANCZOS)
    figs.append((name, ft, im)); total_w += im.width
gap = -int(total_w * 0.028)
total_w += gap * (len(figs) - 1)
x = (W - total_w) // 2
centres = []
for name, ft, im in figs:
    canvas.paste(im, (x, GROUND - im.height), im)
    centres.append((name, ft, x + im.width // 2))
    x += im.width + gap

d = ImageDraw.Draw(canvas, 'RGBA')
d.line([(50, GROUND), (W - 50, GROUND)], fill=(255, 210, 63), width=4)
def font(sz): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', sz)
d.text((W // 2, 40), 'SPOOL CLUB — THE WHOLE CREW', font=font(58), fill=(255, 210, 63), anchor='ma')
for name, ft, cx in centres:
    d.text((cx, GROUND + 26), name, font=font(30), fill=(230, 236, 245), anchor='ma')
    d.text((cx, GROUND + 66), ft, font=font(26), fill=(120, 200, 235), anchor='ma')
d.text((W // 2, H - 58), 'TRUE SCALE — EVERY FIGURE', font=font(26), fill=(150, 165, 190), anchor='ma')
out = f'{ROOT}/marketing/proof-v9859/whole-crew-poster-v4.png'
canvas.save(out)
print('saved', out, canvas.size)
