#!/usr/bin/env python3
"""v9765 attract art prep (one-time bake, outputs committed as game art):
1) Hero showcase cards: the five Dec 17 hero renders -> art/heroes/*.webp
   (width 1100, q82 — full-bleed phone cards, aspect untouched, no crop).
2) Orbital Roadster barrel-roll bake: 12 frames -> art/attract/roll/roll-NN.webp
   Derived ONLY from the car's existing art (side sprite + its own pixels):
   side -> roof pass (side sprite's upper band, surface grade) -> vertically
   flipped side (other flank, inverted) -> underside shade pass (flipped,
   dark/flat) -> side. Vertical squash tracks |cos(theta)| around the sprite
   bbox center; shade sweep + horizontal smear ghosts on the fast frames.
   Attract-only art. No gameplay sprite is touched.
"""
import os
from PIL import Image, ImageEnhance, ImageFilter, ImageDraw

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
MKT = os.path.join(R, 'marketing')

# ---------- 1) hero cards ----------
HEROES = [
    ('hero-suite-fwd-hatch-vortex-2026-12-17.webp', 'hero-fwd-hatch.webp'),
    ('hero-suite-rwd-muscle-vortex-2026-12-17.webp', 'hero-rwd-muscle.webp'),
    ('hero-suite-topfuel-vortex-2026-12-17.webp', 'hero-topfuel.webp'),
    ('hero-suite-c8-rwd-ribbons-2026-12-17.jpg', 'hero-c8-rwd.webp'),
    ('hero-suite-c8-awd-vortex-2026-12-17.webp', 'hero-c8-awd.webp'),
]
os.makedirs(os.path.join(R, 'art/heroes'), exist_ok=True)
for src, dst in HEROES:
    im = Image.open(os.path.join(MKT, src)).convert('RGB')
    w, h = im.size
    nw = 1100
    im = im.resize((nw, round(h * nw / w)), Image.LANCZOS)
    out = os.path.join(R, 'art/heroes', dst)
    im.save(out, 'WEBP', quality=82)
    print('hero', dst, im.size, os.path.getsize(out))

# ---------- 2) roll bake ----------
side = Image.open(os.path.join(R, 'art/side/roadster2.webp')).convert('RGBA')
W, H = side.size
bbox = side.getbbox()
bx0, by0, bx1, by1 = bbox
bcx, bcy = (bx0 + bx1) / 2.0, (by0 + by1) / 2.0
bh = by1 - by0

def vscale(im, sy):
    """Scale image vertically around the sprite bbox center."""
    crop = im.crop(bbox)
    nh = max(8, int(round(bh * sy)))
    crop = crop.resize((bx1 - bx0, nh), Image.LANCZOS)
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    out.paste(crop, (bx0, int(round(bcy - nh / 2.0))), crop)
    return out

