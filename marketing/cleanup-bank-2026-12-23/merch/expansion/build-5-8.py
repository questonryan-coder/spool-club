#!/usr/bin/env python3
"""Spool Club / Built to Boost merch expansion types 5-8. Specs/story: cars.js only."""
import calendar, json, os, subprocess, textwrap
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage

ROOT = os.path.expanduser("~/workspace/spool-club-v9845")
OUT = os.path.join(ROOT, "merch/expansion")
FB = "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"
BLUE=(0,162,255); CYAN=(80,200,255); GOLD=(216,169,60); WHITE=(245,248,252)
GREY=(170,185,200); DARK=(7,11,18); PANEL=(13,20,32)

def font(sz, bold=True): return ImageFont.truetype(FB if bold else FR, sz)
def fit_font(draw, text, max_w, start, bold=True):
    sz=start
    while sz>10:
        f=font(sz,bold)
        if draw.textlength(text,font=f)<=max_w: return f
        sz-=2
    return font(10,bold)
def ctext(draw, cx, y, text, f, fill=WHITE, spacing=0):
    if spacing:
        w=sum(draw.textlength(c,font=f)+spacing for c in text)-spacing
        x=cx-w/2
        for c in text:
            draw.text((x,y),c,font=f,fill=fill); x+=draw.textlength(c,font=f)+spacing
        return
    draw.text((cx,y),text,font=f,fill=fill,anchor="ma")
def crop_to(im, w, h, fy=0.5, fx=0.5):
    im=im.convert("RGB"); tw,th=w/h, im.width/im.height
    if th>tw:
        nw=int(im.height*tw); x=int((im.width-nw)*fx); box=(x,0,x+nw,im.height)
    else:
        nh=int(im.width/tw); y=int((im.height-nh)*fy); box=(0,y,im.width,y+nh)
    return im.crop(box).resize((w,h), Image.LANCZOS)
def art(name): return Image.open(os.path.join(ROOT,"art",name))

# ---- cars.js (real data only) ----
js = subprocess.check_output(["node","-e",
 'const fs=require("fs");eval(fs.readFileSync("cars.js","utf8")'
 '.replace("const CARS","globalThis.CARS").replace("const SETS","globalThis.SETS")'
 '.replace("const MONSTERS","globalThis.MONSTERS"));'
 'console.log(JSON.stringify({cars:CARS,sets:SETS,monsters:MONSTERS}))'],
 cwd=ROOT, text=True)
DATA=json.loads(js)
BY={c["id"]:c for c in DATA["cars"]}; BY.update({c["id"]:c for c in DATA["monsters"]})
SETS=DATA["sets"]

# ---- keying ----
def badge_rgba():
    im=Image.open(os.path.join(ROOT,"merch/badge.png")).convert("RGB")
    a=np.array(im).astype(int); mask=a.max(axis=2)>24
    ys,xs=np.where(mask); cx=(xs.min()+xs.max())/2; cy=(ys.min()+ys.max())/2
    r=min(xs.max()-xs.min(), ys.max()-ys.min())/2
    box=(int(cx-r),int(cy-r),int(cx+r),int(cy+r))
    sq=im.crop(box).resize((1400,1400),Image.LANCZOS).convert("RGBA")
    m=Image.new("L",(2800,2800),0); ImageDraw.Draw(m).ellipse((2,2,2798,2798),fill=255)
    sq.putalpha(m.resize((1400,1400),Image.LANCZOS))
    return sq
def founding_rgba():
    im=Image.open(os.path.join(ROOT,"merch/founding-member.png")).convert("RGB")
    a=np.array(im).astype(int); lum=a.max(axis=2)
    # solid die-cut silhouette: close gaps in the gold border, fill interior
    # (banner black stays opaque), keep exterior notches transparent
    mask=lum>26
    yy,xx=np.mgrid[-9:10,-9:10]; disk=(xx**2+yy**2)<=81
    sil=ndimage.binary_closing(mask,structure=disk)
    sil=ndimage.binary_fill_holes(sil)
    alpha=(sil*255).astype(np.float32)
    out=im.convert("RGBA"); out.putalpha(Image.fromarray(alpha.astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)))
    return out.crop(out.getbbox())
BADGE=badge_rgba(); FOUNDING=founding_rgba()

def place(canvas, img, max_w, max_h, cx, cy):
    s=min(max_w/img.width, max_h/img.height)
    r=img.resize((int(img.width*s),int(img.height*s)),Image.LANCZOS)
    canvas.alpha_composite(r,(int(cx-r.width/2),int(cy-r.height/2)))
    return r

