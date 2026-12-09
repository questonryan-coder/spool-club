#!/usr/bin/env python3
# Monster Parity Pass v39 — art derivation.
# Derives in-game monster art from the print-quality upscaled masters in
# merch/monsters/ (produced by the separate art-prep job from Queston's
# original uploads; same framing as the v38 crops, at 4x). Real-car art
# standard: 1920x1280 or 1280x720 (floor 921,600 px). Each master is resized
# to 1920 wide (1600 for dossier detail art) and saved as JPEG q88 — but ONLY
# when the result has more pixels than the file it replaces (never a downgrade).
# Masters still missing (single-lane upscale queue) are reported as PENDING
# and their current art is left untouched. Run from repo root.
import os
from PIL import Image

JOBS = [
    # (master, target, out width)
    ("zr1x-tee.png",    "art/monster-zr1x.jpg",       1920),
    ("jesko-tee.png",   "art/monster-jesko.jpg",      1920),
    ("hazard-tee.png",  "art/monster-hazard.jpg",     1920),
    ("crx-tee.png",     "art/monster-crx.jpg",        1920),
    ("phantom-tee.png", "art/monster-phantom.jpg",    1920),
    ("jesko-poster.png","art/monster-jesko-detail.jpg", 1600),
    ("zr1x-poster.png", "art/monster-zr1x-detail.jpg",  1600),
]

for master, target, width in JOBS:
    mpath = os.path.join("merch", "monsters", master)
    if not os.path.exists(mpath):
        print("PENDING  %-28s master not ready — %s left as-is" % (master, target))
        continue
    im = Image.open(mpath).convert("RGB")
    h = round(im.height * width / im.width)
    out = im.resize((width, h), Image.LANCZOS)
    cur = Image.open(target) if os.path.exists(target) else None
    curpx = cur.width * cur.height if cur else 0
    if width * h <= curpx:
        print("SKIP     %-28s derived %dx%d <= current %dx%d (never downgrade)" % (master, width, h, cur.width, cur.height))
        continue
    out.save(target, "JPEG", quality=88)
    print("DERIVED  %-28s -> %s  %dx%d (was %s)" % (master, target, width, h, ("%dx%d" % (cur.width, cur.height)) if cur else "none"))
