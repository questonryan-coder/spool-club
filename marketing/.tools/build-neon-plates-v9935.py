#!/usr/bin/env python3
"""Neon-night plate rebuild v2 — primary (desert) strip, strip aesthetic pass.
Language: attract backdrop + ref-9 — deep blue night, saturated cyan/magenta
neon, floodlit depth, wet reflective asphalt. Procedural, QSS-owned.
RULE: all translucency goes through alpha_composite overlays — PIL ImageDraw
on an RGBA canvas REPLACES pixels (alpha included); it never blends.
Elements wrap-drawn at x-W, x, x+W so plates tile horizontally.
2x supersample, downscale to 3840. Heights match current plates.
"""
import math, random, sys
from PIL import Image, ImageDraw, ImageFilter

SS = 2
W = 3840 * SS

def vgrad(w, h, stops):
    img = Image.new("RGB", (1, h))
    px = img.load()
    for y in range(h):
        f = y / max(1, h - 1)
        for i in range(len(stops) - 1):
            f0, c0 = stops[i]; f1, c1 = stops[i + 1]
            if f0 <= f <= f1:
                t = 0 if f1 == f0 else (f - f0) / (f1 - f0)
                px[0, y] = tuple(round(c0[j] + (c1[j] - c0[j]) * t) for j in range(3))
                break
        else:
            px[0, y] = stops[-1][1]
    return img.resize((w, h))

def glow_sprite(size, color, peak):
    s = size
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    steps = 24
    for i in range(steps, 0, -1):
        r = s / 2 * i / steps
        a = int(peak * (1 - i / steps) ** 1.6)
        d.ellipse([s/2 - r, s/2 - r, s/2 + r, s/2 + r], fill=color + (a,))
    return img

def paste_wrap(base, sprite, cx, cy):
    for dx in (-base.width, 0, base.width):
        base.alpha_composite(sprite, (int(cx + dx - sprite.width / 2), int(cy - sprite.height / 2)))

def draw_palm(d, px, base, ph, col, ss, rng):
    """Silhouette palm: tapered curved trunk, fronds as sampled quadratic
    Beziers that arc up then droop. Wrap-drawn."""
    for dx in (-W, 0, W):
        lean = ((px * 7) % 97 - 48) / 48 * ph * 0.10
        tx, ty = px + dx + lean, base - ph
        pts = []
        for i in range(13):
            t = i / 12
            pts.append((px + dx + lean * t * t, base - ph * t))
        d.line(pts, fill=col, width=max(2, int(6.0 * ss)))
        n = 10
        for k in range(n):
            # direction: spread across the upper half, biased upward
            ang = math.radians(180 + 180 * (k + rng.uniform(-0.3, 0.3)) / (n - 1))  # 180..360 (up)
            ln = ph * rng.uniform(0.34, 0.52)
            ux, uy = math.cos(ang), math.sin(ang)  # uy negative = up
            ex = tx + ux * ln; ey = ty + uy * ln * 0.55 + ln * 0.42  # droop pulls end down
            cxp = tx + ux * ln * 0.5; cyp = ty + uy * ln * 0.62
            fr = []
            for i in range(9):
                t = i / 8
                bx = (1-t)**2 * tx + 2*(1-t)*t * cxp + t**2 * ex
                by = (1-t)**2 * ty + 2*(1-t)*t * cyp + t**2 * ey
                fr.append((bx, by))
            d.line(fr, fill=col, width=max(2, int(3.6 * ss)), joint="curve")

