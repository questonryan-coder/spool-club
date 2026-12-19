#!/usr/bin/env python3
"""Re-art processing: studio scene -> game art set (side/cut/front/rear/card).
Matte via rembg (u2net + alpha matting), alpha cleanup, trim to content,
ground line = alpha bottom. Outputs match the fleet's dimensions:
side 1400w webp, cut 700w webp, front/rear 1280w webp, card 1200x800 jpg.
Zoom QA crops are written to qa/ for pixel-evidence."""
import os, sys
from PIL import Image
from rembg import remove, new_session

ROOT = os.path.expanduser('~/workspace/spool-club-v9845')
RAW = os.path.join(ROOT, 'marketing', 'reart-v9849', 'raw')
QA = os.path.join(ROOT, 'marketing', 'reart-v9849', 'qa')
os.makedirs(QA, exist_ok=True)
CARS = ['stoolracer', 'mowmonster', 'snowkart', 'hydrofang', 'wavefang']
session = new_session('isnet-general-use')  # u2net kept the studio backdrop as a plate behind open-frame machines; isnet does not (verified on stoolracer)

def clean_alpha(im):
    """Kill faint matte noise: alpha < 14 -> 0; > 242 -> 255. Kills halo specks."""
    a = im.getchannel('A')
    a = a.point(lambda v: 0 if v < 14 else (255 if v > 242 else v))
    im.putalpha(a)
    return im

def matte(scene_path):
    src = Image.open(scene_path).convert('RGB')
    out = remove(src, session=session, alpha_matting=True,
                 alpha_matting_foreground_threshold=240,
                 alpha_matting_background_threshold=18,
                 alpha_matting_erode_size=12)
    return clean_alpha(out.convert('RGBA'))

def trim(im):
    bbox = im.getchannel('A').getbbox()
    return im.crop(bbox) if bbox else im

def save_webp(im, path):
    im.save(path, 'WEBP', quality=92, method=6)
    print(' ', path.replace(ROOT + '/', ''), im.size, os.path.getsize(path))

def zoom_qa(im, name):
    """300x300 crops at 2x from three edge zones: nose/front-bottom, top, rear-bottom."""
    w, h = im.size
    zones = {'front': (max(0, w - 320), max(0, h - 320)), 'top': (w // 2 - 160, 0), 'rear': (20, max(0, h - 320))}
    for z, (x, y) in zones.items():
        crop = im.crop((x, y, min(w, x + 320), min(h, y + 320)))
        bg = Image.new('RGBA', crop.size, (11, 14, 23, 255))  # game navy
        bg.alpha_composite(crop)
        bg.convert('RGB').resize((640, 640), Image.NEAREST).save(os.path.join(QA, f'{name}-{z}.png'))
    print('  qa crops ->', name)

only = sys.argv[1:] or CARS
for car in CARS:
    if car not in only:
        continue
    print(car)
    side_scene = os.path.join(RAW, f'{car}-side-scene.webp')
    side = trim(matte(side_scene))
    side1400 = side.resize((1400, round(side.height * 1400 / side.width)), Image.LANCZOS)
    save_webp(side1400, os.path.join(ROOT, 'art', 'side', f'{car}.webp'))
    side1400.resize((700, round(side1400.height / 2)), Image.LANCZOS).save(
        os.path.join(ROOT, 'art', 'cut', f'{car}.webp'), 'WEBP', quality=92, method=6)
    print('  cut 700w written')
    zoom_qa(side1400, f'{car}-side')
    for view in ['front', 'rear']:
        m = trim(matte(os.path.join(RAW, f'{car}-{view}-scene.webp')))
        m1280 = m.resize((1280, round(m.height * 1280 / m.width)), Image.LANCZOS)
        save_webp(m1280, os.path.join(ROOT, 'art', view, f'{car}.webp'))
    card = Image.open(side_scene).convert('RGB').resize((1200, 800), Image.LANCZOS)
    card_path = os.path.join(ROOT, 'art', 'bikes', f'{car}.jpg')
    card.save(card_path, 'JPEG', quality=88)
    print(' ', card_path.replace(ROOT + '/', ''), os.path.getsize(card_path))
print('DONE')
