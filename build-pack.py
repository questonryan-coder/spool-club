#!/usr/bin/env python3
"""Spool Club Season 1 Collector Cards pack builder.
Cover + 6 pages of 3x3 print-and-cut cards (48 cars) + 4 poster pages + back page."""
import json, os, sys
from fpdf import FPDF

ROOT = os.path.dirname(os.path.abspath(__file__))
TOKEN = open('/tmp/pack-token.txt').read().strip()
OUT = os.path.join(ROOT, 'downloads', TOKEN, 'spool-club-season1-collector-cards.pdf')
DATA = json.load(open('/tmp/pack-data.json'))

FONT_DIR = '/usr/share/fonts/truetype/dejavu/'
INK = (232, 238, 246); MUT = (154, 167, 184); BG = (10, 12, 16); CARD = (16, 20, 27)
LINE = (35, 43, 56); BLUE = (77, 163, 255); GOLD = (245, 197, 66)
RARITY_COLORS = {'Legendary': (245, 197, 66), 'Epic': (139, 92, 246), 'Rare': (77, 163, 255), 'Common': (154, 167, 184)}

def fmt_val(k):
    return ('$' + (str(round(k / 100) / 10) + 'M')) if k >= 1000 else ('$' + str(k) + 'k')

class Pack(FPDF):
    pass

pdf = Pack(orientation='P', unit='mm', format='Letter')
pdf.set_auto_page_break(False)
pdf.add_font('dejavu', '', FONT_DIR + 'DejaVuSans.ttf')
pdf.add_font('dejavu', 'B', FONT_DIR + 'DejaVuSans-Bold.ttf')
W, H = 215.9, 279.4

def bgfill():
    pdf.set_fill_color(*BG); pdf.rect(0, 0, W, H, 'F')

# ---------- COVER ----------
pdf.add_page(); bgfill()
hero = os.path.join(ROOT, 'art', 'hero.jpg')
pdf.image(hero, x=0, y=0, w=W, h=W * 1080 / 1920 if False else 121.5)
pdf.set_y(132)
pdf.set_font('dejavu', 'B', 34); pdf.set_text_color(*INK)
pdf.cell(W, 14, 'SPOOL CLUB', align='C', new_x='LMARGIN', new_y='NEXT')
pdf.set_font('dejavu', 'B', 17); pdf.set_text_color(*BLUE)
pdf.cell(W, 10, 'SEASON 1 COLLECTOR CARDS', align='C', new_x='LMARGIN', new_y='NEXT')
pdf.set_font('dejavu', '', 12); pdf.set_text_color(*MUT)
pdf.set_y(168)
pdf.cell(W, 7, 'All 48 twin-turbo legends - specs, stories, and club values.', align='C', new_x='LMARGIN', new_y='NEXT')
pdf.cell(W, 7, 'Print the card pages, cut along the guides, and build your paper garage.', align='C', new_x='LMARGIN', new_y='NEXT')
pdf.set_y(196); pdf.set_font('dejavu', 'B', 12); pdf.set_text_color(*GOLD)
pdf.cell(W, 7, 'PLUS: 4 FULL-PAGE ART POSTERS', align='C', new_x='LMARGIN', new_y='NEXT')
pdf.set_y(252); pdf.set_font('dejavu', '', 9.5); pdf.set_text_color(*MUT)
pdf.cell(W, 6, 'A Built to Boost production - built-to-boost-shop.fourthwall.com', align='C', new_x='LMARGIN', new_y='NEXT')
pdf.cell(W, 6, 'Car names and model marks belong to their makers. Specs are factory figures; values are club estimates.', align='C')

# ---------- CARD PAGES ----------
CW, CH, GX, GY = 63.5, 88.9, 2.0, 2.0
X0 = (W - (3 * CW + 2 * GX)) / 2
Y0 = (H - (3 * CH + 2 * GY)) / 2

