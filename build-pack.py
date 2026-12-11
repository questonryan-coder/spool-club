#!/usr/bin/env python3
"""Spool Club Season 1 Collector Cards pack builder v2 (Dec 11, 2026).
Cover + print instructions + 6 pages of 3x3 print-and-cut cards WITH car art
(48 cars, 2.5x3.5in) + 4 full-bleed poster pages + back page.
Data read live from cars.js so specs/art never drift from the game."""
import json, os, subprocess, tempfile
from PIL import Image, ImageFilter, ImageEnhance
from fpdf import FPDF

ROOT = os.path.dirname(os.path.abspath(__file__))
TOKEN = '7e7a07d7c430e0ff'  # download path token (PACK-NOTES.md); Stripe redirect target
OUT = os.path.join(ROOT, 'downloads', TOKEN, 'spool-club-season1-collector-cards.pdf')
TMP = tempfile.mkdtemp(prefix='spool-pack-')

# --- data straight from the game ---
js = ("const fs=require('fs');"
      "eval(fs.readFileSync('cars.js','utf8').replace('const CARS','global.CARS').split('const SETS')[0]);"
      "console.log(JSON.stringify(CARS))")
DATA = json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT))
assert len(DATA) == 48, len(DATA)
for i, c in enumerate(DATA):
    c['n'] = i + 1
    assert c.get('art') and os.path.exists(os.path.join(ROOT, c['art'])), c['id']

FONT_DIR = '/usr/share/fonts/truetype/dejavu/'
INK = (232, 238, 246); MUT = (154, 167, 184); BG = (10, 12, 16); CARD = (16, 20, 27)
LINE = (35, 43, 56); BLUE = (77, 163, 255); GOLD = (245, 197, 66)
RARITY_COLORS = {'Legendary': (245, 197, 66), 'Epic': (139, 92, 246),
                 'Rare': (77, 163, 255), 'Common': (154, 167, 184)}

def fmt_val(k):
    return ('$' + (str(round(k / 100) / 10) + 'M')) if k >= 1000 else ('$' + str(k) + 'k')

# --- image prep ---
def card_art(src, dst, aspect=59.5 / 24.0):
    """Crop to card window aspect, biased low (cars sit low in frame).
    Width is never cropped, so the whole car stays in frame."""
    im = Image.open(src).convert('RGB')
    w, h = im.size
    ch = int(w / aspect)
    if ch <= h:
        y0 = int((h - ch) * 0.82)
        im = im.crop((0, y0, w, y0 + ch))
    im = im.resize((760, int(760 / aspect)), Image.LANCZOS)
    im.save(dst, quality=82)
    return dst

def poster_art(src, dst, W=1700, H=2200):
    """Full-bleed Letter portrait poster: blurred/darkened art fills the whole
    page edge-to-edge, sharp complete art band across the middle."""
    im = Image.open(src).convert('RGB')
    # background: cover-crop to portrait, blur + darken
    scale = max(W / im.width, H / im.height)
    bg = im.resize((int(im.width * scale) + 1, int(im.height * scale) + 1), Image.LANCZOS)
    x = (bg.width - W) // 2; y = (bg.height - H) // 2
    bg = bg.crop((x, y, x + W, y + H)).filter(ImageFilter.GaussianBlur(28))
    bg = ImageEnhance.Brightness(bg).enhance(0.42)
    # sharp band, full width, complete car
    band_h = int(W * im.height / im.width)
    band = im.resize((W, band_h), Image.LANCZOS)
    top = int(H * 0.30)
    bg.paste(band, (0, top))
    # soft edge blends above/below band
    for i in range(60):
        a = i / 60.0
        for yy, src_row in ((top - 60 + i, band.crop((0, 0, W, 1))),
                            (top + band_h + i, band.crop((0, band_h - 1, W, band_h)))):
            if 0 <= yy < H:
                bg.paste(Image.blend(bg.crop((0, yy, W, yy + 1)), src_row, a), (0, yy))
    bg.save(dst, quality=84)
    return dst

