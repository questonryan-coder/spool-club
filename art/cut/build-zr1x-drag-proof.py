from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageFont
import numpy as np
base='/home/hatch/workspace/spool-club'
src=Image.open(f'{base}/merch/monsters/zr1x-tee.png').convert('RGB').resize((2048,562),Image.LANCZOS)
W,H=src.size
poly=[(2,81),(4,75),(5,66),(7,54),(10,45),(16,38),(24,34),(31,26),(37,13),(43,5.5),(53,3),(61,7.5),(70,13),(78,18),(81,11),(87,5.5),(95,4.5),(93.5,12),(89,16),(91.5,23),(93,35),(93.5,52),(92.5,70),(91,80),(88.5,85),(85,89),(80,93.5),(74,89),(70,84.5),(40,83.5),(33,87),(27,93.5),(19,93.5),(13.5,87),(7,85),(3,84)]
mask=Image.new('L',(W,H),0); d=ImageDraw.Draw(mask)
d.polygon([(x/100*W,y/100*H) for x,y in poly],fill=255)
# exhaust flame blob
d.ellipse([0.915*W,0.66*H,0.995*W,0.84*H],fill=200)
mask=mask.filter(ImageFilter.GaussianBlur(3))
car=ImageEnhance.Brightness(src).enhance(1.22)
car=ImageEnhance.Contrast(car).enhance(1.10)
car=ImageEnhance.Color(car).enhance(1.22)
arr=np.array(car).astype(np.float32)
# kill thin annotation lines: bright desaturated pixels inside mask -> replace with local dark tone
r,g,b=arr[...,0],arr[...,1],arr[...,2]
mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b)
line=(mx>195)&((mx-mn)<38)
# exclude legit bright: roof highlights are purple (saturated) so safe; taillight red saturated
line_img=Image.fromarray((line*255).astype('uint8')).filter(ImageFilter.MaxFilter(5))
lm=np.array(line_img)>0
dark=np.array(car.filter(ImageFilter.MedianFilter(15))).astype(np.float32)*0.75
arr[lm]=dark[lm]
# purple glow boost
r,g,b=arr[...,0],arr[...,1],arr[...,2]
purple=np.clip((b-90)/120,0,1)*np.clip((r-g+40)/80,0,1)
glow=np.zeros_like(arr); glow[...,0]=purple*150; glow[...,1]=purple*35; glow[...,2]=purple*255
glow=np.array(Image.fromarray(glow.astype('uint8')).filter(ImageFilter.GaussianBlur(18))).astype(np.float32)
m=np.array(mask).astype(np.float32)/255
out=np.clip(arr+glow*0.32*m[...,None],0,255)
glass=Image.new('L',(W,H),0); gd=ImageDraw.Draw(glass)
gd.polygon([(x/100*W,y/100*H) for x,y in [(36,16),(43,7),(53,5),(60,9),(62,20),(58,30),(40,34),(35,28)]],fill=255)
glass=glass.filter(ImageFilter.GaussianBlur(8))
gm=np.array(glass).astype(np.float32)/255
out=out*(1-gm[...,None]*0.72)+np.array([38,16,66],np.float32)*(gm[...,None]*0.72)
rgba=Image.fromarray(np.clip(out,0,255).astype('uint8')).convert('RGBA')
rgba.putalpha(mask)
# crop to bbox, mirror -> nose right
bbox=rgba.getchannel('A').getbbox(); rgba=rgba.crop(bbox)
rgba=rgba.transpose(Image.FLIP_LEFT_RIGHT)
# size comparable: width 1240 (2x game 620) keep detail
rgba=rgba.resize((1240,round(rgba.height*1240/rgba.width)),Image.LANCZOS)
rgba.save(f'{base}/art/cut/zr1xv4e-v2-proof.png')
print('cutout',rgba.size)

def lane(w,h,streaks=False):
    img=Image.new('RGB',(w,h),(13,16,21)); d=ImageDraw.Draw(img,'RGBA')
    for y in range(h):
        t=y/h; c=(int(16+8*t),int(19+9*t),int(26+13*t)); d.line([(0,y),(w,y)],fill=c)
    # top wall line
    d.rectangle([0,0,w,4],fill=(160,175,200,110)); d.rectangle([0,5,w,8],fill=(160,175,200,36))
    # dashed verticals (distance markers)
    for x in range(46,w,50):
        d.rectangle([x,10,x+4,h],fill=(255,255,255,20))
    # gold stripe 72-76%
    d.rectangle([0,int(h*.72),w,int(h*.76)],fill=(245,197,66,72))
    if streaks:
        rng=np.random.default_rng(7)
        for _ in range(90):
            y=rng.integers(10,h-6); x=rng.integers(0,w-220); ln=rng.integers(60,240)
            a=rng.integers(14,60); col=(200,215,255,a) if rng.random()>.25 else (245,197,66,a)
            d.line([(x,y),(x+ln,y)],fill=col,width=2)
    return img

def shadow(img,cx,cy,w):
    sh=Image.new('RGBA',img.size,(0,0,0,0)); d=ImageDraw.Draw(sh)
    d.ellipse([cx-w//2,cy-12,cx+w//2,cy+14],fill=(0,0,0,170))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))

f40=Image.open(f'{base}/art/side/f40.png').convert('RGBA')
# f40 side art direction check assumed nose-left like others -> mirror to right
pass # side art already nose-right

def scene(streaks=False):
    W2,H2=1400,560
    img=lane(W2,H2,streaks).convert('RGBA'); d=ImageDraw.Draw(img)
    # far lane rival smaller, higher
    riv=f40.resize((560,round(f40.height*560/f40.width)),Image.LANCZOS)
    shadow(img,430,238,520); img.alpha_composite(riv,(150,238-riv.height))
    d.line([(0,252),(W2,252)],fill=(255,255,255,60),width=3)
    # near lane ZR1X hero
    hero=rgba.resize((980,round(rgba.height*980/rgba.width)),Image.LANCZOS)
    shadow(img,760,508,920); img.alpha_composite(hero,(270,508-hero.height))
    return img.convert('RGB')

scene(False).save(f'{base}/art/cut/zr1x-drag-proof.jpg',quality=92)
scene(True).save(f'{base}/art/cut/zr1x-drag-proof-motion.jpg',quality=92)

# compare: current (as game mirrors it) vs new, same lane, game-ish scale
old=Image.open(f'{base}/art/cut/zr1xv4e.png').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT)
def panel(car,label):
    W2,H2=1000,340; img=lane(W2,H2).convert('RGBA')
    c=car.resize((860,round(car.height*860/car.width)),Image.LANCZOS)
    shadow(img,500,302,820); img.alpha_composite(c,(70,302-c.height))
    d=ImageDraw.Draw(img); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',34)
    d.text((24,16),label,fill=(245,197,66),font=f)
    return img.convert('RGB')
comp=Image.new('RGB',(1000,680))
comp.paste(panel(old,'NOW — rectangular crop, crowd + lines'),(0,0))
comp.paste(panel(rgba,'V2 PROOF — mirrored clean cutout'),(0,340))
comp.save(f'{base}/art/cut/zr1x-drag-compare.jpg',quality=92)
print('done')
