#!/usr/bin/env python3
"""Femto-scale subpixel ellipse refinement for all 202 wheels.
Bilinear alpha/luminance sampling, bounded +-0.75 sprite px, radii +-4% from v6285 fit.
Output diag/wheels-subpixel.json; does not edit wheels.js."""
import json,re,math,os
import numpy as np
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA=json.loads(re.search(r'var DATA=(\{.*?\});',open(ROOT+'/wheels.js').read(),re.S).group(1))
ANG=np.linspace(0,2*math.pi,96,endpoint=False);C,S=np.cos(ANG),np.sin(ANG)
def bilinear(a,x,y):
 h,w=a.shape;x=np.clip(x,0,w-1.001);y=np.clip(y,0,h-1.001)
 x0,y0=x.astype(int),y.astype(int);fx,fy=x-x0,y-y0
 return (a[y0,x0]*(1-fx)*(1-fy)+a[y0,x0+1]*fx*(1-fy)+a[y0+1,x0]*(1-fx)*fy+a[y0+1,x0+1]*fx*fy)
def score(alpha,lum,cx,cy,rx,ry):
 def sm(a,f):return bilinear(a,cx+C*rx*f,cy+S*ry*f)
 ia,oa=sm(alpha,.92),sm(alpha,1.10);il=sm(lum,.90);il2=sm(lum,.98)
 low=S>.15;side=(np.abs(C)>.65)&(S>-.55)&(S<.55)
 return float(2.2*ia.mean()+1.8*(1-oa[low].mean())+1.0*(1-oa[side].mean())
  +1.2*np.mean(il<90)+.8*np.mean(il2<90)+.8*np.abs(ia-oa)[low|side].mean())
out={}
for cid,e in DATA.items():
 p=f'{ROOT}/art/side/{cid}.webp'
 if not os.path.exists(p):continue
 im=Image.open(p).convert('RGBA');W,H=im.size;a=np.asarray(im).astype(float)
 alpha=a[:,:,3]/255;lum=.299*a[:,:,0]+.587*a[:,:,1]+.114*a[:,:,2]
 rows=[]
 for wh in e['w']:
  cx,cy,rx=wh[0]*W,wh[1]*H,wh[2]*W;ry=wh[3]*H if len(wh)>3 else rx
  # roadster tuple is rim ellipse; keep exact, record only
  if cid=='roadster2':
   rows.append(dict(cx=cx,cy=cy,rx=rx,ry=ry,score=score(alpha,lum,cx,cy,rx,ry),gain=0,W=W,H=H,locked=True));continue
  best=(score(alpha,lum,cx,cy,rx,ry),(cx,cy,rx,ry));base=best[0]
  for step in (1,.5,.25):
   improved=True
   while improved:
    improved=False
    for dcx in (-step,0,step):
     for dcy in (-step,0,step):
      for drx in (-step,0,step):
       for dry in (-step,0,step):
        if dcx==dcy==drx==dry==0:continue
        cand=(best[1][0]+dcx,best[1][1]+dcy,best[1][2]+drx,best[1][3]+dry)
        if abs(cand[0]-cx)>.75 or abs(cand[1]-cy)>.75 or not(.96*rx<cand[2]<1.04*rx) or not(.96*ry<cand[3]<1.04*ry):continue
        s=score(alpha,lum,*cand)
        if s>best[0]+1e-7:best=(s,cand);improved=True
  cx2,cy2,rx2,ry2=best[1]
  rows.append(dict(cx=round(cx2,3),cy=round(cy2,3),rx=round(rx2,3),ry=round(ry2,3),score=round(best[0],5),gain=round(best[0]-base,5),W=W,H=H))
 out[cid]=rows;print(cid,[(r['cx'],r['cy'],r['rx'],r['ry'],r.get('gain')) for r in rows],flush=True)
json.dump(out,open(ROOT+'/diag/wheels-subpixel.json','w'),indent=1)
print('machines',len(out),'wheels',sum(len(v) for v in out.values()))
