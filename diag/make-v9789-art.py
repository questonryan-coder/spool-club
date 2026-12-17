#!/usr/bin/env python3
"""v9789 roll re-bake (successor to make-v9765-art.py — hero cards UNCHANGED,
not re-baked here). Owner rulings Dec 17, 2026 ("Can do better"):
1) WHEEL LAW IN ATTRACT: v9765 roll frames showed crisp rims/spokes mid-roll.
   Every one of the 12 frames now gets wheel burial baked in: horizontal
   motion smear + darkening + a dark vortex veil over each wheel disc,
   continuous with the body's shadow side. No rim, spoke, or clean tire
   circle reads at any roll phase.
2) NOT A FLIPPED CARD: roof pass squashed harder (0.55 of side height) as a
   canopy+deck surface; underside pass is now a true flat PAN — the flipped
   silhouette filled with near-uniform dark navy (slight vertical grade +
   faint spine), wheel areas painted OUT entirely (no circles, no panels).
   Apparent thickness varies through the sequence: 1.00 .87 .52 .55 .52 .87
   1.00 .87 .52 .55 .52 .87.
Exports diag/roll-wheel-regions-v9789.json (per-frame wheel sample regions
in final frame coords) so diag/test-v9789.js measures exactly what was baked.
Attract-only art. No gameplay sprite is touched.
"""
import os, re, json
from PIL import Image, ImageEnhance, ImageFilter, ImageDraw, ImageChops

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

side = Image.open(os.path.join(R, 'art/side/roadster2.webp')).convert('RGBA')
W, H = side.size
bbox = side.getbbox()
bx0, by0, bx1, by1 = bbox
bcx, bcy = (bx0 + bx1) / 2.0, (by0 + by1) / 2.0
bh = by1 - by0

# wheel geometry from wheels.js DATA (roadster2): [cx, cy, rx, ry] fractions
wh_js = open(os.path.join(R, 'wheels.js')).read()
m = re.search(r'"roadster2":\{"d":"\w+","w":(\[\[.*?\]\])\}', wh_js)
nums = [float(x) for x in re.findall(r'[\d.]+', m.group(1))]
WHEELS = [(nums[i] * W, nums[i + 1] * H, nums[i + 2] * W) for i in range(0, len(nums), 4)]
print('wheels (cx,cy,rx):', [(round(a), round(b), round(c)) for a, b, c in WHEELS])

def vscale(im, sy):
    crop = im.crop(bbox)
    nh = max(8, int(round(bh * sy)))
    crop = crop.resize((bx1 - bx0, nh), Image.LANCZOS)
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    out.paste(crop, (bx0, int(round(bcy - nh / 2.0))), crop)
    return out

def shade(im, bright, sweep=0.0):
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

def wheel_center(kind, sy, cx, cy):
    if kind in ('flip', 'under'):
        cy = H - cy
    return cx, bcy + (cy - bcy) * sy