# ================= 5. KEYCHAINS 1500x1500 transparent =================
d=os.path.join(OUT,"keychains")
c=Image.new("RGBA",(1500,1500),(0,0,0,0)); place(c,BADGE,1300,1300,750,750)
c.save(f"{d}/keychain-01-badge-round.png")
c=Image.new("RGBA",(1500,1500),(0,0,0,0)); place(c,FOUNDING,1280,1280,750,750)
c.save(f"{d}/keychain-02-founding-crest.png")
# turbo-badge variant + EST. 2026 banner
c=Image.new("RGBA",(1500,1500),(0,0,0,0)); place(c,BADGE,1180,1180,750,680)
dr=ImageDraw.Draw(c)
dr.rounded_rectangle((300,1180,1200,1360),radius=36,fill=(5,10,18,255),outline=GOLD+(255,),width=8)
dr.polygon([(300,1220),(205,1270),(300,1320)],fill=(5,10,18,255),outline=GOLD+(255,))
dr.polygon([(1200,1220),(1295,1270),(1200,1320)],fill=(5,10,18,255),outline=GOLD+(255,))
ctext(dr,750,1218,"EST. 2026",font(92),WHITE,spacing=10)
c.save(f"{d}/keychain-03-turbo-badge-est2026.png")

# ================= 6. AIR FRESHENERS 1500x2000 transparent =================
d=os.path.join(OUT,"air-fresheners")
def freshener_base():
    c=Image.new("RGBA",(1500,2000),(0,0,0,0)); dr=ImageDraw.Draw(c)
    dr.rounded_rectangle((70,60,1430,1940),radius=190,fill=DARK+(255,),outline=BLUE+(255,),width=10)
    return c
def punch_hole(c):
    dr=ImageDraw.Draw(c)
    # clear art around hole, then transparent punch + outline ring
    dr.ellipse((750-95,165-95,750+95,165+95),fill=DARK+(255,))
    hole=Image.new("L",c.size,0); ImageDraw.Draw(hole).ellipse((750-52,165-52,750+52,165+52),fill=255)
    a=np.array(c.split()[3]); a[np.array(hole)>0]=0; c.putalpha(Image.fromarray(a))
    dr=ImageDraw.Draw(c); dr.ellipse((750-58,165-58,750+58,165+58),outline=WHITE+(255,),width=9)
    return c
def scent_pill(c, label):
    dr=ImageDraw.Draw(c)
    dr.rounded_rectangle((400,1680,1100,1835),radius=77,fill=BLUE+(255,))
    ctext(dr,750,1712,f"SCENT: {label}",font(72),(4,16,28),spacing=4)

# 1 badge / SPOOL
c=freshener_base(); place(c,BADGE,1120,1120,750,880)
dr=ImageDraw.Draw(c); ctext(dr,750,1490,"SPOOL CLUB",font(96),WHITE,spacing=8)
scent_pill(c,"SPOOL"); punch_hole(c); c.save(f"{d}/freshener-01-badge-spool.png")
# 2 F40 / TURBO
c=freshener_base()
f40=crop_to(art("f40.jpg"),1360,1180,fy=0.42)
mask=Image.new("L",(1360,1180),0); ImageDraw.Draw(mask).rounded_rectangle((0,0,1360,1180),radius=150,fill=255)
c.paste(f40,(70,300),mask)
dr=ImageDraw.Draw(c)
ctext(dr,750,1495,"SPOOL CLUB ADDIO",fit_font(dr,"SPOOL CLUB ADDIO",1240,104),WHITE,spacing=6)
ctext(dr,750,1612,"SPOOL CLUB",font(40),CYAN,spacing=14)
# move scent pill lower overlap fix: redraw band
scent_pill(c,"TURBO"); punch_hole(c); c.save(f"{d}/freshener-02-f40-turbo.png")
# 3 Built to Boost twin-turbo crest / BOOST
c=freshener_base()
hero=art("hero.jpg").convert("RGB").resize((1000,667),Image.LANCZOS)
disc=Image.new("RGB",(1040,1040),(10,16,26))
hm=Image.new("L",hero.size,0); ImageDraw.Draw(hm).rounded_rectangle((0,0,1000,667),radius=60,fill=255)
disc.paste(hero,(20,200),hm.filter(ImageFilter.GaussianBlur(18)))
mask=Image.new("L",(1040,1040),0); ImageDraw.Draw(mask).ellipse((0,0,1040,1040),fill=255)
c.paste(disc,(230,330),mask)
dr=ImageDraw.Draw(c); dr.ellipse((230,330,1270,1370),outline=GOLD+(255,),width=12)
ctext(dr,750,1425,"BUILT TO BOOST",fit_font(dr,"BUILT TO BOOST",1240,118),WHITE,spacing=4)
ctext(dr,750,1575,"TWIN-TURBO",font(58),GOLD,spacing=22)
scent_pill(c,"BOOST"); punch_hole(c); c.save(f"{d}/freshener-03-built-to-boost.png")

