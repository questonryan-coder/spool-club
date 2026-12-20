from PIL import Image, ImageDraw, ImageFilter
import math, random, os

cut = Image.open('art/cut/maglevneedle.webp').convert('RGBA')
cut = cut.crop(cut.getchannel('A').getbbox())
NAVY = (10, 14, 28)
S = 4
random.seed(19)

# wide world: 2600 native px of strip
CW, CH = 2600*S, 300*S
WORLD = Image.new('RGBA', (CW, CH), NAVY + (255,))
d = ImageDraw.Draw(WORLD)
d.rectangle([0, 235*S, CW, CH], fill=(16, 18, 26, 255))
d.rectangle([0, 233*S, CW, 235*S], fill=(52, 58, 74, 255))
for gx in range(0, 2600, 130):  # gantry ticks streaking past give the speed a reference
    d.rectangle([gx*S, 120*S, gx*S+3*S, 233*S], fill=(22, 28, 44, 255))
veh = cut.resize((700*S, 128*S), Image.LANCZOS)
VY = 96*S
X0 = 60*S

FPS = 30
IGN, ACC, SETTLE = 12, 84, 30
TOTAL = IGN + ACC + SETTLE
A = 2 * (1900*S) / (ACC**2)          # px/frame^2 — crosses ~1900 native px by end of ACC

def flames(draw_layer, x_tail, y1, y2, power, flick):
    # twin rocket flames from the engine nozzles (left edge of the vehicle)
    for cy in (y1, y2):
        L = (60 + 260*power) * flick * S
        for (ln, col, wd) in ((1.0, (70, 160, 255), 15), (0.72, (120, 220, 255), 10), (0.45, (240, 252, 255), 6)):
            l = L*ln
            draw_layer.polygon([(x_tail, cy-wd*S*0.5), (x_tail-l, cy), (x_tail, cy+wd*S*0.5)], fill=col + (235,))

os.makedirs('/tmp/maglev_launch', exist_ok=True)
dust = []  # (x, y, r, alpha)
for f in range(TOTAL):
    if f < IGN:
        t = f/IGN; power = t*t; dx = 0.0; shake = 2.5*power
    elif f < IGN+ACC:
        t = f-IGN; power = 1.0; dx = 0.5*A*t*t; shake = 3.0
    else:
        power = 0.0; dx = 0.5*A*ACC*ACC + 9000; shake = max(0.0, 3.0 - (f-IGN-ACC)*0.25)
    frame = WORLD.copy()
    vx = X0 + dx
    if power > 0:
        fl = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
        fd = ImageDraw.Draw(fl)
        flick = 0.9 + 0.2*random.random()
        # engine nozzles sit at the vehicle's left edge, two stacks
        flames(fd, vx+6*S, VY+34*S, VY+86*S, power, flick)
        frame = Image.alpha_composite(frame, fl.filter(ImageFilter.GaussianBlur(2.2*S)))
    # dust blast at the launch point while it spools and leaves
    if f < IGN+30 and power > 0.15:
        for _ in range(6):
            dust.append([X0+random.randint(0, 120)*S, (228+random.randint(-6, 6))*S, random.randint(6, 16)*S, 150])
    dl = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dl)
    for p in dust:
        p[0] -= 3*S; p[2] += 1.6*S; p[3] = max(0, p[3]-4)
        if p[3] > 0:
            dd.ellipse([p[0]-p[2], p[1]-p[2]*0.5, p[0]+p[2], p[1]+p[2]*0.5], fill=(120, 110, 100, p[3]//2))
    frame = Image.alpha_composite(frame, dl)
    # the vehicle, with horizontal smear growing with speed
    spd = min(1.0, dx/(1400*S) + (0.25 if power else 0))
    v = veh
    if power and spd > 0.3:
        smear = v.resize((v.width + int(90*spd), v.height), Image.BILINEAR)
        smear.putalpha(smear.getchannel('A').point(lambda a: int(a*0.55)))
        frame.paste(smear, (int(vx - 90*spd), VY), smear)
    frame.paste(v, (int(vx), VY), v)
    # camera: follow with lag, then give up as it outruns the pan
    cam_cx = X0 + 350*S + min(dx*0.92, 1750*S)
    box = (int(cam_cx - 380*S), 30*S, int(cam_cx + 380*S), 270*S)
    view = frame.crop(box).resize((960, 540), Image.LANCZOS)
    if shake > 0.2:
        view = view.transform(view.size, Image.AFFINE, (1, 0, random.uniform(-shake, shake), 0, 1, random.uniform(-shake, shake)*0.6))
    # speed streaks once it's moving
    if power and spd > 0.35:
        sd = ImageDraw.Draw(view)
        for _ in range(14):
            y = random.randint(20, 500); x = random.randint(0, 900); l = int(60 + 260*spd*random.random())
            sd.line([x, y, x+l, y], fill=(200, 220, 255), width=2)
    view.convert('RGB').save(f'/tmp/maglev_launch/f{f:03d}.png')
print('launch frames:', TOTAL)
