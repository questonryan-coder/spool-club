#!/usr/bin/env python3
"""Pixel-perfect wheel alignment audit: circle-fit each wheel in art/side/<id>.webp.
Seeded from wheels.js DATA (or SEEDS for wrong-count machines), scored on alpha edge,
tire darkness, rim contrast, ground contact. Output diag/wheels-fit.json {id:[{cx,cy,r,score,W,H}]} in sprite px.
Manual overrides live in OVERRIDES (sprite px cx,cy,r) after eyeballing zoom sheets."""
import json,re,os,math,sys
import numpy as np
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA=json.loads(re.search(r'var DATA=(\{.*?\});',open(ROOT+'/wheels.js').read(),re.S).group(1))
SEEDS={
 'machneedle':[[0.175,0.022],[0.225,0.022],[0.535,0.022],[0.59,0.022],[0.643,0.022]],
 'railneedle':[[0.175,0.022],[0.225,0.022],[0.535,0.022],[0.59,0.022],[0.643,0.022]],
 'sonicneedle':[[0.175,0.022],[0.225,0.022],[0.535,0.022],[0.59,0.022],[0.643,0.022]],
 'maglevneedle':[[0.175,0.022],[0.225,0.022],[0.535,0.022],[0.59,0.022],[0.643,0.022]],
 'chromerig':[[0.075,0.028],[0.135,0.028],[0.40,0.05]],
 'stackrig':[[0.075,0.028],[0.135,0.028],[0.40,0.05]],
 'roadster2':[[0.23,0.05],[0.75,0.05]],
 'dunereins':[[0.30,0.035],[0.60,0.035]],
 'saltreins':[[0.30,0.035],[0.60,0.035]],
 'nitroqueen':[[0.10,0.085],[0.925,0.03],[0.965,0.03]],
 'nitromonster':[[0.10,0.085],[0.925,0.03],[0.965,0.03]],
}
OVERRIDES={}  # filled after eyeball pass: id -> list of [cx,cy,r] sprite px or None per wheel
ANG=np.linspace(0,2*math.pi,60,endpoint=False); COS,SIN=np.cos(ANG),np.sin(ANG)
LOW=SIN>0.15; SIDE=(np.abs(COS)>0.65)&(SIN>-0.55)&(SIN<0.55)
def load(cid):
    im=Image.open(f'{ROOT}/art/side/{cid}.webp').convert('RGBA')
    a=np.asarray(im).astype(float)
    return im.size,a[:,:,3]/255.0,(0.299*a[:,:,0]+0.587*a[:,:,1]+0.114*a[:,:,2])
def sample(arr,cx,cy,r,frac):
    h,w=arr.shape
    x=np.clip(np.round(cx+COS*r*frac).astype(int),0,w-1); y=np.clip(np.round(cy+SIN*r*frac).astype(int),0,h-1)
    return arr[y,x]
def score(alpha,lum,cx,cy,r,yb,seedcx,seedr):
    ia=sample(alpha,cx,cy,r,0.9); oa=sample(alpha,cx,cy,r,1.16)
    il=sample(lum,cx,cy,r,0.88); il2=sample(lum,cx,cy,r,0.97); rim=sample(lum,cx,cy,r,0.45)
    tire=np.mean((il<85)&(ia>0.5))*0.6+np.mean(il2<85)*0.4
    s=2.0*ia.mean()+1.6*(1-oa[LOW].mean())+0.9*(1-oa[SIDE].mean())+1.3*tire
    s+=0.7*np.abs(ia-oa)[LOW|SIDE].mean()+0.35*min(1,rim.std()/70)
    s-=1.4*abs(cy+r-yb)/max(r,8)+abs(cx-seedcx)/140.0+0.3*abs(math.log(max(r,4)/max(seedr,4)))
    return s
def bottom_at(alpha,cx,r):
    h,w=alpha.shape; x0=max(0,int(cx-r*0.35)); x1=min(w,int(cx+r*0.35)+1)
    ys=np.where((alpha[:,x0:x1]>0.55).any(axis=1))[0]
    return ys.max() if len(ys) else h-1
def fit(alpha,lum,W,H,fx,rfx):
    seedcx,seedr=fx*W,max(8,rfx*W); best=(-9e9,None)
    for cx in np.arange(seedcx-58,seedcx+59,2.0):
        yb=bottom_at(alpha,cx,seedr)
        for r in np.arange(max(6,seedr*0.5),min(88,seedr*2.3)+1,2.0):
            for delta in range(-20,15,4):
                cy=yb-r+delta
                if cy<4 or cy>H-2: continue
                s=score(alpha,lum,cx,cy,r,yb,seedcx,seedr)
                if s>best[0]: best=(s,(cx,cy,r,yb))
    s0,(cx,cy,r,yb)=best
    for step in (1.0,0.5):
        improved=True
        while improved:
            improved=False
            for dcx in (-step,0,step):
             for dcy in (-step,0,step):
              for dr in (-step,0,step):
                if dcx==dcy==dr==0: continue
                ncx,ncy,nr=cx+dcx,cy+dcy,max(5,r+dr); nyb=bottom_at(alpha,ncx,nr)
                s=score(alpha,lum,ncx,ncy,nr,nyb,seedcx,seedr)
                if s>s0+1e-6: s0,cx,cy,r,yb=s,ncx,ncy,nr,nyb; improved=True
    return dict(cx=round(float(cx),1),cy=round(float(cy),1),r=round(float(r),1),score=round(float(s0),3),W=W,H=H)
def main():
    ids=sys.argv[1:] or sorted(DATA)
    path=ROOT+'/diag/wheels-fit.json'
    out=json.load(open(path)) if os.path.exists(path) else {}
    for cid in ids:
        (W,H),alpha,lum=load(cid)
        seeds=SEEDS.get(cid,DATA[cid]['w'])
        # new-format DATA entries are [cxFx,cyFy,rFx]; seed from cx/r
        seeds=[[s[0],s[-1]] for s in seeds]
        out[cid]=[fit(alpha,lum,W,H,fx,rfx) for fx,rfx in seeds]
        for i,o in enumerate(OVERRIDES.get(cid,[])):
            if o: out[cid][i].update(cx=o[0],cy=o[1],r=o[2],override=True)
        print(cid,[(o['cx'],o['cy'],o['r'],o['score']) for o in out[cid]],flush=True)
        json.dump(out,open(path,'w'),indent=1)
if __name__=='__main__': main()