from PIL import ImageChops
def shade(im, bright, sweep=0.0):
    """Brightness + optional diagonal shade sweep on RGB ONLY. The sprite's
    alpha is restored untouched — an earlier composite version raised alpha
    in transparent regions and would have shown a faint haze box in-game."""
    a = im.split()[3]
    rgb = ImageEnhance.Brightness(im.convert('RGB')).enhance(bright)
    if sweep > 0:
        grad = Image.new('L', (W, H), 255)
        gd = ImageDraw.Draw(grad)
        for x in range(0, W, 2):
            v = int(255 - 255 * sweep * max(0.0, 1 - x / (W * 0.9)))
            gd.line([(x, 0), (x - H // 2, H)], fill=v, width=2)
        rgb = ImageChops.multiply(rgb, Image.merge('RGB', (grad, grad, grad)))
    out = rgb.convert('RGBA')
    out.putalpha(a)
    return out

def smear(im, px=13, a=0.16):
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for dx, al in ((-px, a), (px, a)):
        g = im.copy()
        ga = g.split()[3].point(lambda v: int(v * al))
        g.putalpha(ga)
        out.alpha_composite(g, (dx, 0))
    out.alpha_composite(im, (0, 0))
    return out

# roof pass: upper band of the side sprite (wing + gold canopy + deck),
# stretched into a surface band with a bright gold spine — reads as the
# roof/deck surface sweeping past at 90 degrees of roll.
upper = side.crop((bx0, by0, bx1, by0 + int(bh * 0.52)))
roof_h = int(bh * 0.60)
roof = upper.resize((bx1 - bx0, roof_h), Image.LANCZOS)
roof = ImageEnhance.Color(roof).enhance(1.12)
roof = ImageEnhance.Brightness(roof).enhance(0.96)
spine = Image.new('RGBA', roof.size, (0, 0, 0, 0))
sd = ImageDraw.Draw(spine)
sd.line([(roof.size[0] * 0.30, roof_h * 0.30), (roof.size[0] * 0.78, roof_h * 0.30)],
        fill=(255, 214, 120, 90), width=max(3, roof_h // 22))
roof.alpha_composite(spine.filter(ImageFilter.GaussianBlur(3)))
# feather the band's lower edge so the cut never reads as a hard slice:
# final alpha = original alpha x mask (mask ramps 255 -> 0 over lower 22%)
from PIL import ImageChops
_msk = Image.new('L', roof.size, 255)
_md = ImageDraw.Draw(_msk)
for _y in range(int(roof_h * 0.78), roof_h):
    _md.line([(0, _y), (roof.size[0], _y)], fill=int(255 * (roof_h - _y) / max(1, roof_h * 0.22)))
roof.putalpha(ImageChops.multiply(roof.split()[3], _msk))
roof_full = Image.new('RGBA', (W, H), (0, 0, 0, 0))
roof_full.paste(roof, (bx0, int(round(bcy - roof_h / 2.0))), roof)

# underside pass: flipped side, dark + flat + desaturated (belly in shadow).
# RGB-only work, alpha restored untouched (same haze-box lesson as shade()).
_usrc = side.transpose(Image.FLIP_TOP_BOTTOM)
_ua = _usrc.split()[3]
_ur = ImageEnhance.Color(ImageEnhance.Brightness(_usrc.convert('RGB')).enhance(0.34)).enhance(0.45)
_ur = _ur.filter(ImageFilter.GaussianBlur(0.7))
_ur = Image.composite(Image.blend(_ur, Image.new('RGB', (W, H), (6, 8, 13)), 0.35), _ur, _ua)
under = _ur.convert('RGBA')
under.putalpha(_ua)

flip = side.transpose(Image.FLIP_TOP_BOTTOM)

# frame table: (kind, sy, brightness, sweep, smear?)
FRAMES = [
    ('side',  1.00, 1.00, 0.0, False),   # 0   0deg
    ('side',  0.87, 0.95, 0.25, False),  # 1  30
    ('side',  0.52, 0.86, 0.5, True),    # 2  60
    ('roof',  1.00, 1.00, 0.0, True),    # 3  90  roof pass
    ('flip',  0.52, 0.86, 0.5, True),    # 4 120
    ('flip',  0.87, 0.95, 0.25, False),  # 5 150
    ('flip',  1.00, 1.00, 0.0, False),   # 6 180  other flank, inverted
    ('flip',  0.87, 0.90, 0.3, False),   # 7 210
    ('flip',  0.52, 0.74, 0.55, True),   # 8 240
    ('under', 0.62, 1.00, 0.0, True),    # 9 270  underside pass
    ('side',  0.52, 0.86, 0.5, True),    # 10 300
    ('side',  0.87, 0.96, 0.2, False),   # 11 330
]
BASES = {'side': side, 'flip': flip, 'roof': roof_full, 'under': under}
os.makedirs(os.path.join(R, 'art/attract/roll'), exist_ok=True)
sheet = Image.new('RGBA', (W // 2, (H // 2) * 12), (10, 12, 20, 255))
for i, (kind, sy, br, sw, sm) in enumerate(FRAMES):
    im = BASES[kind]
    if kind in ('side', 'flip', 'under'):
        im = vscale(im, sy)
    im = shade(im, br, sw)
    if sm:
        im = smear(im)
    out = os.path.join(R, 'art/attract/roll', 'roll-%02d.webp' % i)
    im.save(out, 'WEBP', quality=88)
    thumb = im.resize((W // 2, H // 2), Image.LANCZOS)
    sheet.alpha_composite(thumb, (0, (H // 2) * i))
    print('roll-%02d' % i, kind, 'sy', sy, os.path.getsize(out))
sheet.convert('RGB').save('/tmp/roll-sheet.png')
print('sheet /tmp/roll-sheet.png', sheet.size)
