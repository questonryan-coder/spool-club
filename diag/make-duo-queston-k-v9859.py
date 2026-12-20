#!/usr/bin/env python3
"""QUESTON & K — TRUE-SCALE DUO (owner request, Dec 19, 2026).

Queston's existing full-body beside K's new flagger full-body (her face now
derived from the romance-cover heroine — art/crew/k.webp portrait +
diag/make-k-fullbody-v9859.py matte of the new flagger raw), on the
scale-lineup language of diag/make-cast-lineup-all-8-v9859.py: near-black
navy BG, one gold ground line, name + height labels, small title
"QUESTON & K".

TRUE SCALE from ONE constant S (px/m): Queston 1.88 m, K 1.52 m. Each matte
is cropped to its exact alpha>40 bbox and scaled so bbox height =
round(metres * S). The script re-opens the saved PNG and re-measures each
figure inside its own cell, printing measured vs target.

Output: marketing/proof-v9859/queston-and-k-duo.png (2200x1440)
"""
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "marketing" / "proof-v9859" / "queston-and-k-duo.png"

BG = (5, 7, 13)
GOLD = (245, 184, 65)
WHITE = (240, 244, 250)
GREY = (147, 165, 196)

CAST = [  # label, height m, matte file
    ("QUESTON", 1.88, "queston-fullbody.png"),
    ("K",       1.52, "k-fullbody.png"),
]

W, H = 2200, 1440
MX = 56
TITLE_H = 108
GROUND_Y = H - 168
MAXFIG_H = GROUND_Y - TITLE_H - 26

def font(size, bold=True):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}", size)

def load_bbox(fn):
    im = Image.open(ROOT / "art" / "crew-fullbody" / fn).convert("RGBA")
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 40)
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

sprites = [(n, m, load_bbox(fn)) for n, m, fn in CAST]

name_f, sub_f = font(40), font(31, bold=False)
probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
label_w = [max(probe.textlength(n, font=name_f),
               probe.textlength(f"{m:.2f} m", font=sub_f)) for n, m, _ in CAST]

def total_w(S):
    cells = []
    for (n, m, sp), lw in zip(sprites, label_w):
        tw = round(sp.width * (m * S) / sp.height)
        cells.append(max(tw, lw))
    return sum(cells) + 120 * (len(cells) - 1), cells

S = MAXFIG_H / max(m for _, m, _ in CAST)
while total_w(S)[0] > W - 2 * MX:
    S -= 1.0
S = float(int(S))
tw_total, cells = total_w(S)
print(f"S = {S:.1f} px/m   total width {tw_total:.0f} of {W - 2 * MX}")

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img, "RGBA")
tf = font(46)
title = "QUESTON & K"
tw = d.textlength(title, font=tf)
d.text(((W - tw) / 2, 30), title, font=tf, fill=WHITE)
d.line([(0, GROUND_Y), (W, GROUND_Y)], fill=GOLD, width=5)

placed = []
x = MX + (W - 2 * MX - tw_total) / 2
for (n, m, sp), cw in zip(sprites, cells):
    th = round(m * S)
    sw = round(sp.width * th / sp.height)
    spr = sp.resize((sw, th), Image.LANCZOS)
    ax = round(x + (cw - sw) / 2)
    img.paste(spr, (ax, GROUND_Y - th), spr)
    placed.append((n, m, round(x), round(x + cw), th))
    x += cw + 120

d = ImageDraw.Draw(img, "RGBA")
for n, m, cx0, cx1, th in placed:
    c = (cx0 + cx1) / 2
    tw = d.textlength(n, font=name_f)
    d.text((c - tw / 2, GROUND_Y + 16), n, font=name_f, fill=WHITE)
    sub = f"{m:.2f} m"
    tw = d.textlength(sub, font=sub_f)
    d.text((c - tw / 2, GROUND_Y + 68), sub, font=sub_f, fill=GREY)

OUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUT)
print("saved", OUT, img.size)

# --- verify on the saved file -------------------------------------------
chk = np.asarray(Image.open(OUT).convert("RGB")).astype(int)
bg = np.array(BG)
diff = np.abs(chk - bg).sum(axis=2) > 24
for n, m, cx0, cx1, th in placed:
    cell = diff[TITLE_H:GROUND_Y, cx0:cx1]
    rows = np.where(cell.any(axis=1))[0]
    measured = rows.max() - rows.min() + 1 if len(rows) else 0
    print(f"{n}: target {th}px  measured {measured}px  delta {measured - th:+d}")
