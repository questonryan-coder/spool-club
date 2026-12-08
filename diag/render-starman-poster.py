from PIL import Image, ImageDraw, ImageFont

BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
GOLD = (245, 197, 66); WHITE = (245, 245, 245); GRAY = (170, 175, 185); BG = (5, 7, 10)
W, H, ART_H = 3600, 5400, 2400

def fit_font(text, max_w, start):
    size = start
    while size > 40:
        f = ImageFont.truetype(BOLD, size)
        if ImageDraw.Draw(Image.new("RGB", (10, 10))).textlength(text, font=f) <= max_w:
            return f
        size -= 10
    return ImageFont.truetype(BOLD, 40)

def tracked(d, cx, y, text, font, fill, track):
    widths = [d.textlength(ch, font=font) for ch in text]
    total = sum(widths) + track * (len(text) - 1)
    x = cx - total / 2
    for ch, w in zip(text, widths):
        d.text((x, y), ch, font=font, fill=fill)
        x += w + track

art = Image.open("art/starman.jpg").convert("RGB").resize((W, ART_H), Image.LANCZOS)
img = Image.new("RGB", (W, H), BG)
img.paste(art, (0, 0))
d = ImageDraw.Draw(img)
d.rectangle([0, ART_H, W, ART_H + 12], fill=GOLD)
name = "TESLA ROADSTER STARMAN"
f = fit_font(name, 3200, 300)
d.text((W / 2, 2620), name, font=f, fill=WHITE, anchor="ma")
f = ImageFont.truetype(BOLD, 150)
d.text((W / 2, 3060), "2008 · IN ORBIT SINCE 2018", font=f, fill=GOLD, anchor="ma")
specs = "0 TURBOS · 0–60: NO AIR UP THERE"
f = fit_font(specs, 3200, 190)
d.text((W / 2, 3380), specs, font=f, fill=WHITE, anchor="ma")
d.rectangle([W / 2 - 400, 3720, W / 2 + 400, 3732], fill=GOLD)
f = ImageFont.truetype(BOLD, 140)
tracked(d, W / 2, 3880, "ZERO TURBOS. STILL IN ORBIT.", f, GOLD, 26)
f = ImageFont.truetype(BOLD, 130)
d.text((W / 2, 4280), "TOP SPEED: ORBITING THE SUN", font=f, fill=WHITE, anchor="ma")
f = ImageFont.truetype(BOLD, 120)
tracked(d, W / 2, 4980, "SPOOL CLUB · EASTER EGG", f, GRAY, 30)
img.save("merch/posters/starman-poster.jpg", quality=92)
print("rendered starman poster")
