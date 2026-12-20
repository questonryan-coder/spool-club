#!/usr/bin/env python3
"""v9872 — build K's in-game pose assets from the proven Phase-1 cutouts.

Source: marketing/4k-native/k-poses/k-<pose>-cut.png (1600x2848 RGBA),
registration REG copied verbatim from build-k-animation.py (the table
the owner-approved k-starting-line.mp4 was rendered with — body span
head->feet, flag pixels excluded, measured on the cutout alpha masks).

For each pose: crop to the alpha bbox, scale so the BODY SPAN is
1024 px (game draws her at ~60-70 logical px tall; with stage scale +
dpr the largest honest draw is ~350 device px — 1024 keeps 3x headroom
without shipping 8 MB masters), save as alpha webp.

Emits the JS registration table (per-pose, in OUTPUT pixels):
  w,h      — image size
  headY    — head-top row in the cropped image
  feetY    — feet-baseline row in the cropped image
  cx       — body-centre column in the cropped image
  span     — feetY-headY (== her 1.52 m at draw time)
The renderer scales by kh/span so her body is exactly HEIGHT_M metres
in every pose, feet on one baseline — the same law the mp4 proved.
"""
from PIL import Image
import os, json

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC = os.path.join(ROOT, "marketing", "4k-native", "k-poses")
OUT = os.path.join(ROOT, "art", "crew-crowd")
SPAN_OUT = 1024

REG = {  # (head_top_row, feet_bottom_row, body_centre_x) — source px
    "idle":     (269, 2827, 726),
    "stare":    (246, 2829, 795),
    "ready":    (660, 2833, 779),
    "wave":     (275, 2826, 721),
    "green":    (275, 2828, 652),
    "flourish": (497, 2832, 749),
    "thumb":    (260, 2839, 786),
}
POSES = ["idle", "stare", "ready", "wave", "green", "flourish", "thumb"]

table = {}
for pose in POSES:
    im = Image.open(os.path.join(SRC, f"k-{pose}-cut.png"))
    head, feet, cx = REG[pose]
    bbox = im.split()[3].getbbox()
    crop = im.crop(bbox)
    s = SPAN_OUT / (feet - head + 1)
    img = crop.resize((round(crop.width * s), round(crop.height * s)), Image.LANCZOS)
    out_path = os.path.join(OUT, f"k-pose-{pose}.webp")
    img.save(out_path, "WEBP", quality=90, method=6)
    table[pose] = {
        "w": img.width, "h": img.height,
        "headY": round((head - bbox[1]) * s, 1),
        "feetY": round((feet - bbox[1]) * s, 1),
        "cx": round((cx - bbox[0]) * s, 1),
        "span": round((feet - head + 1) * s, 1),
        "kb": round(os.path.getsize(out_path) / 1024),
    }
    print(pose, table[pose])

print("\nJS TABLE:")
print("var K_POSE_REG=" + json.dumps(table, separators=(",", ":")) + ";")
