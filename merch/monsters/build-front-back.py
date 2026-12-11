#!/usr/bin/env python3
"""Monster tee front/back builder. Front = ESRGAN band on transparent
4500x5400 canvas (Fourthwall tee print area). Back = transparent spec
sheet matching car-tee pattern, specs verbatim from cars.js MONSTERS."""
import os
from PIL import Image, ImageDraw, ImageFont

DIR = os.path.dirname(os.path.abspath(__file__))
W, H = 4500, 5400
GOLD = (212, 175, 55, 255)
WHITE = (245, 245, 245, 255)
GRAY = (190, 190, 190, 255)
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

# id, band file, name lines, years, hp, tq, zero, top, et, trap, engine, tag
M = [
 ("zr1x", "zr1x-tee.png", ["CORVETTE", "ZR1X V4-E"], "2026 CONCEPT · MONSTER KING",
  "2,000", "1,650", "1.42s", "250", "7.85s", "182",
  "LT7 5.5L TWIN-TURBO V8 + DUAL AXIAL-FLUX HUB ARRAYS", "MONSTER CLASS"),
 ("jesko", "jesko-tee.png", ["JESKO", "ABSOLUT V4-E"], "2026 CONCEPT",
  "1,600", "1,106", "1.35s", "315", "7.42s", "198",
  "5.0L TWIN-TURBO V8 ENDURANCE-HYBRID AWD", "MONSTER CLASS"),
 ("hazard", "hazard-tee.png", ["HONDA CR-X", "'HAZARD'"], "CONCEPT BUILD",
  "2,000", "1,400", "1.9s", "205", "8.1s", "172",
  "TURBO K-SERIES, HOOD-EXIT EVERYTHING", "MONSTER CLASS"),
 ("phantom", "phantom-tee.png", ["PHANTOM", "STRIKE"], "CONCEPT BUILD",
  "1,350", "885", "1.8s", "280", "8.3s", "168",
  "4.0L TWIN-TURBO HYBRID V8", "MONSTER CLASS"),
 ("crx", "crx-tee.png", ["HONDA CR-X", "CARBON DRAG"], "CONCEPT BUILD",
  "1,150", "980", "2.0s", "198", "8.4s", "165",
  "METHANOL TURBO K-SERIES, FULL CARBON SHELL", "MONSTER CLASS"),
]

def font(path, size):
    return ImageFont.truetype(path, size)

def tracked(d, cx, y, text, f, fill, track=0):
    widths = [d.textlength(c, font=f) for c in text]
    total = sum(widths) + track * (len(text) - 1)
    x = cx - total / 2
    for c, w in zip(text, widths):
        d.text((x, y), c, font=f, fill=fill)
        x += w + track
    return f.size

def fit_font(d, text, path, max_w, start, track=0):
    s = start
    while s > 40:
        f = font(path, s)
        w = sum(d.textlength(c, font=f) for c in text) + track * (len(text) - 1)
        if w <= max_w:
            return f
        s -= 20
    return font(path, s)

for (mid, band, names, years, hp, tq, zero, top, et, trap, engine, tag) in M:
    # FRONT
    src = Image.open(os.path.join(DIR, band)).convert("RGB")
    scale = W / src.width
    bh = round(src.height * scale)
    band_img = src.resize((W, bh), Image.LANCZOS)
    front = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    front.paste(band_img, (0, max(600, (H - bh) // 2 - 500)))
    front.save(os.path.join(DIR, f"{mid}-front.png"))

    # BACK
    back = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(back)
    cx, y = W // 2, 700
    for line in names:
        f = fit_font(d, line, BOLD, 4000, 560, track=10)
        y += tracked(d, cx, y, line, f, WHITE, track=10) + 30
    y += 40
    f = fit_font(d, years, BOLD, 3800, 200, track=14)
    y += tracked(d, cx, y, years, f, GOLD, track=14) + 90
    d.rectangle([cx - 1500, y, cx + 1500, y + 14], fill=GOLD)
    y += 160
    specs = [("HORSEPOWER", hp + " HP"), ("TORQUE", tq + " LB-FT"),
             ("0-60 MPH", zero), ("TOP SPEED", top + " MPH"),
             ("QUARTER MILE", et), ("TRAP SPEED", trap + " MPH")]
    for label, val in specs:
        fl = font(BOLD, 150)
        fv = font(BOLD, 230)
        d.text((cx - 1500, y + 55), label, font=fl, fill=GRAY)
        vw = d.textlength(val, font=fv)
        d.text((cx + 1500 - vw, y), val, font=fv, fill=WHITE)
        y += 330
    y += 60
    d.rectangle([cx - 1500, y, cx + 1500, y + 14], fill=GOLD)
    y += 130
    f = fit_font(d, engine, BOLD, 4000, 165, track=6)
    y += tracked(d, cx, y, engine, f, WHITE, track=6) + 70
    f = font(BOLD, 190)
    y += tracked(d, cx, y, tag, f, GOLD, track=40) + 60
    f = font(BOLD, 150)
    tracked(d, cx, y, "SPOOL CLUB", f, WHITE, track=30)
    back.save(os.path.join(DIR, f"{mid}-back.png"))
    print(mid, "front band", src.size, "->", (W, bh), "| back done, content ends y=", y)
print("OK")