# ---------------------------------------------------------------- SKY
def build_sky(rng):
    H = 1360 * SS
    img = vgrad(W, H, [
        (0.00, (2, 4, 12)), (0.34, (6, 13, 38)), (0.60, (13, 23, 64)),
        (0.78, (26, 37, 96)), (0.90, (44, 42, 110)), (1.00, (66, 48, 122)),
    ]).convert("RGBA")
    # very soft cloud-mass variation (huge blurred patches, alpha <= 14)
    for _ in range(6):
        sp = glow_sprite(int(rng.uniform(1200, 2200) * SS), (52, 70, 130), 13)
        sp = sp.resize((sp.width, sp.height // 3))
        paste_wrap(img, sp, rng.uniform(0, W), rng.uniform(0.05, 0.4) * H)
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for _ in range(1500):
        y = (rng.random() ** 1.6) * H * 0.86
        x = rng.uniform(0, W)
        fade = max(0.0, 1 - y / (H * 0.92))
        a = int(rng.uniform(40, 235) * (0.25 + 0.75 * fade))
        r = rng.choice([1.0, 1.0, 1.4, 2.0]) * SS * 0.62
        col = rng.choice([(235, 242, 255), (200, 220, 255), (255, 240, 214), (190, 200, 255)])
        for dx in (-W, 0, W):
            d.ellipse([x + dx - r, y - r, x + dx + r, y + r], fill=col + (a,))
    for _ in range(26):
        y = rng.random() * H * 0.5; x = rng.uniform(0, W)
        for dx in (-W, 0, W):
            d.line([x + dx - 7 * SS, y, x + dx + 7 * SS, y], fill=(220, 232, 255, 90), width=max(1, SS // 2))
            d.line([x + dx, y - 7 * SS, x + dx, y + 7 * SS], fill=(220, 232, 255, 90), width=max(1, SS // 2))
            d.ellipse([x + dx - 1.6 * SS, y - 1.6 * SS, x + dx + 1.6 * SS, y + 1.6 * SS], fill=(245, 248, 255, 235))
    img.alpha_composite(ov)
    return img.convert("RGB").resize((3840, 1360), Image.LANCZOS)

# ---------------------------------------------------------------- FAR
def build_far(rng):
    H = 1067 * SS
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    domes = [(0.16, (122, 60, 255), 120), (0.38, (255, 46, 166), 95), (0.55, (122, 60, 255), 130),
             (0.74, (55, 200, 255), 100), (0.90, (255, 46, 166), 85)]
    for fx, col, peak in domes:
        paste_wrap(img, glow_sprite(int(1050 * SS), col, peak), fx * W, H * 0.86)
    d = ImageDraw.Draw(img)
    pts = []
    for x in range(0, W + 1, 120 * SS):
        pts.append((x, H - (60 + 46 * math.sin(x / W * 9.1) + rng.uniform(0, 26)) * SS))
    pts += [(W, H), (0, H)]
    d.polygon(pts, fill=(13, 10, 28, 255))
    towers = []
    x = rng.uniform(-40, 30) * SS
    while x < W:
        tw = rng.uniform(90, 250) * SS
        top = rng.uniform(400, 780) * SS
        towers.append((x, tw, top))
        x += tw + rng.uniform(26, 120) * SS
    for (tx, tw, top) in towers:
        body = vgrad(int(tw), int(H - top), [(0, (16, 22, 54)), (1, (5, 7, 16))]).convert("RGBA")
        for dx in (-W, 0, W):
            img.alpha_composite(body, (int(tx + dx), int(top)))
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    neon_cols = [(255, 46, 166), (55, 200, 255), (160, 90, 255)]
    for i, (tx, tw, top) in enumerate(towers):
        cols = int(tw / (17 * SS)); rows = int((H - top) / (24 * SS))
        for cx in range(cols):
            for cy in range(rows):
                if rng.random() < 0.42:
                    wx = tx + 8 * SS + cx * 17 * SS; wy = top + 10 * SS + cy * 24 * SS
                    wc = rng.choices([(255, 210, 122), (168, 216, 255), (255, 170, 220)], weights=[58, 32, 10])[0]
                    wa = rng.randint(120, 235)
                    for dx in (-W, 0, W):
                        d.rectangle([wx + dx, wy, wx + dx + 6.4 * SS, wy + 9 * SS], fill=wc + (wa,))
        if i % 3 == 0:
            nc = neon_cols[i % 3]
            for dx in (-W, 0, W):
                d.rectangle([tx + dx, top, tx + dx + tw, top + 3.2 * SS], fill=nc + (190,))
        if i % 4 == 1:
            nc = neon_cols[(i + 1) % 3]
            for dx in (-W, 0, W):
                d.rectangle([tx + dx + tw - 3.2 * SS, top + 14 * SS, tx + dx + tw, H - 30 * SS], fill=nc + (140,))
        if i % 5 == 2:
            ax = tx + tw / 2
            for dx in (-W, 0, W):
                d.line([ax + dx, top, ax + dx, top - 44 * SS], fill=(10, 14, 30, 255), width=max(2, 2 * SS))
                d.ellipse([ax + dx - 4 * SS, top - 50 * SS, ax + dx + 4 * SS, top - 42 * SS], fill=(255, 70, 80, 255))
    img.alpha_composite(ov)
    d = ImageDraw.Draw(img)
    for _ in range(11):
        draw_palm(d, rng.uniform(0, W), H, rng.uniform(170, 300) * SS, (6, 10, 22, 255), SS, rng)
    d.rectangle([0, H - 26 * SS, W, H], fill=(4, 6, 13, 255))
    return img.resize((3840, 1067), Image.LANCZOS)

# ---------------------------------------------------------------- NEAR
def build_near(rng):
    H = 1571 * SS
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    dark = (7, 11, 24, 255)
    pole_x = [0.08 * W, 0.36 * W, 0.63 * W, 0.90 * W]
    pole_top = [430 * SS, 500 * SS, 415 * SS, 480 * SS]
    # palms FIRST (billboard + tower draw over them)
    palms = [(0.155, 520, False), (0.30, 640, True), (0.70, 560, True), (0.815, 470, False), (0.965, 600, False)]
    for fx, ph, lit in palms:
        draw_palm(d, fx * W, H, ph * SS, dark, SS, rng)
    # power lines
    for i in range(len(pole_x)):
        x0 = pole_x[i]; x1 = pole_x[(i + 1) % len(pole_x)] + (W if i == len(pole_x) - 1 else 0)
        y0 = pole_top[i] + 26 * SS; y1 = pole_top[(i + 1) % len(pole_x)] + 26 * SS
        pts = [(x0 + (x1 - x0) * (t_i / 20), y0 + (y1 - y0) * (t_i / 20) + math.sin(t_i / 20 * math.pi) * 34 * SS) for t_i in range(21)]
        for dx in (-W, 0, W):
            d.line([(px + dx, py) for px, py in pts], fill=(5, 8, 18, 255), width=max(1, SS))
    # floodlight poles + heads
    for px, pt in zip(pole_x, pole_top):
        for dx in (-W, 0, W):
            d.rectangle([px + dx - 4.5 * SS, pt, px + dx + 4.5 * SS, H], fill=dark)
            d.rectangle([px + dx - 58 * SS, pt - 16 * SS, px + dx + 58 * SS, pt + 8 * SS], fill=dark)
            for lx in (-40, -14, 14, 40):
                d.ellipse([px + dx + (lx - 7) * SS, pt - 12 * SS, px + dx + (lx + 7) * SS, pt + 2 * SS], fill=(255, 246, 214, 255))
    # timing tower body
    tx = 0.52 * W; tw = 300 * SS; ttop = 980 * SS
    for dx in (-W, 0, W):
        d.rectangle([tx + dx, ttop, tx + dx + tw, H], fill=(8, 12, 26, 255))
        d.rectangle([tx + dx - 12 * SS, ttop - 14 * SS, tx + dx + tw + 12 * SS, ttop], fill=(8, 12, 26, 255))
    # billboard (blank, cyan edge) — posts + face
    bx = 0.235 * W; bw = 430 * SS; bh = 235 * SS; btop = 800 * SS
    for dx in (-W, 0, W):
        d.rectangle([bx + dx + 60 * SS, btop + bh, bx + dx + 84 * SS, H], fill=dark)
        d.rectangle([bx + dx + bw - 84 * SS, btop + bh, bx + dx + bw - 60 * SS, H], fill=dark)
        d.rectangle([bx + dx, btop, bx + dx + bw, btop + bh], fill=(10, 14, 28, 255))
    # saguaros
    for fx, sh in [(0.045, 300), (0.47, 380), (0.875, 270)]:
        sx = fx * W
        for dx in (-W, 0, W):
            d.rounded_rectangle([sx + dx - 13 * SS, H - sh * SS, sx + dx + 13 * SS, H], radius=13 * SS, fill=(6, 10, 18, 255))
            d.rounded_rectangle([sx + dx - 52 * SS, H - sh * 0.72 * SS, sx + dx - 30 * SS, H - sh * 0.40 * SS], radius=11 * SS, fill=(6, 10, 18, 255))
            d.rectangle([sx + dx - 52 * SS, H - sh * 0.44 * SS, sx + dx - 13 * SS, H - sh * 0.40 * SS], fill=(6, 10, 18, 255))
            d.rounded_rectangle([sx + dx + 30 * SS, H - sh * 0.82 * SS, sx + dx + 52 * SS, H - sh * 0.52 * SS], radius=11 * SS, fill=(6, 10, 18, 255))
            d.rectangle([sx + dx + 13 * SS, H - sh * 0.56 * SS, sx + dx + 52 * SS, H - sh * 0.52 * SS], fill=(6, 10, 18, 255))
    # base scrub
    for _ in range(26):
        bx2 = rng.uniform(0, W); bw2 = rng.uniform(120, 420) * SS; bh2 = rng.uniform(30, 110) * SS
        for dx in (-W, 0, W):
            d.ellipse([bx2 + dx, H - bh2, bx2 + dx + bw2, H + bh2 * 0.4], fill=(5, 7, 14, 255))
    # ---- glow/halogen layer (composited) ----
    for px, pt in zip(pole_x, pole_top):
        paste_wrap(img, glow_sprite(int(300 * SS), (255, 240, 205), 105), px, pt)
    for fx, ph, lit in palms:
        if lit:
            paste_wrap(img, glow_sprite(int(240 * SS), (255, 170, 80), 46), fx * W, H - ph * SS)
    # festoon strings + bulbs
    for i in range(len(pole_x)):
        x0 = pole_x[i]; x1 = pole_x[(i + 1) % len(pole_x)] + (W if i == len(pole_x) - 1 else 0)
        y0 = 1000 * SS; sag = 120 * SS
        pts = [(x0 + (x1 - x0) * (t_i / 40), y0 + math.sin(t_i / 40 * math.pi) * sag) for t_i in range(41)]
        dd = ImageDraw.Draw(img)
        for dx in (-W, 0, W):
            dd.line([(px + dx, py) for px, py in pts], fill=(8, 8, 14, 255), width=max(1, SS))
        for t_i in range(1, 26):
            t = t_i / 26
            bx3 = x0 + (x1 - x0) * t; by3 = y0 + math.sin(t * math.pi) * sag + 6 * SS
            paste_wrap(img, glow_sprite(int(34 * SS), (255, 205, 130), 130), bx3, by3)
            dd = ImageDraw.Draw(img)
            for dx in (-W, 0, W):
                dd.ellipse([bx3 + dx - 3.4 * SS, by3 - 3.4 * SS, bx3 + dx + 3.4 * SS, by3 + 3.4 * SS], fill=(255, 224, 168, 255))
    # ---- detail overlay: tower windows, tower lip, billboard edge ----
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for dx in (-W, 0, W):
        d.rectangle([tx + dx - 12 * SS, ttop - 14 * SS, tx + dx + tw + 12 * SS, ttop - 9 * SS], fill=(55, 200, 255, 210))
        d.rectangle([bx + dx, btop, bx + dx + bw, btop + bh], outline=(55, 200, 255, 200), width=max(2, 2 * SS))
    for r in range(4):
        for c in range(4):
            if rng.random() < 0.82:
                wx = tx + 26 * SS + c * 66 * SS; wy = ttop + 34 * SS + r * 92 * SS
                wc = (207, 234, 255) if rng.random() < 0.7 else (255, 220, 160)
                for dx in (-W, 0, W):
                    d.rectangle([wx + dx, wy, wx + dx + 40 * SS, wy + 54 * SS], fill=wc + (rng.randint(170, 245),))
    img.alpha_composite(ov)
    return img.resize((3840, 1571), Image.LANCZOS)

# ---------------------------------------------------------------- ASPHALT
def build_asphalt(rng):
    H = 1230 * SS
    img = vgrad(W, H, [(0.0, (19, 26, 42)), (0.45, (10, 15, 28)), (1.0, (5, 7, 13))]).convert("RGBA")
    fields = [(0.24, (55, 200, 255)), (0.52, (255, 205, 130)), (0.80, (255, 46, 166))]
    for fx, col in fields:
        sp = glow_sprite(int(1500 * SS), col, 64).resize((int(1500 * SS), int(760 * SS)))
        for dx in (-W, 0, W):
            img.alpha_composite(sp, (int(fx * W + dx - 750 * SS), int(-160 * SS)))
        sp2 = glow_sprite(int(760 * SS), col, 44).resize((int(760 * SS), int(430 * SS)))
        for dx in (-W, 0, W):
            img.alpha_composite(sp2, (int(fx * W + dx - 380 * SS), int(-90 * SS)))
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for fx, col in fields:
        for _ in range(85):
            cx = rng.gauss(fx * W, W * 0.085)
            wd = rng.uniform(2.0, 9.0) * SS
            ln = rng.uniform(0.30, 0.78) * H
            a0 = rng.randint(10, 40)
            y0 = rng.uniform(0, 0.06) * H
            steps = 9
            for s_i in range(steps):
                t0 = s_i / steps; t1 = (s_i + 1) / steps
                a = int(a0 * (1 - t0) ** 1.7)
                for dx in (-W, 0, W):
                    d.rectangle([cx + dx - wd / 2 * (1 + t0 * 0.7), y0 + ln * t0, cx + dx + wd / 2 * (1 + t0 * 0.7), y0 + ln * t1 + 1], fill=col + (a,))
    for _ in range(70):
        cx = rng.uniform(0, W); wd = rng.uniform(2, 6) * SS; ln = rng.uniform(0.2, 0.5) * H
        for dx in (-W, 0, W):
            d.rectangle([cx + dx - wd / 2, 0, cx + dx + wd / 2, ln], fill=(200, 224, 255, rng.randint(5, 13)))
    for gy in (0.36, 0.66):
        for i in range(26):
            a = int(46 * math.sin(i / 25 * math.pi))
            d.rectangle([0, (gy - 0.055 + i * 0.0044) * H, W, (gy - 0.05 + i * 0.0044) * H], fill=(2, 3, 6, a))
    for x in range(0, W, 190 * SS):
        d.rectangle([x, 0.497 * H, x + 128 * SS, 0.503 * H], fill=(226, 232, 238, 66))
    for fy, a in [(0.16, 9), (0.55, 7), (0.85, 5)]:
        d.rectangle([0, fy * H, W, (fy + 0.05) * H], fill=(160, 190, 235, a))
    ov = ov.filter(ImageFilter.GaussianBlur(2.2 * SS))  # melt streak edges into smears
    img.alpha_composite(ov)
    # speckle straight onto the opaque base, pre-mixed low-contrast colours
    d = ImageDraw.Draw(img)
    for _ in range(10000):
        x = rng.uniform(0, W); y = rng.uniform(0, H); r = rng.uniform(0.7, 1.9) * SS
        c = (52, 60, 84, 255) if rng.random() < 0.6 else (2, 3, 6, 255)
        for dx in (-W, 0, W):
            d.ellipse([x + dx - r, y - r, x + dx + r, y + r], fill=c)
    return img.convert("RGB").resize((3840, 1230), Image.LANCZOS)

def main():
    out = sys.argv[1]
    only = sys.argv[2] if len(sys.argv) > 2 else None
    rng = random.Random(9935)
    if only in (None, "sky"):
        build_sky(rng).save(out + "/desert-sky.webp", quality=84, method=6)
        print("sky done", flush=True)
    if only in (None, "far"):
        build_far(rng).save(out + "/desert-far.webp", quality=84, method=6)
        print("far done", flush=True)
    if only in (None, "near"):
        build_near(rng).save(out + "/desert-near.webp", quality=84, method=6)
        print("near done", flush=True)
    if only in (None, "asphalt"):
        build_asphalt(rng).save(out + "/asphalt.webp", quality=84, method=6)
        print("asphalt done", flush=True)

if __name__ == "__main__":
    main()