pdf = FPDF(orientation='P', unit='mm', format='Letter')
pdf.set_auto_page_break(False)
pdf.set_title('Spool Club - Season 1 Collector Cards')
pdf.set_author('Built to Boost')
pdf.add_font('dejavu', '', FONT_DIR + 'DejaVuSans.ttf')
pdf.add_font('dejavu', 'B', FONT_DIR + 'DejaVuSans-Bold.ttf')
W, H = 215.9, 279.4

def bgfill():
    pdf.set_fill_color(*BG); pdf.rect(0, 0, W, H, 'F')

# ---------- COVER ----------
pdf.add_page(); bgfill()
pdf.image(os.path.join(ROOT, 'art', 'hero.jpg'), x=0, y=0, w=W, h=143.9)
pdf.set_y(152)
pdf.set_font('dejavu', 'B', 34); pdf.set_text_color(*INK)
pdf.cell(W, 14, 'SPOOL CLUB', align='C', new_x='LMARGIN', new_y='NEXT')
pdf.set_font('dejavu', 'B', 17); pdf.set_text_color(*BLUE)
pdf.cell(W, 10, 'SEASON 1 COLLECTOR CARDS', align='C', new_x='LMARGIN', new_y='NEXT')
pdf.set_font('dejavu', '', 12); pdf.set_text_color(*MUT); pdf.set_y(184)
pdf.cell(W, 7, 'All 48 twin-turbo legends - artwork, specs, stories, and club values.', align='C', new_x='LMARGIN', new_y='NEXT')
pdf.cell(W, 7, 'Print at 100%, cut along the guides, build your paper garage.', align='C', new_x='LMARGIN', new_y='NEXT')
pdf.set_y(206); pdf.set_font('dejavu', 'B', 12); pdf.set_text_color(*GOLD)
pdf.cell(W, 7, 'PLUS: 4 FULL-PAGE ART POSTERS', align='C', new_x='LMARGIN', new_y='NEXT')
pdf.set_y(254); pdf.set_font('dejavu', '', 9.5); pdf.set_text_color(*MUT)
pdf.cell(W, 6, 'Play free every day: spoolclubcars.com', align='C', new_x='LMARGIN', new_y='NEXT')
pdf.cell(W, 6, 'Car names and model marks belong to their makers. Specs are factory figures; values are club estimates.', align='C')

# ---------- PRINT INSTRUCTIONS ----------
pdf.add_page(); bgfill()
pdf.set_y(24); pdf.set_font('dejavu', 'B', 22); pdf.set_text_color(*INK)
pdf.cell(W, 11, 'HOW TO PRINT', align='C', new_x='LMARGIN', new_y='NEXT')
steps = [
    ('1. Print at 100% (Actual Size)', 'In the print dialog choose "Actual size" / 100% scale - never "Fit" or "Shrink". The cards are exact trading-card size, 2.5 x 3.5 inches, only at 100%.'),
    ('2. Paper', 'Card pages: heavy matte cardstock (80-110 lb / 216-300 gsm) feels like real cards. Posters: photo paper or heavy matte. Plain paper works too - cards will just be floppier.'),
    ('3. Borderless if you have it', 'Pages are dark edge-to-edge. Turn on "Borderless" printing if your printer offers it; without it you will get a thin white frame - the cards and posters still print complete.'),
    ('4. Color + quality', 'Color, "Best" / "High" quality. Let sheets dry a minute before stacking - dark pages use a lot of ink.'),
    ('5. Cut the cards', 'Cut along the light guide lines around each card (pages 3-8). A paper trimmer or ruler + craft knife gives the cleanest edges. Round the corners with a corner punch if you want the real-card feel.'),
    ('6. Sleeve them', 'Finished cards fit standard trading-card sleeves and 9-pocket binder pages.'),
]
y = 44
for head, body in steps:
    pdf.set_xy(22, y); pdf.set_font('dejavu', 'B', 13); pdf.set_text_color(*GOLD)
    pdf.cell(W - 44, 7, head, new_x='LMARGIN', new_y='NEXT')
    pdf.set_x(22); pdf.set_font('dejavu', '', 11); pdf.set_text_color(198, 212, 228)
    pdf.multi_cell(W - 44, 5.6, body)
    y = pdf.get_y() + 7
