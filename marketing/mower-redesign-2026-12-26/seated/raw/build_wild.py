#!/usr/bin/env python3
"""Wild-variant plates: title the raw generations on black, same style."""
import json
from PIL import Image, ImageDraw, ImageFont

BASE = "/home/hatch/workspace/spool-club-v9845/marketing/mower-redesign-2026-12-26/seated"
RAW = BASE + "/raw"
F_TITLE = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 60)
F_SUB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 27)

VARIANTS = {
    "W1": ("APE LINE", "ape-line",
           "media-generation-edit-the-first-image-keep-the-0-8327628c-7fa2-40fd-9448-6b1d7aaf28a7.webp",
           "media-generation-edit-the-first-image-keep-the-0-482fa464-453d-4195-bc9d-7b1e1f09826e.webp"),
    "W2": ("SCOOP THRONE", "scoop-throne",
           "media-generation-edit-the-first-image-keep-the-0-45a728e6-c598-45eb-ac60-b0d04dfa38d4.webp",
           "media-generation-edit-the-first-image-keep-the-0-15cd104b-fb8a-4932-9f11-4d241ac59045.webp"),
}
HEAD = 165
for key, (name, slug, hero_fn, mach_fn) in VARIANTS.items():
    for hero, fn in ((True, hero_fn), (False, mach_fn)):
        im = Image.open(f"{RAW}/{fn}").convert("RGB")
        W, H = im.size
        canvas = Image.new("RGB", (W, H + HEAD), (0, 0, 0))
        canvas.paste(im, (0, HEAD))
        d = ImageDraw.Draw(canvas)
        d.text((40, 30), f"{key} \u2014 {name}", font=F_TITLE, fill=(255, 255, 255))
        d.text((42, 102), "MOW MONSTER \u00b7 NEON WORKS \u00b7 SEATED VARIANT \u00b7 SPOOL CLUB",
               font=F_SUB, fill=(170, 170, 170))
        out = f"{BASE}/variant-{key}-{slug}" + ("-hero.png" if hero else ".png")
        canvas.save(out)
        print("saved", out, canvas.size)

with open(f"{RAW}/measurements-seated.json") as f:
    meas = json.load(f)
meas["W1"] = {"tire_bottom": 996, "caster_bottom": 997, "caster_above_ground_px": -1.2, "tire_dia_norm": 419}
meas["W2"] = {"tire_bottom": 997, "caster_bottom": 997, "caster_above_ground_px": 0.0, "tire_dia_norm": 421}
with open(f"{RAW}/measurements-seated.json", "w") as f:
    json.dump(meas, f, indent=1)
print("measurements updated")