# ================= 7. CALENDAR 2027 3300x2550 =================
d=os.path.join(OUT,"calendar-2027")
import sys; SKIP_CAL="--skip-calendar" in sys.argv
months=[("f40",1),("mc20",2),("supra",3),("r34",4),("rx7",5),("p959",6),
        ("gto288",7),("jesko",8),("venomf5",9),("sf90",10),("fordgt",11),("xj220",12)]
# cover
c=crop_to(art("hero.jpg"),3300,2550,fy=0.45).convert("RGBA")
dr=ImageDraw.Draw(c,"RGBA"); dr.rectangle((0,1720,3300,2550),fill=(4,8,15,225))
dr.rectangle((0,1720,3300,1742),fill=BLUE+(255,))
ctext(dr,1650,1820,"SPOOL CLUB 2027",font(250),WHITE,spacing=10)
ctext(dr,1650,2130,"Daily Twin-Turbo Club",font(120),CYAN)
c.convert("RGB").save(f"{d}/calendar-2027-cover.png",dpi=(300,300)) if not SKIP_CAL else None
cal=calendar.Calendar(firstweekday=6)  # Sunday-first
for cid,m in months:
    car=BY[cid]; c=Image.new("RGB",(3300,2550),DARK)
    c.paste(crop_to(Image.open(os.path.join(ROOT,car["art"])),3300,1480,fy=0.38),(0,0))
    dr=ImageDraw.Draw(c); dr.rectangle((0,1480,3300,1500),fill=BLUE)
    # left info
    dr.text((120,1560),calendar.month_name[m].upper(),font=font(150),fill=WHITE)
    dr.text((124,1750),"2027",font=font(90),fill=CYAN)
    dr.text((120,1900),car["name"],font=fit_font(dr,car["name"],1180,84),fill=GOLD)
    specs=[car["engine"], f"{car['hp']:,} hp  ·  {car['tq']:,} lb-ft",
           f"0–60 {car['zero']}s  ·  Top {car['top']} mph", car["years"]]
    y=2020
    for s in specs:
        dr.text((120,y),s,font=fit_font(dr,s,1180,58,False),fill=GREY); y+=88
    dr.text((120,2400),"SPOOL CLUB",font=font(44),fill=BLUE)
    # grid right
    gx,gy,gw=1450,1560,1730; colw=gw/7; rowh=128
    for i,wd in enumerate(["SUN","MON","TUE","WED","THU","FRI","SAT"]):
        ctext(dr,gx+colw*(i+0.5),gy,wd,font(52),CYAN if i else GOLD)
    weeks=cal.monthdayscalendar(2027,m)
    for r,week in enumerate(weeks):
        yy=gy+105+r*rowh
        dr.line((gx,yy-14,gx+gw,yy-14),fill=(40,58,80),width=3)
        for i,day in enumerate(week):
            if day:
                ctext(dr,gx+colw*(i+0.5),yy,str(day),font(72),
                      GOLD if i==0 else WHITE)
    c.save(f"{d}/calendar-2027-{m:02d}-{calendar.month_name[m].lower()}-{cid}.png",dpi=(300,300)) if not SKIP_CAL else None

# ================= 8. COLLECTOR CARDS 750x1050 =================
d=os.path.join(OUT,"collector-cards")
picks=["zr1xv4e","jeskov4e","f40","gto288","p959","supra","r34","rx7","mc20","sf90","venomf5","fordgt"]
def wrap(draw,text,f,max_w):
    lines=[]; cur=""
    for w in text.split():
        t=(cur+" "+w).strip()
        if draw.textlength(t,font=f)<=max_w: cur=t
        else: lines.append(cur); cur=w
    if cur: lines.append(cur)
    return lines
