from PIL import Image, ImageDraw, ImageFont, ImageFilter
import glob, math, os, random
random.seed(19)
W, H = 960, 540
OUT = 'marketing/proof-v9859/frames-v2'
os.makedirs(OUT, exist_ok=True)
frames = []
def push(img): frames.append(img.convert('RGB'))

mag = Image.open('art/cut/maglevneedle.webp').convert('RGBA'); mag = mag.crop(mag.getchannel('A').getbbox())
sup = Image.open('art/cut/supra.webp').convert('RGBA'); sup = sup.crop(sup.getchannel('A').getbbox())
MAG = mag.resize((702, 128), Image.LANCZOS)          # 26.0 m at 27 px/m
SUP = sup.resize((126, int(126 * sup.height / sup.width)), Image.LANCZOS)  # 4.65 m, same scale

# ---------- the strip, drawn like the game's night meet ----------
def make_world(world_w=3000):
    img = Image.new('RGBA', (world_w, H), (8, 11, 22, 255))
    d = ImageDraw.Draw(img, 'RGBA')
    # sky gradient + glow at the horizon
    for y in range(0, 300):
        t = y / 300
        d.line([0, y, world_w, y], fill=(int(8 + 10 * t), int(11 + 12 * t), int(22 + 22 * t), 255))
    glow = Image.new('RGBA', (world_w, 190), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    for i in range(60):
        gd.ellipse([world_w * 0.08 - 500 + i * 8, 60 - i, world_w * 0.08 + 500 - i * 8, 190], fill=(70, 120, 200, 3))
    img.alpha_composite(glow, (0, 120))
    d = ImageDraw.Draw(img, 'RGBA')
    # skyline silhouettes
    x = 0
    while x < world_w:
        bw = random.randint(50, 130); bh = random.randint(30, 95)
        d.rectangle([x, 300 - bh, x + bw, 300], fill=(13, 17, 30, 255))
        for _ in range(bw // 14):
            if random.random() < 0.5 and bh > 16:
                wx = x + random.randint(4, max(5, bw - 8)); wy = 300 - bh + random.randint(4, bh - 12)
                d.rectangle([wx, wy, wx + 3, wy + 4], fill=(255, 190, 90, 90))
        x += bw + random.randint(4, 26)
    # floodlight masts with light cones
    cone = Image.new('RGBA', (world_w, H), (0, 0, 0, 0))
    cd = ImageDraw.Draw(cone)
    for mx in range(240, world_w, 620):
        cd.polygon([(mx, 302), (mx + 27, 118), (mx + 43, 118), (mx + 98, 302)], fill=(165, 205, 255, 26))
    img.alpha_composite(cone.filter(ImageFilter.GaussianBlur(9)))
    d = ImageDraw.Draw(img, 'RGBA')
    for mx in range(240, world_w, 620):
        d.rectangle([mx + 30, 96, mx + 34, 300], fill=(24, 30, 46, 255))
        d.rectangle([mx + 12, 84, mx + 52, 98], fill=(30, 38, 58, 255))
        for bx in range(mx + 16, mx + 50, 9):
            d.ellipse([bx, 87, bx + 5, 92], fill=(230, 242, 255, 255))
    # grandstand band with crowd speckle (far side)
    d.rectangle([0, 262, world_w, 302], fill=(17, 21, 36, 255))
    for _ in range(int(world_w * 1.1)):
        cx = random.randint(0, world_w - 2); cy = random.randint(267, 295)
        d.point([cx, cy], fill=random.choice([(210, 180, 160, 130), (170, 190, 220, 130), (230, 120, 170, 130), (240, 210, 120, 130), (150, 160, 190, 130)]))
    d.rectangle([0, 300, world_w, 306], fill=(88, 96, 120, 255))      # far wall top
    d.rectangle([0, 306, world_w, 318], fill=(52, 58, 78, 255))       # far wall
    # asphalt: two lanes
    d.rectangle([0, 318, world_w, H], fill=(15, 16, 22, 255))
    for _ in range(int(world_w * 0.7)):
        d.point([random.randint(0, world_w), random.randint(320, H - 2)], fill=(72, 76, 90, 55))
    d.rectangle([0, 424, world_w, 427], fill=(200, 205, 220, 160))    # lane divider paint
    d.rectangle([0, 530, world_w, 533], fill=(200, 205, 220, 120))
    # start line
    for r in range(12):
        for c in range(2):
            if (r + c) % 2 == 0:
                d.rectangle([148 + c * 7, 330 + r * 17, 155 + c * 7, 347 + r * 17], fill=(215, 219, 232, 150))
    return img

WORLD = make_world()

def tree(img, x, stage):
    d = ImageDraw.Draw(img, 'RGBA')
    d.rectangle([x + 3, 196, x + 9, 452], fill=(26, 30, 44, 255))
    d.rectangle([x - 6, 188, x + 18, 200], fill=(26, 30, 44, 255))
    bulbs = [((86, 200, 255), stage >= 1), ((255, 196, 48), stage >= 2), ((255, 196, 48), stage >= 3), ((255, 196, 48), stage >= 4), ((52, 224, 96), stage >= 5)]
    for i, (c, lit) in enumerate(bulbs):
        col = c + (255,) if lit else (52, 56, 70, 255)
        d.ellipse([x - 2, 204 + i * 30, x + 14, 220 + i * 30], fill=col)
        if lit:
            d.ellipse([x - 7, 199 + i * 30, x + 19, 225 + i * 30], outline=c + (110,), width=2)
    return img

def flames(img, x_tail, power, cy_pair=(238, 290)):
    fl = Image.new('RGBA', img.size, (0, 0, 0, 0))
    fd = ImageDraw.Draw(fl)
    for cy in cy_pair:
        L = (40 + 320 * power) * (0.88 + 0.24 * random.random())
        for ln, col, wd in ((1.0, (70, 160, 255), 24), (0.7, (130, 224, 255), 15), (0.42, (245, 253, 255), 8)):
            l = L * ln
            fd.polygon([(x_tail, cy - wd / 2), (x_tail - l, cy), (x_tail, cy + wd / 2)], fill=col + (235,))
    return Image.alpha_composite(img, fl.filter(ImageFilter.GaussianBlur(3)))

def streaks(img, n, strength):
    img = img.convert('RGBA')
    ov = Image.new('RGBA', img.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(ov)
    for _ in range(n):
        y = random.randint(30, 510); x = random.randint(-100, W - 60); l = int((40 + 240 * random.random()) * strength)
        sd.line([x, y, x + l, y], fill=(200, 220, 255, int(90 + 120 * strength)))
    return Image.alpha_composite(img, ov.filter(ImageFilter.GaussianBlur(1.2)))

def xfade(a, b, t):
    return Image.blend(a, b, t)

# ---------- SEG 1: staged wide, true scale (66f) ----------
seg1 = []
for f in range(66):
    w = WORLD.copy()
    w = tree(w, 120, 1 if f > 18 else 0)
    w.paste(MAG, (168, 196), MAG)                       # hovers: base at its lane line
    bob = int(1.5 * math.sin(f * 0.4))
    w.paste(SUP, (168, 452 - SUP.height + bob // 2), SUP)
    seg1.append(w.crop((0, 0, W, H)).convert('RGB'))
for fr in seg1: push(fr)

# ---------- SEG 2: canopy moment (approved frames, 150f) with fades ----------
canopy = [Image.open(p).convert('RGB') for p in sorted(glob.glob('/tmp/maglev_frames/f*.png'))]
for i in range(10): push(xfade(frames[-1], canopy[0], (i + 1) / 10))
for fr in canopy: push(fr)

# ---------- SEG 3: the race (168f) ----------
A_MAG = 2 * 2750 / (70 ** 2)     # spools, then violent
A_SUP = 2 * 2750 / (128 ** 2)    # a genuinely fast car
seg3 = []
dust = []
for f in range(168):
    stage = 1
    if f >= 14: stage = 2
    if f >= 26: stage = 3
    if f >= 38: stage = 4
    if f >= 50: stage = 5
    t = max(0, f - 50)
    # maglev spool: nothing for 14f, then full curve
    mt = max(0, t - 14)
    mdx = 0.5 * A_MAG * mt * mt if mt else 0
    sdx = 0.5 * A_SUP * t * t if t else 0
    cam = int(min(sdx * 0.9, 1900) * (1 - math.exp(-max(0, f - 40) / 22))) if f > 40 else 0
    w = WORLD.copy()
    w = tree(w, 120, stage)
    if mt > 0:
        w = flames(w, 168 + int(mdx), min(1.0, 0.25 + mt / 26))
        if mt < 34:
            for _ in range(5):
                dust.append([168 + random.randint(0, 150), 452 + random.randint(-4, 10), random.randint(8, 20), 140])
    dl = Image.new('RGBA', w.size, (0, 0, 0, 0))
    dd = ImageDraw.Draw(dl)
    for p in dust:
        p[0] -= 4; p[2] += 1.8; p[3] = max(0, p[3] - 5)
        if p[3] > 0:
            dd.ellipse([p[0] - p[2], p[1] - p[2] * 0.5, p[0] + p[2], p[1] + p[2] * 0.5], fill=(125, 115, 102, p[3] // 2))
    w = Image.alpha_composite(w, dl)
    w.paste(MAG, (168 + int(mdx), 196), MAG)
    squat = 2 if 0 < t < 10 else 0
    w.paste(SUP, (168 + int(sdx), 452 - SUP.height + squat), SUP)
    view = w.crop((cam, 0, cam + W, H)).convert('RGB')
    if mt > 10:
        view = streaks(view, 14, min(1.0, mt / 40))
    seg3.append(view)
for i in range(8): push(xfade(frames[-1], seg3[0], (i + 1) / 8))
for fr in seg3: push(fr)

# ---------- SEG 4: end card (84f) ----------
F1 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 66)
F2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34)
F3 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
F4 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18)
card = Image.new('RGB', (W, H), (6, 8, 14))
d = ImageDraw.Draw(card)
def txt(y, s, font, col):
    tw = d.textlength(s, font=font); d.text(((W - tw) / 2, y), s, font=font, fill=col)
txt(150, 'ONE OF ONE.', F1, (240, 244, 255))
txt(248, 'MAGLEV NEEDLE — EARNED', F2, (120, 220, 255))
txt(308, 'Driver: KONG', F3, (255, 205, 70))
txt(392, 'FULL COLLECTION  ·  THE FINAL  ·  THE LEGEND RACE', F4, (150, 158, 175))
for f in range(84):
    push(xfade(frames[-1], card, min(1.0, f / 16)) if f < 16 else card)

for i, fr in enumerate(frames):
    fr.save(f'{OUT}/f{i:03d}.png')
print('total frames:', len(frames))
