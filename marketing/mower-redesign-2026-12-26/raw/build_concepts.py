#!/usr/bin/env python3
"""Mow Monster redesign concept plates v2 — geometry from visual grounding
(the mask pass over-measured the tire: handle/body share its columns).
Reference (v9981 shipped sprite, 1400x836 @ 561 px/m):
  tire dia 350px = 0.6239 m | rider pin (77,675) deck top, 154px (0.2745 m)
  above ground row 829 | figure pivot [0.540,1.00] | rider 1.78 m
  gloves rel. pin: (+0.062H, -0.433H). In v9981 the gloves land on the grip's
  right end with fingers over the lever cluster below the bar.
Platform graft: shipped v9981 platform hardware cut from composed-1400.png
(region x 0-128, y 620-836, alpha-trimmed), scaled per concept.
"""
import json
from PIL import Image, ImageDraw, ImageFont

BASE = "/home/hatch/workspace/spool-club-v9845/marketing/mower-redesign-2026-12-26"
RAW = BASE + "/raw"
PLAT = "/home/hatch/workspace/spool-club-v9845/marketing/mower-platform-2026-12-26/raw/composed-1400.png"
FIG = "/home/hatch/workspace/spool-club-v9845/art/driver/driver-standing.png"
SX, SY = 2752 / 1000.0, 1648 / 1000.0

# name, gen file, grip bbox (norm), tire bbox (norm), caster bbox (norm)
CONCEPTS = {
    "A": ("FULL SHROUD", "full-shroud",
          "media-generation-the-first-image-is-a-photoreal-0-3a1dc04f-986c-4bd5-93fe-6e3dc07c9636.webp",
          (16, 244, 79, 271), (77, 585, 339, 993), (895, 797, 984, 979)),
    "B": ("TUBE FRAME", "tube-frame",
          "media-generation-the-first-image-is-a-photoreal-0-79c228ae-6a6b-4e26-bae1-e421279ca857.webp",
          (17, 240, 79, 266), (76, 576, 343, 993), (843, 774, 987, 995)),
    "C": ("LONG NOSE", "long-nose",
          "media-generation-the-first-image-is-a-photoreal-0-12610e4b-652e-40ae-a9de-dcf6b203d48f.webp",
          (12, 290, 70, 318), (62, 602, 308, 987), (836, 795, 939, 903)),
    "D": ("NEON WORKS", "neon-works",
          "media-generation-the-first-image-is-a-photoreal-0-cb42f90c-dea6-44fa-9109-781c4db7a07d.webp",
          (17, 240, 80, 268), (80, 576, 347, 995), (857, 795, 984, 996)),
}
TIRE_M = 350 / 561.0
DECK_M = 154 / 561.0
RIDER_M = 1.78

ship = Image.open(PLAT).convert("RGBA")
graft_full = ship.crop((0, 620, 128, 836))
gb = graft_full.split()[3].getbbox()
graft = graft_full.crop(gb)
pin_local = (77 - gb[0], 675 - (620 + gb[1]))          # deck pin inside graft
ground_local = 829 - (620 + gb[1])                      # ground row inside graft
print("graft", graft.size, "pin_local", pin_local, "ground_local", ground_local)

fig = Image.open(FIG).convert("RGBA")
FIG_AR = fig.size[0] / fig.size[1]
F_TITLE = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 66)
F_SUB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 30)

report = {}
for key, (name, slug, fn, grip_b, tire_b, cast_b) in CONCEPTS.items():
    im = Image.open(f"{RAW}/{fn}").convert("RGB")
    W, H = im.size
    tire_left = tire_b[0] * SX
    tire_dia = (tire_b[3] - tire_b[1]) * SY
    ground = tire_b[3] * SY
    caster_bottom = cast_b[3] * SY
    grip = ((grip_b[0] + grip_b[2]) / 2 * SX, (grip_b[1] + grip_b[3]) / 2 * SY)
    grip_right = grip_b[2] * SX
    pxm = tire_dia / TIRE_M
    s = pxm / 561.0
    g = graft.resize((round(graft.size[0] * s), round(graft.size[1] * s)), Image.LANCZOS)
    graft_top = ground - ground_local * s
    graft_left = tire_left - 6 - g.size[0]
    pin_x = graft_left + pin_local[0] * s
    pin_y = graft_top + pin_local[1] * s
    rH = RIDER_M * pxm
    rW = rH * FIG_AR
    fig_r = fig.resize((round(rW), round(rH)), Image.LANCZOS)
    rider_left = pin_x - 0.540 * rW
    rider_top = pin_y - rH
    gloves = (pin_x + 0.062 * rH, pin_y - 0.433 * rH)
    ext_l = int(max(0, -min(graft_left, rider_left)) + 40)
    head_hero = int(max(0, -rider_top) + 150)
    for hero in (False, True):
        head = head_hero if hero else 150
        canvas = Image.new("RGB", (W + ext_l, H + head), (0, 0, 0))
        canvas.paste(im, (ext_l, head))
        canvas.paste(g, (ext_l + int(graft_left), head + int(graft_top)), g)
        if hero:
            canvas.paste(fig_r, (ext_l + int(rider_left), head + int(rider_top)), fig_r)
        d = ImageDraw.Draw(canvas)
        d.text((44, 34), f"{key} — {name}", font=F_TITLE, fill=(255, 255, 255))
        d.text((46, 112), "MOW MONSTER · REDESIGN CONCEPT · SPOOL CLUB", font=F_SUB, fill=(170, 170, 170))
        out = f"{BASE}/concept-{key}-{slug}" + ("-hero.png" if hero else ".png")
        canvas.save(out)
        print("saved", out, canvas.size)
    report[key] = dict(
        tire_dia_px=round(tire_dia, 1), ground_row=round(ground, 1),
        caster_bottom=round(caster_bottom, 1),
        caster_above_ground_px=round(ground - caster_bottom, 1),
        px_per_m=round(pxm, 1), graft_scale=round(s, 3),
        pin=(round(pin_x, 1), round(pin_y, 1)),
        gloves=(round(gloves[0], 1), round(gloves[1], 1)),
        grip_center=(round(grip[0], 1), round(grip[1], 1)),
        grip_right_edge=round(grip_right, 1),
        glove_err_vs_grip_center=(round(gloves[0] - grip[0], 1), round(gloves[1] - grip[1], 1)))
print(json.dumps(report, indent=1))
with open(f"{RAW}/measurements.json", "w") as f:
    json.dump(report, f, indent=1)