pdf.set_xy(22, y + 2); pdf.set_font('dejavu', '', 10.5); pdf.set_text_color(*MUT)
pdf.multi_cell(W - 44, 5.4, 'What is inside: 48 collector cards (6 pages) + 4 full-page posters - The Twins, Maserati Biturbo, Ferrari 288 GTO, Ferrari F40.')

# ---------- CARD PAGES ----------
CW, CH, GX, GY = 63.5, 88.9, 3.0, 2.0
X0 = (W - (3 * CW + 2 * GX)) / 2
Y0 = (H - (3 * CH + 2 * GY)) / 2

def draw_card(c, x, y):
    pdf.set_fill_color(*CARD); pdf.set_draw_color(*LINE)
    pdf.rect(x, y, CW, CH, 'DF')
    rc = RARITY_COLORS[c['rarity']]
    pdf.set_fill_color(*rc); pdf.rect(x, y, CW, 7, 'F')
    pdf.set_xy(x + 3, y + 1.4); pdf.set_font('dejavu', 'B', 8.5); pdf.set_text_color(10, 12, 16)
    pdf.cell(CW - 22, 4.6, c['rarity'].upper())
    pdf.set_xy(x + CW - 22, y + 1.4)
    pdf.cell(19, 4.6, '#' + str(c['n']) + ' / 48', align='R')
    # artwork window - complete car, full width
    art = card_art(os.path.join(ROOT, c['art']), os.path.join(TMP, c['id'] + '.jpg'))
    pdf.image(art, x=x + 2, y=y + 8.5, w=CW - 4, h=24)
    pdf.set_draw_color(*rc); pdf.rect(x + 2, y + 8.5, CW - 4, 24, 'D')
    # name + years/set
    pdf.set_text_color(*INK); pdf.set_xy(x + 3, y + 33.6)
    pdf.set_font('dejavu', 'B', 10 if len(c['name']) <= 24 else 8.8)
    pdf.multi_cell(CW - 6, 4.3, c['name'], align='L')
    pdf.set_xy(x + 3, y + 42.4); pdf.set_font('dejavu', '', 7.8); pdf.set_text_color(*MUT)
    pdf.cell(CW - 6, 4, c['years'] + '  -  ' + c['set'])
    # specs: engine row + 2x2 grid
    pdf.set_xy(x + 3, y + 47); pdf.set_font('dejavu', '', 6.6); pdf.set_text_color(*MUT)
    pdf.cell(15, 3.8, 'ENGINE')
    pdf.set_xy(x + 18, y + 47); pdf.set_text_color(*INK)
    esz = 7.3
    pdf.set_font('dejavu', 'B', esz)
    while pdf.get_string_width(c['engine']) > CW - 22 and esz > 5.4:
        esz -= 0.3; pdf.set_font('dejavu', 'B', esz)
    pdf.cell(CW - 21, 3.8, c['engine'])
    grid = [('POWER', str(c['hp']) + ' hp'), ('TORQUE', str(c['tq']) + ' lb-ft'),
            ('0-60', str(c['zero']) + ' s'), ('TOP SPEED', str(c['top']) + ' mph')]
    for i, (label, val) in enumerate(grid):
        gx = x + 3 + (i % 2) * (CW / 2 - 1); gy = y + 51.4 + (i // 2) * 4.3
        pdf.set_xy(gx, gy); pdf.set_font('dejavu', '', 6.6); pdf.set_text_color(*MUT)
        pdf.cell(19, 3.8, label)
        pdf.set_xy(gx + 19, gy); pdf.set_font('dejavu', 'B', 7.6); pdf.set_text_color(*INK)
        pdf.cell(CW / 2 - 22, 3.8, val)
    # story
    story = c['story']
    if len(story) > 190: story = story[:187].rsplit(' ', 1)[0] + '...'
    pdf.set_xy(x + 3, y + 60.6); pdf.set_font('dejavu', '', 6.8); pdf.set_text_color(198, 212, 228)
    pdf.multi_cell(CW - 6, 3.3, story)
    # footer
    pdf.set_draw_color(*LINE); pdf.line(x + 3, y + CH - 8.6, x + CW - 3, y + CH - 8.6)
    pdf.set_xy(x + 3, y + CH - 7.2); pdf.set_font('dejavu', 'B', 8); pdf.set_text_color(*GOLD)
    pdf.cell(CW - 6, 4, 'CLUB VALUE ' + fmt_val(c['val']))

for p in range(6):
    pdf.add_page(); bgfill()
    # cut guides: light ticks extending into margins/gaps
    pdf.set_draw_color(90, 102, 120); pdf.set_line_width(0.18)
    rows = min(3, (len(DATA) - p * 9 + 2) // 3)
    for col in range(3):
        gx = X0 + col * (CW + GX)
        for xx in (gx, gx + CW):
            pdf.line(xx, Y0 - 3, xx, Y0 - 0.6)
            pdf.line(xx, Y0 + rows * CH + (rows - 1) * GY + 0.6, xx, Y0 + rows * CH + (rows - 1) * GY + 3)
    for r in range(rows):
        gy = Y0 + r * (CH + GY)
        for yy in (gy, gy + CH):
            pdf.line(X0 - 3, yy, X0 - 0.6, yy)
            pdf.line(X0 + 3 * CW + 2 * GX + 0.6, yy, X0 + 3 * CW + 2 * GX + 3, yy)
    pdf.set_line_width(0.2)
    for r in range(3):
        for col in range(3):
            idx = p * 9 + r * 3 + col
            if idx >= len(DATA): break
            draw_card(DATA[idx], X0 + col * (CW + GX), Y0 + r * (CH + GY))

# ---------- POSTER PAGES (full-bleed) ----------
for art, title, sub in [('hero.jpg', 'THE TWINS', 'TWIN TURBOS - THE WHOLE POINT'),
                        ('biturbo.jpg', 'MASERATI BITURBO', 'DAY 1 - WHERE IT ALL STARTED'),
                        ('gto288.jpg', 'FERRARI 288 GTO', 'DAY 2 - THE F40\u2019S FATHER'),
                        ('f40.jpg', 'FERRARI F40', 'THE POSTER CAR')]:
    pdf.add_page()
    p = poster_art(os.path.join(ROOT, 'art', art), os.path.join(TMP, 'poster-' + art))
    pdf.image(p, x=0, y=0, w=W, h=H)  # edge to edge, no margins
    pdf.set_y(H - 42); pdf.set_font('dejavu', 'B', 26); pdf.set_text_color(*INK)
    pdf.cell(W, 12, title, align='C', new_x='LMARGIN', new_y='NEXT')
    pdf.set_font('dejavu', 'B', 11); pdf.set_text_color(*GOLD)
    pdf.cell(W, 7, sub, align='C', new_x='LMARGIN', new_y='NEXT')
    pdf.set_font('dejavu', '', 9.5); pdf.set_text_color(*MUT)
    pdf.cell(W, 6, 'SPOOL CLUB - SEASON 1 - spoolclubcars.com', align='C')

# ---------- BACK PAGE ----------
pdf.add_page(); bgfill()
pdf.set_y(30); pdf.set_font('dejavu', 'B', 20); pdf.set_text_color(*INK)
pdf.cell(W, 10, 'HOW THE CLUB WORKS', align='C', new_x='LMARGIN', new_y='NEXT')
pdf.set_font('dejavu', '', 11.5); pdf.set_text_color(198, 212, 228)
lines = [
    'One legendary twin-turbo car drops every day at Spool Club.',
    'Collect it into your Dream Garage, or pass and chase it later in the Vault.',
    'Earn Spool Coins in the Auction Game, the Paddock Quiz, and Spec Showdown.',
    'Stake coins on your auction calls. Miss a day? The Vault sells second chances.',
    '',
    'CLUB RANKS',
    'Rookie (1) - Boost Junkie (5) - Paddock Regular (10) - Spool Royalty (18)',
    'Twin-Turbo Royalty (28) - Club Legend (40)',
    '',
    'Play free, every day:',
    'spoolclubcars.com',
    '',
    'The garage made real - twin-turbo apparel from Built to Boost:',
    'built-to-boost-shop.fourthwall.com',
]
for ln in lines:
    pdf.cell(W, 7.5, ln, align='C', new_x='LMARGIN', new_y='NEXT')

os.makedirs(os.path.dirname(OUT), exist_ok=True)
pdf.output(OUT)
print('PDF built:', OUT, os.path.getsize(OUT), 'bytes,', pdf.pages_count, 'pages')
