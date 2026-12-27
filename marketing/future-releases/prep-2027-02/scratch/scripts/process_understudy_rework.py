# Adapted from prep-2027-01/scratch/scripts/process_new.py for the February batch.
# Method identical: rembg (isnet-general-use) cutout -> alpha SOLIDIFIED
# (ramp hard, floor at 16; v9873 lesson) -> master = native-resolution solidified
# cutout content (PNG, no upscale, no resize) -> sprite composed on transparent
# canvas at January side geometry: canvas 2800 wide, content 2746 wide,
# content bottom 12px above canvas bottom, 40px headroom above. WebP q92 m6.
import os
from PIL import Image
from rembg import remove, new_session

BASE = '/home/hatch/workspace/spool-club-v9845/marketing/future-releases/prep-2027-02'
RAW = f'{BASE}/scratch/raw'
session = new_session('isnet-general-use')

CW, TW = 2800, 2746
TOP, BOT = 40, 12

gen = Image.open(f'{RAW}/gen-understudy-side-rework.webp').convert('RGB')
print(f'raw generation: {gen.width}x{gen.height}')
cut = remove(gen, session=session)
a = cut.getchannel('A').point(lambda v: 0 if v < 16 else min(255, v * 4))
cut.putalpha(a)
gb = cut.getchannel('A').getbbox()
content_native = cut.crop(gb)
print(f'native cutout content: {content_native.width}x{content_native.height}; bbox {gb}')

os.makedirs(f'{BASE}/art/master', exist_ok=True)
master = f'{BASE}/art/master/understudy-master.png'
content_native.save(master)
print(f'master banked: {master} {content_native.width}x{content_native.height}')

content = content_native.resize((TW, round(content_native.height * TW / content_native.width)), Image.LANCZOS)
canvas = Image.new('RGBA', (CW, content.height + TOP + BOT), (0, 0, 0, 0))
canvas.paste(content, ((CW - TW) // 2, TOP), content)
os.makedirs(f'{BASE}/art/side', exist_ok=True)
out = f'{BASE}/art/side/understudy.webp'
tmp = out + '.tmp.webp'
canvas.save(tmp, 'WEBP', quality=92, method=6)
os.replace(tmp, out)
bb = Image.open(out).getchannel('A').getbbox()
print(f"understudy/side: canvas {canvas.width}x{canvas.height}; content {bb[2]-bb[0]}x{bb[3]-bb[1]}; bbox {bb}")
print('PROCESS DONE')
