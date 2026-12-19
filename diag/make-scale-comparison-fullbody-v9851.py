#!/usr/bin/env python3
"""v9851 scale-comparison plate, FULL-BODY edition (owner Dec 19, 01:13 MST:
"I need full body forms").

Same plate as diag/make-scale-comparison-v9851.py — same canvas, truck,
scale math, captions — but the cast figures are the full-body cast art
(art/crew-fullbody/<name>-fullbody.png: each character's own crew portrait
extended to a full body by generation, then isnet-matted) standing on the
ground line: feet at ground_y, crown at stature * UM above it — the same
per-character crown units as the bust plate.

Scale (the game's own math, landscape reference _baseW = 208u):
  - Crush King: disp = 5.2/4.6 = 1.1304 -> w = 235.1u; h = 145.8u.
  - Cast at the crowd fence plane: uM = (208/4.6) * 0.886 = 40.06 u/m.
Render resolution: 5 px per game unit.

Also exports a clean lineup: the six full bodies in a row on the plate's
dark background, ground-aligned, heights relative to each other true.
"""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROOF = ROOT / "marketing" / "proof-v9851"
OUT = PROOF / "04-scale-comparison-fullbody.png"
LINEUP_OUT = PROOF / "05-cast-lineup-fullbody.png"
S = 5  # px per game unit
UM = (208 / 4.6) * 0.886  # fence-plane units per metre

CAST = [  # name, stature m, matte file (plate order)
    ("NEALON", 1.83, "nealon-fullbody.png"),
    ("MIA", 1.68, "mia-fullbody.png"),
    ("DEX", 1.76, "dex-fullbody.png"),
    ("QUESTON", 1.88, "queston-fullbody.png"),
    ("ZEKE", 1.78, "zeke-fullbody.png"),
    ("RICKY", 1.80, "ricky-fullbody.png"),
]

CK_W_U = 208 * (5.2 / 4.6)            # 235.1 u
CK_H_U = min(CK_W_U * (346 / 700) * 1.3, CK_W_U * 0.62)  # 145.8 u

W, H = 1720, 1080
BG = (5, 7, 13)
GOLD = (245, 184, 65)
WHITE = (240, 244, 250)
GREY = (147, 165, 196)

def font(size, bold=False):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    for base in ("/usr/share/fonts/truetype/dejavu/", "/usr/share/fonts/"):
        p = Path(base) / name
        if p.exists():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()

def load_matte(fn):
    return Image.open(ROOT / "art" / "crew-fullbody" / fn).convert("RGBA")

def shadow(img, cx, ground_y, w):
    sh = Image.new("RGBA", (w, 26), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sd.ellipse([0, 0, w, 26], fill=(0, 0, 0, 150))
    sh = sh.filter(ImageFilter.GaussianBlur(6))
    img.paste(sh, (cx - w // 2, ground_y - 8), sh)

# ---------------------------------------------------------------- plate
img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img, "RGBA")

d.text((36, 30), "CAST vs CRUSH KING — actual game art at true scale", font=font(40), fill=GOLD)
d.text((36, 84), "Comparison plate built from the game's real sprites and cast art — not a gameplay capture.",
       font=font(23), fill=GREY)

ground_y = 128 + int(CK_H_U * S)
truck_w = int(CK_W_U * S)
truck_h = int(CK_H_U * S)
truck_x = (W - truck_w) // 2
truck_y = ground_y - truck_h

ck = Image.open(ROOT / "art" / "cut" / "crushking.webp").convert("RGBA")
ck = ck.resize((truck_w, truck_h), Image.LANCZOS)
img.paste(ck, (truck_x, truck_y), ck)
d = ImageDraw.Draw(img, "RGBA")

d.line([(0, ground_y), (W, ground_y)], fill=GOLD, width=4)

fracs = [0.09, 0.26, 0.43, 0.60, 0.77, 0.93]
for (name, st, fn), fx in zip(CAST, fracs):
    cx = truck_x + int(fx * truck_w)
    crown_u = st * UM
    fh = int(crown_u * S)                      # full body height on plate
    matte = load_matte(fn)
    fw = int(fh * matte.width / matte.height)
    matte = matte.resize((fw, fh), Image.LANCZOS)
    shadow(img, cx, ground_y, max(120, int(fw * 0.9)))
    img.paste(matte, (cx - fw // 2, ground_y - fh), matte)
    d = ImageDraw.Draw(img, "RGBA")
    nf, cf = font(29, bold=True), font(20)
    d.text((cx, ground_y + 24), name, font=nf, fill=WHITE, anchor="ma")
    d.text((cx, ground_y + 62), f"real {st:.2f} m", font=cf, fill=GREY, anchor="ma")
    d.text((cx, ground_y + 88), f"crown {crown_u:.1f} units", font=cf, fill=GREY, anchor="ma")

d.text((W // 2, ground_y + 132),
       f"CRUSH KING — real 5.2 m long · on screen {CK_W_U:.0f} units wide · {CK_H_U:.0f} units tall",
       font=font(25, bold=True), fill=WHITE, anchor="ma")
d.text((W // 2, ground_y + 168),
       "Cast figures are full-body cast art at true stature height: feet on the ground line, crowns at the units shown.",
       font=font(20), fill=GREY, anchor="ma")

OUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUT)
print("wrote", OUT, img.size)

# ---------------------------------------------------------------- lineup
PXM = 460  # px per metre
GAP = 70
TOP = 60
BOT = 46
figs = []
for name, st, fn in CAST:
    m = load_matte(fn)
    fh = int(st * PXM)
    fw = int(fh * m.width / m.height)
    figs.append((name, m.resize((fw, fh), Image.LANCZOS)))
LW = sum(f.width for _, f in figs) + GAP * (len(figs) + 1)
LH = TOP + max(f.height for _, f in figs) + BOT
line = Image.new("RGB", (LW, LH), BG)
ground = TOP + max(f.height for _, f in figs)
x = GAP
for name, f in figs:
    cx = x + f.width // 2
    shadow(line, cx, ground, max(120, int(f.width * 0.9)))
    line.paste(f, (x, ground - f.height), f)
    x += f.width + GAP
ld = ImageDraw.Draw(line, "RGBA")
ld.line([(0, ground), (LW, ground)], fill=GOLD, width=3)
line.save(LINEUP_OUT)
print("wrote", LINEUP_OUT, line.size)
print(f"uM={UM:.2f}  CK {CK_W_U:.1f}x{CK_H_U:.1f}u  crowns:",
      {n: round(st * UM, 1) for n, st, _ in CAST})