for idx,cid in enumerate(picks,1):
    car=BY[cid]; monster=car.get("monster",False)
    setline="Monster Class — Concept" if monster else f"{car['rarity']} · {SETS[car['set']]['name']}"
    # FRONT
    c=Image.new("RGB",(750,1050),DARK); dr=ImageDraw.Draw(c)
    dr.rounded_rectangle((14,14,736,1036),radius=36,outline=GOLD if monster else BLUE,width=6)
    ctext(dr,375,42,"FOUNDING SET",font(40),GOLD,spacing=10)
    dr.text((688,42),f"{idx}/12",font=font(38),fill=GREY,anchor="ra")
    src=Image.open(os.path.join(ROOT,car["art"]))
    if monster:  # panoramic art letterboxed whole — car/wheels never cropped
        a=crop_to(src,690,int(690*src.height/src.width))
        dr.rectangle((30,120,720,425),fill=PANEL)
        c.paste(a,(30,120+(245-a.height)//2)); dr=ImageDraw.Draw(c)
        ctext(dr,375,368,"CONCEPT — NOT A FACTORY CAR",font(30),GOLD,spacing=3)
        dy,name_y,set_y,yr_y,hp_y,hp_sz=430,468,552,618,705,118
    else:
        c.paste(crop_to(src,690,440,fy=0.40),(30,120)); dr=ImageDraw.Draw(c)
        dy,name_y,set_y,yr_y,hp_y,hp_sz=560,600,682,748,830,84
    dr.rectangle((30,dy,720,dy+6),fill=GOLD if monster else BLUE)
    ctext(dr,375,name_y,car["name"].upper(),fit_font(dr,car["name"].upper(),680,58),WHITE)
    ctext(dr,375,set_y,setline,fit_font(dr,setline,680,40),CYAN)
    ctext(dr,375,yr_y,car["years"],font(38,False),GREY)
    ctext(dr,375,hp_y,f"{car['hp']:,} HP",font(hp_sz),GOLD)
    ctext(dr,375,940,"SPOOL CLUB",font(42),BLUE,spacing=12)
    c.save(f"{d}/card-{idx:02d}-{cid}-front.png",dpi=(300,300))
    # BACK
    c=Image.new("RGB",(750,1050),DARK); dr=ImageDraw.Draw(c)
    dr.rounded_rectangle((14,14,736,1036),radius=36,outline=GOLD if monster else BLUE,width=6)
    ctext(dr,345,42,car["name"].upper(),fit_font(dr,car["name"].upper(),495,46),WHITE)
    ctext(dr,375,112,setline,fit_font(dr,setline,680,34),CYAN)
    rows=[("ENGINE",car["engine"]),("POWER",f"{car['hp']:,} hp"),("TORQUE",f"{car['tq']:,} lb-ft"),
          ("0–60 MPH",f"{car['zero']} s"),("TOP SPEED",f"{car['top']} mph"),("YEARS",car["years"])]
    if monster: rows.insert(0,("STATUS","Concept — fantasy build"))
    y=185
    for k,v in rows:
        dr.text((60,y),k,font=font(30),fill=GREY)
        vlines=wrap(dr,v,font(31),465)
        for vl in vlines:
            dr.text((690,y),vl,font=font(31),fill=WHITE,anchor="ra"); y+=41
        y+=16; dr.line((60,y-12,690,y-12),fill=(40,58,80),width=2)
    y+=14
    # shrink story type until it fits above the badge; else cut at a sentence end
    for ssz in (33,31,29,27):
        lh=ssz+13; slines=wrap(dr,car["story"],font(ssz,False),630)
        if y+len(slines)*lh<=858: break
    max_lines=max(0,(858-y)//lh)
    if len(slines)>max_lines:
        txt=" ".join(slines[:max_lines])
        cut=txt.rfind(". ")
        txt=txt[:cut+1] if cut>60 else txt.rstrip(" ,;:")+"…"
        slines=wrap(dr,txt,font(ssz,False),630)
    for line in slines:
        dr.text((60,y),line,font=font(ssz,False),fill=(220,230,240)); y+=lh
    place_c=Image.new("RGBA",(750,1050),(0,0,0,0)); place(place_c,BADGE,150,150,375,945)
    c.paste(Image.alpha_composite(c.convert("RGBA"),place_c).convert("RGB"),(0,0))
    dr=ImageDraw.Draw(c); dr.text((688,42),f"{idx}/12",font=font(32),fill=GREY,anchor="ra")
    c.save(f"{d}/card-{idx:02d}-{cid}-back.png",dpi=(300,300))

print("done")
for sub in ["keychains","air-fresheners","calendar-2027","collector-cards"]:
    print(sub, len(os.listdir(os.path.join(OUT,sub))))
