# Evidence sheet for #105 Hush Money (PROFILE): the new side beside Cinderbox +
# Crownfire at matched px/m scale (car lengths from slate.json: hushmoney 4.78 m,
# cinderbox 3.94 m, crownfire 4.88 m), plus faithful 1:1 crops from the actual
# sprite pixels (glass, front wheel/arch, hood, exhaust). No resampling of crops.
from PIL import Image, ImageDraw, ImageFont
import os

FEB = '/home/hatch/workspace/spool-club-v9845/marketing/future-releases/prep-2027-02'
JAN = '/home/hatch/workspace/spool-club-v9845/marketing/future-releases/prep-2027-01'
PPM = 400
BG = (18, 19, 24)

def font(sz):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
              '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

def scaled_row(path, length_m, label):
    im = Image.open(path)
    bb = im.getchannel('A').getbbox()
    content = im.crop(bb)
    tw = round(length_m * PPM)
    content = content.resize((tw, round(content.height * tw / content.width)), Image.LANCZOS)
    lab_h = 34
    row = Image.new('RGB', (max(tw, 900), content.height + lab_h), BG)
    row.paste(content, (0, lab_h), content)
    d = ImageDraw.Draw(row)
    d.text((6, 6), label, font=font(24), fill=(230, 220, 150))
    return row

rows = [
    scaled_row(f'{FEB}/art/side/hushmoney.webp', 4.78, 'HUSH MONEY #105 4.78 m (matched scale 400 px/m)'),
    scaled_row(f'{JAN}/art/side/cinderbox.webp', 3.94, 'CINDERBOX #100 3.94 m (January ref, matched scale)'),
    scaled_row(f'{JAN}/art/side/crownfire.webp', 4.88, 'CROWNFIRE #97 4.88 m (January ref, matched scale)'),
]

sp = Image.open(f'{FEB}/art/side/hushmoney.webp')
comp = Image.new('RGB', sp.size, BG)
comp.paste(sp, (0, 0), sp)
CROPS = [
    ('glass 1:1', (1050, 60, 1750, 330)),
    ('front wheel/arch 1:1', (2030, 330, 2580, 824)),
    ('hood 1:1', (1900, 250, 2773, 480)),
    ('exhaust 1:1', (27, 470, 340, 812)),
]
crop_rows = []
for label, box in CROPS:
    c = comp.crop(box)
    lab_h = 30
    row = Image.new('RGB', (max(c.width, 400), c.height + lab_h), BG)
    row.paste(c, (0, lab_h))
    d = ImageDraw.Draw(row)
    d.text((6, 4), label, font=font(22), fill=(230, 220, 150))
    crop_rows.append(row)

all_rows = rows + crop_rows
W = max(r.width for r in all_rows)
H = sum(r.height for r in all_rows) + 16 * len(all_rows)
sheet = Image.new('RGB', (W, H), BG)
y = 0
for r in all_rows:
    sheet.paste(r, (0, y))
    y += r.height + 16
out = f'{FEB}/scratch/hushmoney-evidence.png'
sheet.save(out)
print('evidence', sheet.size, '->', out)