def bury_wheels(im, centers, strength):
    """Motion-smear + darken + dark veil over each wheel disc. RGB work is
    masked by the sprite's own alpha (feathered ellipse), so the silhouette
    never grows a haze box; the veil is clipped to the silhouette too."""
    im = im.copy()
    for (cx, cy, rx, ry) in centers:
        Rr = int(rx * 1.55)
        box = (max(0, int(cx - Rr)), max(0, int(cy - Rr)), min(W, int(cx + Rr)), min(H, int(cy + Rr)))
        if box[2] - box[0] < 8 or box[3] - box[1] < 8:
            continue
        region = im.crop(box)
        rw, rh = region.size
        # horizontal motion smear (flyby direction) + softening — heavy enough
        # that the tire-vs-body circular edge itself dissolves
        sm = region.resize((max(2, rw // 9), rh), Image.BILINEAR).resize((rw, rh), Image.BILINEAR)
        sm = sm.filter(ImageFilter.GaussianBlur(5.5))
        # darken toward the body's shadow side
        sm_rgb = ImageEnhance.Brightness(sm.convert('RGB')).enhance(1.0 - 0.72 * strength)
        sm = sm_rgb.convert('RGBA')
        sm.putalpha(region.split()[3])
        # feathered elliptical mask x sprite alpha
        # border window: every overlay must reach zero BEFORE the crop edge
        # or the region seam prints as a rectangle (first v9789 bake bug)
        win = Image.new('L', (rw, rh), 0)
        wd = ImageDraw.Draw(win)
        wd.rectangle([rw * 0.16, rh * 0.16, rw * 0.84, rh * 0.84], fill=255)
        win = win.filter(ImageFilter.GaussianBlur(Rr * 0.22))
        mask = Image.new('L', (rw, rh), 0)
        md = ImageDraw.Draw(mask)
        ex = rx * 1.30 / Rr
        ey = (ry * 1.30) / Rr
        md.ellipse([rw * (0.5 - ex / 2), rh * (0.5 - ey / 2), rw * (0.5 + ex / 2), rh * (0.5 + ey / 2)], fill=255)
        mask = mask.filter(ImageFilter.GaussianBlur(Rr * 0.30))
        mask = ImageChops.multiply(ImageChops.multiply(mask, region.split()[3]), win)
        im.paste(sm, box, mask)
        # dark vortex veil, radial falloff, clipped to silhouette + window
        veil = Image.new('RGBA', (rw, rh), (7, 9, 14, 0))
        va = Image.new('L', (rw, rh), 0)
        vd = ImageDraw.Draw(va)
        peak = int(215 * strength)
        vd.ellipse([rw * (0.5 - ex / 2), rh * (0.5 - ey / 2), rw * (0.5 + ex / 2), rh * (0.5 + ey / 2)], fill=peak)
        va = va.filter(ImageFilter.GaussianBlur(Rr * 0.34))
        va = ImageChops.multiply(ImageChops.multiply(va, region.split()[3]), win)
        veil.putalpha(va)
        im.alpha_composite(veil, (box[0], box[1]))
    return im

# --- roof pass: upper band (wing + gold canopy + deck) stretched into a
# surface band, squashed to 0.55 of side height (v9765 was 0.60 and read
# thick); gold spine kept; lower edge feathered.
upper = side.crop((bx0, by0, bx1, by0 + int(bh * 0.52)))
roof_h = int(bh * 0.55)
roof = upper.resize((bx1 - bx0, roof_h), Image.LANCZOS)
roof = ImageEnhance.Color(roof).enhance(1.12)
roof = ImageEnhance.Brightness(roof).enhance(0.96)
spine = Image.new('RGBA', roof.size, (0, 0, 0, 0))
sd = ImageDraw.Draw(spine)
sd.line([(roof.size[0] * 0.30, roof_h * 0.30), (roof.size[0] * 0.78, roof_h * 0.30)],
        fill=(255, 214, 120, 90), width=max(3, roof_h // 22))
roof.alpha_composite(spine.filter(ImageFilter.GaussianBlur(3)))
_msk = Image.new('L', roof.size, 255)
_md = ImageDraw.Draw(_msk)
for _y in range(int(roof_h * 0.78), roof_h):
    _md.line([(0, _y), (roof.size[0], _y)], fill=int(255 * (roof_h - _y) / max(1, roof_h * 0.22)))
roof.putalpha(ImageChops.multiply(roof.split()[3], _msk))
roof_full = Image.new('RGBA', (W, H), (0, 0, 0, 0))
roof_full.paste(roof, (bx0, int(round(bcy - roof_h / 2.0))), roof)

# --- underside PAN: flipped silhouette filled with near-uniform dark navy.
# No panels, no wheel circles — the alpha shape IS the belly.
_usrc = side.transpose(Image.FLIP_TOP_BOTTOM)
_ua = _usrc.split()[3].filter(ImageFilter.GaussianBlur(0.5))
pan_rgb = Image.new('RGB', (W, H))
_pd = ImageDraw.Draw(pan_rgb)
for y in range(H):
    t = y / max(1, H - 1)
    r_ = int(13 + 7 * (1 - abs(t - 0.5) * 2))
    g_ = int(17 + 9 * (1 - abs(t - 0.5) * 2))
    b_ = int(27 + 13 * (1 - abs(t - 0.5) * 2))
    _pd.line([(0, y), (W, y)], fill=(r_, g_, b_))
# faint center spine (belly seam), very low contrast
_pd.line([(W * 0.06, H * 0.52), (W * 0.94, H * 0.52)], fill=(24, 31, 46), width=3)
pan_rgb = pan_rgb.filter(ImageFilter.GaussianBlur(0.8))
under = pan_rgb.convert('RGBA')
under.putalpha(_ua)

flip = side.transpose(Image.FLIP_TOP_BOTTOM)

# frame table: (kind, sy, brightness, sweep, smear?, burial strength)
FRAMES = [
    ('side',  1.00, 1.00, 0.0,  False, 0.85),  # 0   0deg
    ('side',  0.87, 0.95, 0.25, False, 0.90),  # 1  30
    ('side',  0.52, 0.86, 0.5,  True,  1.00),  # 2  60
    ('roof',  0.55, 1.00, 0.0,  True,  0.70),  # 3  90  roof pass (thickness via roof_h)
    ('flip',  0.52, 0.86, 0.5,  True,  1.00),  # 4 120
    ('flip',  0.87, 0.95, 0.25, False, 0.90),  # 5 150
    ('flip',  1.00, 1.00, 0.0,  False, 0.85),  # 6 180  other flank, inverted
    ('flip',  0.87, 0.90, 0.3,  False, 0.90),  # 7 210
    ('flip',  0.52, 0.74, 0.55, True,  1.00),  # 8 240
    ('under', 0.55, 1.00, 0.0,  True,  0.00),  # 9 270  underside PAN (no wheels exist)
    ('side',  0.52, 0.86, 0.5,  True,  1.00),  # 10 300
    ('side',  0.87, 0.96, 0.2,  False, 0.90),  # 11 330
]
BASES = {'side': side, 'flip': flip, 'roof': roof_full, 'under': under}
os.makedirs(os.path.join(R, 'art/attract/roll'), exist_ok=True)
regions = {'frame_size': [W, H], 'frames': []}
sheet = Image.new('RGBA', (W // 2, (H // 2) * 12), (10, 12, 20, 255))
for i, (kind, sy, br, sw, sm, bury) in enumerate(FRAMES):
    im = BASES[kind]
    if kind in ('side', 'flip', 'under'):
        im = vscale(im, sy)
    im = shade(im, br, sw)
    centers = []
    for (cx, cy, rx) in WHEELS:
        if kind == 'roof':
            x, y = cx, bcy + (cy - bcy) * 0.55
        else:
            x, y = wheel_center(kind, sy, cx, cy)
        centers.append((x, y, rx, rx * (sy if kind != 'roof' else 0.55)))
    if bury > 0:
        im = bury_wheels(im, centers, bury)
    if sm:
        im = smear(im)
    out = os.path.join(R, 'art/attract/roll', 'roll-%02d.webp' % i)
    im.save(out, 'WEBP', quality=88)
    regions['frames'].append({'frame': i, 'kind': kind, 'sy': sy,
                              'wheels': [{'cx': round(x, 1), 'cy': round(y, 1), 'r': round(rx * 0.62, 1)}
                                         for (x, y, rx, ry) in centers]})
    thumb = im.resize((W // 2, H // 2), Image.LANCZOS)
    sheet.alpha_composite(thumb, (0, (H // 2) * i))
    print('roll-%02d' % i, kind, 'sy', sy, 'bury', bury, os.path.getsize(out))
with open(os.path.join(R, 'diag/roll-wheel-regions-v9789.json'), 'w') as f:
    json.dump(regions, f, indent=1)
sheet.convert('RGB').save('/tmp/roll-sheet-v9789.png')
print('sheet /tmp/roll-sheet-v9789.png', sheet.size)
print('regions diag/roll-wheel-regions-v9789.json')
