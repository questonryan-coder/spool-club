#!/usr/bin/env python3
"""Seated-variant plates: title the raw generations on black, concept-pass style.
Ground-line measurements (visual grounding on the machine plates, norm 0-1000,
image 2048x1216): tire bottom vs caster bottom per variant in measurements."""
import json
from PIL import Image, ImageDraw, ImageFont

BASE = "/home/hatch/workspace/spool-club-v9845/marketing/mower-redesign-2026-12-26/seated"
RAW = BASE + "/raw"
F_TITLE = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 60)
F_SUB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 27)

VARIANTS = {
    "S1": ("REAR SADDLE", "rear-saddle",
           "media-generation-edit-the-first-image-keep-the-0-2c40f8a8-87c8-42d6-a771-b7d08ae56a75.webp",
           "media-generation-edit-the-first-image-keep-the-0-e0178271-302b-4b49-a74c-c190d47143a3.webp"),
    "S2": ("COCKPIT", "cockpit",
           "media-generation-edit-the-first-image-keep-the-0-a32429cc-3c76-49da-8a6c-0cfbfcfa09da.webp",
           "media-generation-edit-the-first-image-keep-the-0-5646b1d7-dca3-40e7-be48-2dd58a92ed72.webp"),
    "S3": ("TRACTOR THRONE", "tractor-throne",
           "media-generation-edit-the-first-image-keep-the-0-b631516b-6565-4edf-839d-6613a1d88c79.webp",
           "media-generation-edit-the-first-image-keep-the-0-61b33b94-f4d8-44d9-8ea4-a906161c0ae0.webp"),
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

meas = {
 "note": "Visual-grounding bboxes (norm 0-1000) on the machine plates, 2048x1216. Ground row = rear-tire bottom; caster offset = ground - caster bottom, in image px.",
 "S1": {"tire_bottom": 997, "caster_bottom": 997, "caster_above_ground_px": 0.0, "tire_dia_norm": 422},
 "S2": {"tire_bottom": 997, "caster_bottom": 996, "caster_above_ground_px": 1.2, "tire_dia_norm": 421},
 "S3": {"tire_bottom": 995, "caster_bottom": 994, "caster_above_ground_px": 1.2, "tire_dia_norm": 419},
}
with open(f"{RAW}/measurements-seated.json", "w") as f:
    json.dump(meas, f, indent=1)
print("measurements written")
