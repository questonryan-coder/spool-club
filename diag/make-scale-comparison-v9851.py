#!/usr/bin/env python3
"""v9851 scale-comparison plate (owner Dec 18, 23:11 MST clarification).

NOT a gameplay capture: a comparison graphic in the approved scale-ladder
style, built ONLY from real game art at the game's exact rendered scale.

Scale derivation (the game's own math, landscape reference _baseW = 208u):
  - Crush King: disp = 5.2/4.6 = 1.1304 -> w = 208 * 1.1304 = 235.1u;
    h = min(w * (346/700) * SCALE_TRIM 1.3, w * tall cap 0.62) = 145.8u.
  - Cast at the crowd fence plane: uM = (208/4.6) * persp 0.886 = 40.06 u/m.
    Each figure's crown sits at stature * uM above the ground line; the
    existing crew-crowd bust matte fills the top `bust` fraction of that
    stature and fades out at its bottom — no bodies are fabricated (the
    source portraits are busts; in game the barrier/crowd eats the rest).
Render resolution: 5 px per game unit.
"""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "marketing" / "proof-v9851" / "03-scale-comparison.png"
S = 5  # px per game unit
UM = (208 / 4.6) * 0.886  # fence-plane units per metre

CAST = [  # name, stature m, bust fraction, matte file
    ("NEALON", 1.73, 0.54, "nealon.webp"),
    ("MIA", 1.68, 0.36, "mia.webp"),
    ("DEX", 1.76, 0.51, "dex.webp"),
    ("QUESTON", 1.83, 0.52, "queston.webp"),
    ("ZEKE", 1.78, 0.58, "zeke.webp"),
    ("RICKY", 1.80, 0.50, "ricky.webp"),
]

CK_W_U = 208 * (5.2 / 4.6)            # 235.1 u
CK_H_U = min(CK_W_U * (346 / 700) * 1.3, CK_W_U * 0.62)  # 145.8 u

W, H = 1720, 1080
BG = (5, 7, 13)
GOLD = (245, 184, 65)
WHITE = (240, 244, 250)
GREY = (147, 165, 196)

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img, "RGBA")

def font(size, bold=False):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    for base in ("/usr/share/fonts/truetype/dejavu/", "/usr/share/fonts/"):
        p = Path(base) / name
        if p.exists():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()

# Title block (scale-ladder style)
d.text((36, 30), "CAST vs CRUSH KING — actual game art at true scale", font=font(40), fill=GOLD)
d.text((36, 84), "Comparison plate built from the game's real sprites and crowd mattes — not a gameplay capture.",
       font=font(23), fill=GREY)

ground_y = 128 + int(CK_H_U * S)
truck_w = int(CK_W_U * S)
truck_h = int(CK_H_U * S)
truck_x = (W - truck_w) // 2
truck_y = ground_y - truck_h

# Truck (behind the cast)
ck = Image.open(ROOT / "art" / "cut" / "crushking.webp").convert("RGBA")
ck = ck.resize((truck_w, truck_h), Image.LANCZOS)
img.paste(ck, (truck_x, truck_y), ck)
d = ImageDraw.Draw(img, "RGBA")

# Gold ground line
d.line([(0, ground_y), (W, ground_y)], fill=GOLD, width=4)

# Cast row in front of the truck
fracs = [0.09, 0.26, 0.43, 0.60, 0.77, 0.93]
for (name, st, bust, fn), fx in zip(CAST, fracs):
    cx = truck_x + int(fx * truck_w)
    crown_u = st * UM
    bust_u = crown_u * bust
    matte = Image.open(ROOT / "art" / "crew-crowd" / fn).convert("RGBA")
    bh = int(bust_u * S)
    bw = int(bh * matte.width / matte.height)
    matte = matte.resize((bw, bh), Image.LANCZOS)
    # bottom fade (destination-out ramp over the lower 38%, as in game)
    alpha = matte.getchannel("A")
    fade = Image.new("L", (1, bh))
    for yy in range(bh):
        t = yy / max(1, bh - 1)
        k = 1.0 if t < 0.62 else max(0.0, 1.0 - (t - 0.62) / 0.38)
        fade.putpixel((0, yy), int(255 * k))
    fade = fade.resize((bw, bh))
    matte.putalpha(alpha.point(lambda a: a))  # keep source alpha
    from PIL import ImageChops
    matte.putalpha(ImageChops.multiply(alpha, fade))
    crown_y = ground_y - int(crown_u * S)
    img.paste(matte, (cx - bw // 2, crown_y), matte)
    # ground shadow anchoring the (unseen) feet
    sh = Image.new("RGBA", (140, 26), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sd.ellipse([0, 0, 140, 26], fill=(0, 0, 0, 150))
    sh = sh.filter(ImageFilter.GaussianBlur(6))
    img.paste(sh, (cx - 70, ground_y - 8), sh)
    d = ImageDraw.Draw(img, "RGBA")
    # captions
    nf, cf = font(29, bold=True), font(20)
    d.text((cx, ground_y + 24), name, font=nf, fill=WHITE, anchor="ma")
    d.text((cx, ground_y + 62), f"real {st:.2f} m", font=cf, fill=GREY, anchor="ma")
    d.text((cx, ground_y + 88), f"crown {crown_u:.1f} units", font=cf, fill=GREY, anchor="ma")

d.text((W // 2, ground_y + 132),
       f"CRUSH KING — real 5.2 m long · on screen {CK_W_U:.0f} units wide · {CK_H_U:.0f} units tall",
       font=font(25, bold=True), fill=WHITE, anchor="ma")
d.text((W // 2, ground_y + 168),
       "Cast figures are the game's crowd busts: crowns at true stature height, lower body behind the barrier in game — no bodies fabricated.",
       font=font(20), fill=GREY, anchor="ma")

OUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUT)
print("wrote", OUT, img.size)
print(f"uM={UM:.2f}  CK {CK_W_U:.1f}x{CK_H_U:.1f}u  crowns:",
      {n: round(st * UM, 1) for n, st, _, _ in CAST})
