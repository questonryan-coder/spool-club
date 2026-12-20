from PIL import Image, ImageDraw, ImageFont, ImageFilter
import glob, math, os, random, shutil
random.seed(19)
W, H = 960, 540
NAVY = (10, 14, 28)
OUT = '/tmp/legend_full'
os.makedirs(OUT, exist_ok=True)
n = [0]
def save(img):
    img.convert('RGB').save(f'{OUT}/f{n[0]:03d}.png'); n[0] += 1

mag = Image.open('art/cut/maglevneedle.webp').convert('RGBA'); mag = mag.crop(mag.getchannel('A').getbbox())
sup = Image.open('art/cut/supra.webp').convert('RGBA'); sup = sup.crop(sup.getchannel('A').getbbox())
# true scale on one canvas: 27 px per metre -> Maglev 26 m = 702 px; Supra 4.65 m = 126 px
MAG = mag.resize((702, 128), Image.LANCZOS)
SUP = sup.resize((126, int(126 * sup.height / sup.width)), Image.LANCZOS)

def strip(cam_x, world_w=2800):
    img = Image.new('RGBA', (world_w, H), NAVY + (255,))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 428, world_w, H], fill=(14, 16, 24, 255))
    d.rectangle([0, 426, world_w, 428], fill=(52, 58, 74, 255))
    d.rectangle([0, 298, world_w, 300], fill=(40, 45, 60, 255))
    for gx in range(0, world_w, 200):
        d.rectangle([gx, 150, gx + 4, 426], fill=(22, 28, 44, 255))
    return img

def tree(img, x, stage):
    d = ImageDraw.Draw(img)
    d.rectangle([x, 210, x + 10, 428], fill=(30, 34, 48, 255))
    cols = [(70, 200, 255), (255, 190, 40), (255, 190, 40), (255, 190, 40), (40, 220, 90)]
    for i, c in enumerate(cols):
        lit = (stage == 4 and i == 4) or (stage >= 1 and i == 0) or (1 <= stage <= 3 and i <= stage and i < 4)
        col = c if lit else (45, 48, 60)
        d.ellipse([x - 3, 216 + i * 34, x + 13, 232 + i * 34], fill=col + (255,))
    return img

def flames(img, x_tail, power):
    fl = Image.new('RGBA', img.size, (0, 0, 0, 0))
    fd = ImageDraw.Draw(fl)
    for cy in (232, 284):
        L = (40 + 300 * power) * (0.9 + 0.2 * random.random())
        for ln, col, wd in ((1.0, (70, 160, 255), 22), (0.72, (120, 220, 255), 14), (0.45, (240, 252, 255), 8)):
            l = L * ln
            fd.polygon([(x_tail, cy - wd / 2), (x_tail - l, cy), (x_tail, cy + wd / 2)], fill=col + (235,))
    return Image.alpha_composite(img, fl.filter(ImageFilter.GaussianBlur(3)))

# ---- INTRO: staged wide, TRUE scale (60f)
for f in range(60):
    w = strip(0)
    w = tree(w, 150, 1 if f > 20 else 0)
    w.paste(MAG, (170, 172), MAG)
    w.paste(SUP, (170, 428 - SUP.height), SUP)
    save(w.crop((0, 0, W, H)))

# ---- CANOPY MOMENT: the approved frames (150f)
for p in sorted(glob.glob('/tmp/maglev_frames/f*.png')):
    save(Image.open(p))

# ---- RACE: tree cascade then launch (150f)
A_MAG = 2 * 2700 / (66 ** 2)
A_SUP = 2 * 2700 / (125 ** 2)
for f in range(150):
    w = strip(0)
    stage = 0
    if f >= 10: stage = 1
    if f >= 20: stage = 2
    if f >= 30: stage = 3
    if f >= 40: stage = 4
    t = max(0, f - 40)
    mdx = 0.5 * A_MAG * t * t if t else 0
    sdx = 0.5 * A_SUP * t * t if t else 0
    cam = int(min(sdx * 0.88, 1750))
    w = tree(w, 150, stage)
    if t > 0:
        w = flames(w, 170 + int(mdx), min(1.0, 0.3 + t / 30))
    w.paste(MAG, (170 + int(mdx), 172), MAG)
    w.paste(SUP, (170 + int(sdx), 428 - SUP.height), SUP)
    view = w.crop((cam, 0, cam + W, H))
    if t > 6:
        sd = ImageDraw.Draw(view)
        for _ in range(12):
            y = random.randint(20, 500); x = random.randint(0, 880); l = int(50 + 200 * random.random())
            sd.line([x, y, x + l, y], fill=(190, 210, 250), width=2)
    save(view)

# ---- END CARD (90f)
F1 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 66)
F2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34)
F3 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
F4 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18)
for f in range(90):
    a = min(1.0, f / 18)
    img = Image.new('RGBA', (W, H), (6, 8, 14, 255))
    d = ImageDraw.Draw(img)
    def txt(y, s, font, col):
        tw = d.textlength(s, font=font)
        d.text(((W - tw) / 2, y), s, font=font, fill=(col[0], col[1], col[2], int(255 * a)))
    txt(150, 'ONE OF ONE.', F1, (240, 244, 255))
    txt(248, 'MAGLEV NEEDLE — EARNED', F2, (120, 220, 255))
    txt(308, 'Driver: KONG', F3, (255, 205, 70))
    txt(392, 'FULL COLLECTION  ·  THE FINAL  ·  THE LEGEND RACE', F4, (150, 158, 175))
    save(img)
print('total frames:', n[0])