def draw_card(c, x, y):
    pdf.set_fill_color(*CARD); pdf.set_draw_color(*LINE)
    pdf.rect(x, y, CW, CH, 'DF')
    rc = RARITY_COLORS[c['rarity']]
    pdf.set_fill_color(*rc); pdf.rect(x, y, CW, 8, 'F')
    pdf.set_xy(x + 3, y + 1.6); pdf.set_font('dejavu', 'B', 8.5); pdf.set_text_color(10, 12, 16)
    pdf.cell(CW - 20, 5, c['rarity'].upper())
    pdf.set_xy(x + CW - 20, y + 1.6); pdf.set_font('dejavu', 'B', 8.5)
    pdf.cell(17, 5, '#' + str(c['n']) + ' / 48', align='R')
    pdf.set_text_color(*INK); pdf.set_xy(x + 3, y + 10.5); pdf.set_font('dejavu', 'B', 10.5)
    pdf.multi_cell(CW - 6, 4.6, c['name'], align='L')
    yy = pdf.get_y()
    pdf.set_xy(x + 3, yy); pdf.set_font('dejavu', '', 8); pdf.set_text_color(*MUT)
    pdf.cell(CW - 6, 4, c['years'] + '  -  ' + c['set'])
    specs = [
        ('ENGINE', c['engine']),
        ('POWER', str(c['hp']) + ' hp'),
        ('TORQUE', str(c['tq']) + ' lb-ft'),
        ('0-60', str(c['zero']) + ' s'),
        ('TOP SPEED', str(c['top']) + ' mph'),
    ]
    sy = y + 30
    for label, val in specs:
        pdf.set_xy(x + 3, sy); pdf.set_font('dejavu', '', 6.8); pdf.set_text_color(*MUT)
        pdf.cell(20, 3.8, label)
        pdf.set_xy(x + 23, sy); pdf.set_font('dejavu', 'B', 7.6); pdf.set_text_color(*INK)
        pdf.cell(CW - 26, 3.8, val)
        sy += 4.4
    story = c['story']
    if len(story) > 235: story = story[:232].rsplit(' ', 1)[0] + '...'
    pdf.set_xy(x + 3, y + 53.5); pdf.set_font('dejavu', '', 6.9); pdf.set_text_color(198, 212, 228)
    pdf.multi_cell(CW - 6, 3.4, story)
    pdf.set_draw_color(*LINE); pdf.line(x + 3, y + CH - 9, x + CW - 3, y + CH - 9)
    pdf.set_xy(x + 3, y + CH - 7.4); pdf.set_font('dejavu', 'B', 8); pdf.set_text_color(*GOLD)
    pdf.cell(CW - 6, 4, 'CLUB VALUE ' + fmt_val(c['val']))

for p in range(6):
    pdf.add_page(); bgfill()
    pdf.set_draw_color(70, 80, 96)
    for r in range(3):
        for col in range(3):
            idx = p * 9 + r * 3 + col
            if idx >= len(DATA): break
            draw_card(DATA[idx], X0 + col * (CW + GX), Y0 + r * (CH + GY))

# ---------- POSTER PAGES ----------
for art, title in [('hero.jpg', 'THE TWINS'), ('biturbo.jpg', 'MASERATI BITURBO - DAY 1'),
                   ('gto288.jpg', 'FERRARI 288 GTO - DAY 2'), ('f40.jpg', 'FERRARI F40')]:
    pdf.add_page(); bgfill()
    pdf.image(os.path.join(ROOT, 'art', art), x=10, y=18, w=W - 20)
    pdf.set_y(18 + (W - 20) * 0.5625 + 8)
    pdf.set_font('dejavu', 'B', 15); pdf.set_text_color(*INK)
    pdf.cell(W, 9, title, align='C', new_x='LMARGIN', new_y='NEXT')
    pdf.set_font('dejavu', '', 10); pdf.set_text_color(*MUT)
    pdf.cell(W, 6, 'SPOOL CLUB - SEASON 1', align='C')

# ---------- BACK PAGE ----------
pdf.add_page(); bgfill()
pdf.set_y(30); pdf.set_font('dejavu', 'B', 20); pdf.set_text_color(*INK)
pdf.cell(W, 10, 'HOW THE CLUB WORKS', align='C', new_x='LMARGIN', new_y='NEXT')
pdf.set_font('dejavu', '', 11.5); pdf.set_text_color(198, 212, 228)
lines = [
    'One legendary twin-turbo car drops every day at spool club HQ online.',
    'Collect it into your Dream Garage, or pass and chase it later in the Vault.',
    'Earn Spool Coins in the Auction Game, the Paddock Quiz, and Spec Showdown.',
    'Stake coins on your auction calls. Miss a day? The Vault sells second chances.',
    '',
    'CLUB RANKS',
    'Rookie (1) - Boost Junkie (5) - Paddock Regular (10) - Spool Royalty (18)',
    'Twin-Turbo Royalty (28) - Club Legend (40)',
    '',
    'Play free, every day:',
    'questonryan-coder.github.io/spool-club',
    '',
    'The garage made real - twin-turbo apparel from Built to Boost:',
    'built-to-boost-shop.fourthwall.com',
]
for ln in lines:
    pdf.cell(W, 7.5, ln, align='C', new_x='LMARGIN', new_y='NEXT')

os.makedirs(os.path.dirname(OUT), exist_ok=True)
pdf.output(OUT)
print('PDF built:', OUT, os.path.getsize(OUT), 'bytes,', pdf.pages_count, 'pages')
