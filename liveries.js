/* HOUSE LIVERY SET 1 — v9949 (owner directive Dec 25, 2026: "Do whatever
   is best for spool club and is on brand"; design set: crews/palette-crew/
   HOUSE-LIVERY-SET-1.md, PRISM/HUE, produced under the Dec 23 approval).

   Six house liveries, one per owner brand, fitted to 18 roster cars.
   LAWS (binding, from the approval): liveries are EARNABLE, never sold —
   a car's house livery unlocks at 3 drag wins in that car (the game's
   existing ELITE threshold, spoolclub_wins) and equips for free; there
   is no price, no coin cost, and no shop surface for them anywhere in
   this file. QSS never appears on a car. Cosmetic coin liveries are a
   separate set — not this one. Hue law: a livery turns the BODY only —
   wheels, glass and trim stay original on every car.

   SYSTEM (extends the game's own paint grain, no parallel system):
   - State nests in spoolclub_mods.__livery {carId: brandKey}, exactly
     like __paint (paintSave/paintOf) beside it; equip is free, stock is
     always one tap back.
   - Rendering follows paintProcess: a cached offscreen-canvas process
     of the car's own side sprite. Base = a luminance-preserving recolor
     of the body mask toward the treatment's palette (the sprite's own
     shading, panel lines and highlights survive — it is a respray of
     her own art, never pasted art). Graphics (seal, stripes, wordmarks,
     silhouettes) are drawn on a layer and composited through the SAME
     body mask, so no livery element can ever land on a wheel, the
     glass, or outside the silhouette — the fitment law is structural,
     not eyeballed.
   - The body mask = sprite alpha silhouette MINUS the wheel ellipses
     and glass polygons in the FITS register below (measured per car on
     the shipped art, Dec 25, 2026 — the same authored-register pattern
     as drivers.js SEATS) MINUS authored keep-rects (lamps/grilles).
   - Application footprint = the paint footprint (race view your-car
     image, pick-card art) + the Showroom (the garage surface), where
     the equipped car wears her livery. Rivals never wear yours.
   All geometry in the register is in ALPHA-BBOX fractions of the side
   sprite (the design file's zone space), nose-right. */
(function(){
"use strict";

/* ================= palettes (design file, verbatim) ================= */
var PALETTES={
 fm:{bone:"#CFBEA0",iron:"#29241A",night:"#171208",serum:"#54C209",serumDeep:"#326108",amber:"#BE6D35"},
 auraflow:{deepIndigo:"#1E2145",duskViolet:"#3B2E63",nightIndigo:"#14162E",moonSilver:"#C7CEE8",lavenderMist:"#9A8CD8",focusMint:"#7FD1B9"},
 walknsit:{cream:"#F4E9D6",coral:"#FF7A59",teal:"#1F7A6D",sunTag:"#FFC94D",bark:"#6B4A2F"},
 boost:{gunmetal:"#2B2F36",carbon:"#14161A",heat:"#FF6B1A",redline:"#E23B2E",gaugeAmber:"#F5A623",gaugeGreen:"#37C978"},
 banana:{yellow:"#FFD92E",magenta:"#FF3E9A",cyan:"#22C8E5",peel:"#FFF3B0",cabinet:"#17171C",purple:"#7B3FE4"},
 zilla:{cinema:"#0C0C0E",gold:"#C9A227",reelBone:"#EDE6D6",slate:"#9AA3AD",ember:"#B33A2B"}
};
var BRANDS={
 fm:{name:"FULL MUTATION",treatment:"SERUM LAB"},
 auraflow:{name:"AuraFlow Focus",treatment:"DEEP REST"},
 walknsit:{name:"WalkNSit",treatment:"TRAIL BUDDY"},
 boost:{name:"Spool Club",treatment:"BOOST GAUGE"},
 banana:{name:"Banana Arcade",treatment:"INSERT BANANA"},
 zilla:{name:"Zilla Films",treatment:"PREMIERE"}
};
var UNLOCK_WINS=3; /* the ELITE threshold: 3 drag wins in the car (spoolclub_wins) */
var SEAL_SRC="art/livery/fm-seal.webp?v=9949";

/* ================= fit register (measured, bbox fractions) =================
   glass: polygons kept original. wheels: [cx,cy,rx,ry] ellipses kept
   original (mask dilates x1.06). keep: [x0,y0,x1,y1] rects kept original
   (lamps, grilles). Brand fields per the design's placement maps. */
var FITS={
 /* ---- FULL MUTATION · SERUM LAB (wedge family) ---- */
 f40:{brand:"fm",
  glass:[[.305,.04],[.475,.02],[.58,.12],[.575,.30],[.395,.315],[.325,.20]],
  wheels:[[.200,.715,.075,.275],[.782,.720,.0775,.270]],
  keep:[[0,.34,.030,.52]],
  seal:[.47,.56,.30],wing:[[.02,.01],[.18,.01],[.18,.12],[.02,.12]],amber:[.032,.19],rockerY:.795},
 jesko:{brand:"fm",
  glass:[[.355,.17],[.55,.13],[.705,.24],[.69,.37],[.40,.38],[.36,.28]],
  wheels:[[.185,.785,.070,.210],[.775,.800,.070,.200]],
  keep:[[.005,.30,.045,.42]],
  seal:[.51,.60,.30],wing:[[.025,.085],[.285,.085],[.285,.205],[.025,.205]],amber:[.145,.125],rockerY:.855},
 f488:{brand:"fm",
  glass:[[.295,.06],[.50,.03],[.605,.14],[.595,.32],[.42,.33],[.315,.20]],
  wheels:[[.170,.725,.075,.265],[.7375,.7275,.0775,.260]],
  keep:[[.005,.30,.04,.40]],
  seal:[.50,.58,.30],wing:[[.015,.295],[.115,.295],[.115,.375],[.015,.375]],amber:[.025,.335],rockerY:.80},
 /* ---- AuraFlow Focus · DEEP REST (grand tourers) ---- */
 amggt:{brand:"auraflow",
  glass:[[.245,.10],[.42,.05],[.545,.10],[.53,.29],[.27,.295]],
  wheels:[[.160,.730,.085,.260],[.840,.730,.085,.260]],
  keep:[[.005,.425,.045,.545],[.908,.460,.985,.580]],
  beltY:.44,roof:[[.24,0],[.56,0],[.545,.10],[.245,.10]],crescent:[.185,.335],wordAt:[.088,.432],dot:[.885,.52]},
 bentley:{brand:"auraflow",
  glass:[[.25,.08],[.40,.04],[.555,.09],[.545,.27],[.28,.27],[.255,.18]],
  wheels:[[.1975,.725,.0825,.255],[.830,.730,.085,.255]],
  keep:[[.005,.32,.035,.42],[.915,.40,.99,.52]],
  beltY:.44,roof:[[.22,0],[.58,0],[.555,.09],[.25,.08]],crescent:[.165,.335],wordAt:[.105,.435],dot:[.90,.50]},
 alpina:{brand:"auraflow",
  glass:[[.225,.07],[.38,.05],[.605,.10],[.585,.33],[.235,.33]],
  wheels:[[.195,.7675,.070,.2225],[.810,.770,.075,.225]],
  keep:[[.002,.35,.025,.48],[.945,.42,.995,.55]],
  beltY:.37,roof:[[.20,0],[.63,0],[.605,.10],[.225,.07]],crescent:[.15,.36],wordAt:[.10,.478],dot:[.88,.48]},
 /* ---- WalkNSit · TRAIL BUDDY (truck / wagon family) ---- */
 raptor:{brand:"walknsit",
  glass:[[.34,.02],[.475,.02],[.475,.27],[.34,.27]],glass2:[[.485,.03],[.615,.03],[.685,.14],[.675,.27],[.49,.27]],
  wheels:[[.2075,.745,.0925,.240],[.850,.745,.095,.245]],
  keep:[[.002,.28,.045,.48]],
  door:[.335,.30,.695,.72],beltY:.315,tag:[.755,.32],paws:[[.055,.40],[.135,.365],[.215,.33]],wordAt:[.055,.36]},
 wagoneer:{brand:"walknsit",
  glass:[[.085,.04],[.625,.05],[.615,.33],[.09,.33]],
  wheels:[[.195,.800,.080,.185],[.8175,.800,.0825,.190]],
  keep:[[.002,.36,.075,.47],[.905,.42,.99,.52]],
  door:[.265,.37,.685,.80],beltY:.375,tag:[.715,.38],paws:[[.05,.50],[.11,.46],[.17,.42]],wordAt:[.03,.585]},
 rs6:{brand:"walknsit",
  glass:[[.115,.05],[.42,.03],[.615,.08],[.60,.32],[.12,.31]],
  wheels:[[.1925,.765,.0825,.220],[.830,.770,.085,.220]],
  keep:[[.002,.32,.05,.45],[.935,.44,.985,.52]],
  door:[.235,.35,.645,.82],beltY:.355,tag:[.685,.36],paws:[[.045,.44],[.105,.415],[.165,.39]],wordAt:[.055,.52]},
 dustverdict:{brand:"walknsit", /* v10040 D6: the Dust Verdict fit, authored in the lane's own style — glass = her open cabin/cage aperture measured on the sprite (the respray must never paint the driver or the cage interior), wheels = her measured DATA ellipses (hubs .2486/.7857, radii .1709/.1616 x .4497/.4253), keep = front lamp pod, rear lamp and the roof light bar; door/belt/tag/paws/wordAt placed on her bed side and front fender like the truck family's other fits */
  glass:[[.470,.125],[.605,.120],[.672,.290],[.665,.360],[.470,.360]],
  wheels:[[.2486,.7199,.1709,.4497],[.7857,.7481,.1616,.4253]],
  keep:[[.952,.40,.978,.475],[.074,.42,.09,.505],[.612,.072,.688,.132]],
  door:[.435,.355,.668,.685],beltY:.36,tag:[.715,.395],paws:[[.10,.52],[.17,.485],[.24,.45]],wordAt:[.05,.50]},
 /* ---- Built to Boost · BOOST GAUGE (forced-induction coupes) ---- */
 biturbo:{brand:"boost",
  glass:[[.215,.12],[.36,.09],[.565,.13],[.545,.40],[.23,.40]],
  wheels:[[.1875,.795,.0725,.200],[.7575,.7925,.0775,.1975]],
  keep:[[.002,.55,.03,.72],[.90,.62,.98,.72]],
  gauge:[.232,.765,.315],swirl:[.76,.58,.085],wordAt:[.35,.55],
  roof:[[.28,0],[.58,0],[.565,.10],[.36,.06],[.24,.09]],hood:[[.70,.36],[.99,.40],[.99,.55],[.72,.50]]},
 turbos992:{brand:"boost",
  glass:[[.225,.09],[.40,.05],[.555,.10],[.61,.24],[.565,.30],[.26,.29],[.23,.18]],
  wheels:[[.200,.7175,.085,.2775],[.795,.7225,.090,.2725]],
  keep:[[.002,.38,.06,.48],[.90,.40,.99,.52]],
  gauge:[.245,.688,.335],swirl:[.70,.55,.085],wordAt:[.375,.52],
  roof:[[.28,0],[.58,0],[.555,.08],[.40,.03],[.25,.06]],hood:[[.72,.28],[.99,.34],[.99,.48],[.74,.44]]},
 supra:{brand:"boost",
  glass:[[.175,.08],[.35,.05],[.565,.09],[.575,.30],[.36,.31],[.19,.20]],
  wheels:[[.2075,.7425,.0825,.2525],[.800,.7475,.085,.2475]],
  keep:[[.002,.30,.035,.42],[.93,.44,.985,.53]],
  gauge:[.252,.713,.33],swirl:[.71,.55,.085],wordAt:[.345,.52],
  roof:[[.26,0],[.56,0],[.565,.07],[.35,.03],[.20,.05]],hood:[[.72,.30],[.99,.36],[.99,.50],[.74,.46]]},
 /* ---- Banana Arcade · INSERT BANANA (novelty family) ---- */
 superkart:{brand:"banana",glass:[],
  wheels:[[.145,.7425,.090,.2425],[.750,.745,.095,.245]],keep:[],
  panel:[.24,.53,.66,.87],bananaAt:[.44,.70,.20],stripes:[[.0,.02],[.30,.02],[.30,.55],[.0,.55]],wordAt:[.26,.865]},
 jetkart:{brand:"banana",glass:[],
  wheels:[[.135,.715,.090,.275],[.7425,.760,.0875,.230]],keep:[],
  panel:[.20,.42,.68,.85],bananaAt:[.44,.64,.20],stripes:[[.0,0],[.32,0],[.32,.50],[.0,.50]],wordAt:[.24,.845]},
 stoolracer:{brand:"banana",glass:[],
  wheels:[[.175,.770,.125,.225],[.900,.8275,.085,.1625]],keep:[],
  baseZone:[[.295,0],[.605,0],[.605,.095],[.295,.095]],
  panel:[.295,0,.605,.095],bananaAt:[.45,.026,.042],stripes:[[.295,0],[.605,0],[.605,.095],[.295,.095]],wordAt:[.315,.092],textH:.020},
 /* ---- Zilla Films · PREMIERE (dark GT family) ---- */
 carbonwraith:{brand:"zilla",
  glass:[[.345,.06],[.52,.02],[.665,.10],[.65,.26],[.37,.26]],
  wheels:[[.180,.580,.085,.280],[.800,.600,.085,.275]],
  keep:[[.005,.30,.03,.45]],
  beltY:.30,kaiju:[.265,.56,.615,.87],wordAt:[.618,.44],wordSize:30},
 nightforge:{brand:"zilla",
  glass:[[.345,.09],[.50,.05],[.645,.11],[.63,.27],[.36,.27]],
  wheels:[[.190,.685,.085,.285],[.800,.710,.085,.270]],
  keep:[],
  beltY:.30,kaiju:[.665,.355,.965,.525],wordAt:[.045,.42]},
 dbs:{brand:"zilla",
  glass:[[.245,.07],[.42,.03],[.575,.08],[.565,.30],[.27,.30]],
  wheels:[[.170,.7275,.085,.2525],[.815,.7325,.085,.2525]],
  keep:[[.002,.28,.045,.40],[.93,.42,.98,.485]],
  beltY:.335,kaiju:[.26,.55,.60,.86],wordAt:[.705,.435]}
};

/* ================= small colour helpers ================= */
function hx(c){ return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]; }
function rgbToHsl(r,g,b){
 r/=255; g/=255; b/=255;
 var mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(mx+mn)/2, h=0, s=0;
 if(mx!==mn){ var d=mx-mn; s=l>0.5? d/(2-mx-mn) : d/(mx+mn);
  if(mx===r) h=(g-b)/d+(g<b?6:0); else if(mx===g) h=(b-r)/d+2; else h=(r-g)/d+4; h/=6; }
 return [h,s,l];
}
function hslToRgb(h,s,l){
 var r,g,b;
 if(s===0){ r=g=b=l; }
 else{
  function f(p,q,t){ if(t<0)t+=1; if(t>1)t-=1;
   if(t<1/6)return p+(q-p)*6*t; if(t<1/2)return q; if(t<2/3)return p+(q-p)*(2/3-t)*6; return p; }
  var q=l<0.5? l*(1+s) : l+s-l*s, p=2*l-q;
  r=f(p,q,h+1/3); g=f(p,q,h); b=f(p,q,h-1/3);
 }
 return [Math.round(r*255),Math.round(g*255),Math.round(b*255)];
}
function lerpC(a,b,t){ return [Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t)]; }

/* ================= the gate (VAL-LIV: register truth) ================= */
function validate(id,fit){
 var errs=[];
 if(!fit) return ["no fit row for "+id];
 if(!BRANDS[fit.brand]) errs.push("unknown brand: "+fit.brand);
 function inU(v){ return typeof v==="number"&&isFinite(v)&&v>=-0.02&&v<=1.05; }
 function poly(p,name,min){
  if(!Array.isArray(p)||p.length<min){ errs.push(name+" needs >="+(min-1)+" points"); return; }
  p.forEach(function(pt,i){ if(!Array.isArray(pt)||pt.length<2||!inU(pt[0])||!inU(pt[1])) errs.push(name+"["+i+"] not a unit-fraction point"); });
 }
 if(fit.glass&&fit.glass.length) poly(fit.glass,"glass",3);
 if(fit.glass2&&fit.glass2.length) poly(fit.glass2,"glass2",3);
 if(!Array.isArray(fit.wheels)||!fit.wheels.length) errs.push("VAL-LIV: "+id+" has no measured wheel ellipses — the mask cannot protect its wheels");
 else fit.wheels.forEach(function(w,i){
  if(!Array.isArray(w)||w.length<4||!inU(w[0])||!inU(w[1])||!(w[2]>0.01)||!(w[3]>0.01)) errs.push("wheel["+i+"] malformed for "+id);
 });
 (fit.keep||[]).forEach(function(k,i){ if(!Array.isArray(k)||k.length<4||!(k[0]<k[2])||!(k[1]<k[3])) errs.push("keep["+i+"] malformed for "+id); });
 if(fit.brand==="fm"){
  if(!Array.isArray(fit.seal)||fit.seal.length<3) errs.push("VAL-LIV: FM fit "+id+" needs a seal placement [cx,cy,h]");
  if(!fit.wing) errs.push("VAL-LIV: FM fit "+id+" needs a wing zone");
  if(!(fit.rockerY>0.5&&fit.rockerY<0.95)) errs.push("VAL-LIV: FM fit "+id+" rockerY outside the rocker band");
 }
 return errs;
}
function validateAll(){
 var out={};
 Object.keys(FITS).forEach(function(id){ out[id]=validate(id,FITS[id]); });
 return out;
}

/* ================= state (spoolclub_mods.__livery, paint's nest) ================= */
function modsObj(){
 try{ if(typeof window!=="undefined"&&window.mods) return window.mods; }catch(e){}
 try{ return JSON.parse(localStorage.getItem("spoolclub_mods")||"{}"); }catch(e){ return {}; }
}
function saveMods(m){
 try{ if(typeof window!=="undefined"&&window.mods===m&&typeof window.save==="function"){ window.save("spoolclub_mods",m); return; } }catch(e){}
 try{ localStorage.setItem("spoolclub_mods",JSON.stringify(m)); }catch(e){}
}
function equipped(id){
 var m=modsObj(); return (m&&m.__livery&&m.__livery[id])||null;
}
function equip(id,brand){
 var m=modsObj(); if(!m.__livery) m.__livery={};
 if(brand) m.__livery[id]=brand; else delete m.__livery[id];
 saveMods(m);
}
function winsOf(id){
 try{ if(typeof window!=="undefined"&&window.wins) return window.wins[id]||0; }catch(e){}
 try{ var w=JSON.parse(localStorage.getItem("spoolclub_wins")||"{}"); return w[id]||0; }catch(e){ return 0; }
}
function unlocked(id){ return !!FITS[id] && winsOf(id)>=UNLOCK_WINS; }
function forCar(id){ return FITS[id]||null; }

/* ================= image loading (own cache, paint's pattern) ================= */
var _imgCache={};
function srcOf(car){ return (car&&car.sideArt)||("art/cut/"+(car&&car.id)+".webp?v=156"); }
function loadImg(src){
 if(_imgCache[src]) return _imgCache[src];
 var im=new Image(); im.src=src; _imgCache[src]=im; return im;
}
var _seal=null;
function sealImg(){
 if(_seal) return _seal;
 _seal=new Image(); _seal.src=SEAL_SRC; return _seal;
}
function warm(car){ if(!car) return; loadImg(srcOf(car)); sealImg(); }

/* ================= geometry helpers (bbox-fraction space) ================= */
function alphaBBox(d,W,H){
 var x0=W,y0=H,x1=-1,y1=-1;
 for(var y=0;y<H;y+=2) for(var x=0;x<W;x+=2){
  if(d[(y*W+x)*4+3]>24){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
 }
 if(x1<0) return null;
 return {x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
}
function inPoly(px,py,poly){
 var inside=false;
 for(var i=0,j=poly.length-1;i<poly.length;j=i++){
  var xi=poly[i][0],yi=poly[i][1],xj=poly[j][0],yj=poly[j][1];
  if(((yi>py)!==(yj>py))&&(px<(xj-xi)*(py-yi)/(yj-yi)+xi)) inside=!inside;
 }
 return inside;
}

/* ================= base target colours ================= */
function baseTarget(brand,u,v,fit){
 var P=PALETTES[brand];
 if(brand==="fm") return hx(P.bone);
 if(brand==="walknsit") return hx(P.cream);
 if(brand==="boost") return hx(P.gunmetal);
 if(brand==="banana") return hx(P.yellow);
 if(brand==="zilla") return hx(P.cinema);
 if(brand==="auraflow"){
  var a=hx(P.duskViolet), m=hx(P.lavenderMist), b=hx(P.deepIndigo);
  return u<0.5? lerpC(a,m,u*2) : lerpC(m,b,(u-0.5)*2);
 }
 return [128,128,128];
}
function zoneTarget(brand,u,v,fit){
 /* authored recolor zones inside the body mask (pixel pass, shading kept) */
 var P=PALETTES[brand];
 if(brand==="fm"&&fit.wing&&inPoly(u,v,fit.wing)) return hx(P.iron);
 if(brand==="auraflow"&&fit.roof&&inPoly(u,v,fit.roof)) return hx(P.nightIndigo);
 if(brand==="boost"){
  if(fit.roof&&inPoly(u,v,fit.roof)) return hx(P.carbon);
  if(fit.hood&&inPoly(u,v,fit.hood)) return hx(P.carbon);
 }
 return null;
}

/* ================= the process (paintProcess's grain) ================= */
var _cache={};
function process(car,imgEl){
 var fit=car&&FITS[car.id]; if(!fit) return null;
 var brand=fit.brand;
 var key=car.id+"|"+brand;
 if(_cache[key]) return _cache[key];
 var img=imgEl||loadImg(srcOf(car));
 if(!img||!img.complete||!img.naturalWidth) return null;
 try{
  var W=img.naturalWidth, H=img.naturalHeight;
  var c=document.createElement("canvas"); c.width=W; c.height=H;
  var g=c.getContext("2d"); g.drawImage(img,0,0);
  var idd=g.getImageData(0,0,W,H), d=idd.data;
  /* poison guard (paintProcess v6981 class): a transparent readback
     must never cache as an invisible liveried car */
  var _op=0,_n=0; for(var _o=0;_o<d.length;_o+=16){ _n++; if(d[_o+3]>200)_op++; }
  if(_op<_n*0.03) return null;
  var bb=alphaBBox(d,W,H); if(!bb) return null;
  /* FM fitment guard: never cache a seal-less Serum Lab — if the seal
     art has not arrived yet, decline and let a later call retry */
  if(brand==="fm"){ var _sm=sealImg(); if(!(_sm.complete&&_sm.naturalWidth)) return null; }
  function BX(f){ return bb.x+f*bb.w; }        /* bbox fraction -> px */
  function BY(f){ return bb.y+f*bb.h; }
  /* ---- body mask: silhouette − wheels − glass − keep ----
     Glass polygons are inset 5% toward their centroid for the mask
     test: pillars and roof rails are body-coloured trim and take the
     respray; the glass core stays original (fitment round 1: the
     measured polys ran generous and left stock-coloured rails).
     Wheels: the authored ellipse protects the disc, but its outer
     ring (normalised distance > 0.70) still takes the respray when
     the pixel is paint-like (saturated body colour) — that ring is
     the arch flare, which is bodywork; tyre, rim and caliper pixels
     are never paint-like and stay original at every radius. The
     GRAPHICS mask below stays strict: no graphic element ever lands
     on any part of a wheel. */
  var mask=new Uint8Array(W*H), gmask=new Uint8Array(W*H);
  var glassPolys=[]; if(fit.glass&&fit.glass.length)glassPolys.push(fit.glass); if(fit.glass2&&fit.glass2.length)glassPolys.push(fit.glass2);
  var glassInset=glassPolys.map(function(poly){
   var cx=0,cy=0; poly.forEach(function(p){ cx+=p[0]; cy+=p[1]; }); cx/=poly.length; cy/=poly.length;
   return poly.map(function(p){ return [cx+(p[0]-cx)*0.92, cy+(p[1]-cy)*0.92]; });
  });
  var baseZone=fit.baseZone||null;
  /* ---- dominant body hue (glass fix pass): sampled from the car's
     own paint — opaque, paint-like pixels OUTSIDE every protection
     zone. Used by ONE rule only: the wheel-core arch-lip exception
     in the mask loop below. Null when the car carries too little
     paint to call (the exception then simply never fires). ---- */
  var bodyHue=null;
  (function(){
   var bins=new Array(36).fill(0), tot=0;
   for(var sy=0;sy<H;sy+=4){
    var sv=(sy-bb.y)/bb.h;
    for(var sx=0;sx<W;sx+=4){
     var si=(sy*W+sx)*4;
     if(d[si+3]<=24) continue;
     var su=(sx-bb.x)/bb.w;
     if(baseZone&&!inPoly(su,sv,baseZone)) continue;
     var ex=false;
     for(var wi2=0;wi2<fit.wheels.length&&!ex;wi2++){
      var wh2=fit.wheels[wi2], qx=(sx-BX(wh2[0]))/(wh2[2]*bb.w*1.06), qy=(sy-BY(wh2[1]))/(wh2[3]*bb.h*1.06);
      if(qx*qx+qy*qy<1.21) ex=true;
     }
     for(var gi2=0;gi2<glassPolys.length&&!ex;gi2++) if(inPoly(su,sv,glassPolys[gi2])) ex=true;
     if(!ex&&fit.keep) for(var ki2=0;ki2<fit.keep.length&&!ex;ki2++){
      var kk=fit.keep[ki2]; if(su>=kk[0]&&su<=kk[2]&&sv>=kk[1]&&sv<=kk[3]) ex=true;
     }
     if(ex) continue;
     var mxb=Math.max(d[si],d[si+1],d[si+2]), mnb=Math.min(d[si],d[si+1],d[si+2]);
     var satb=mxb? (mxb-mnb)/mxb : 0, Lb=(mxb+mnb)/510;
     if(satb>0.5&&Lb>0.2&&Lb<0.8){ bins[Math.floor(rgbToHsl(d[si],d[si+1],d[si+2])[0]*36)%36]++; tot++; }
    }
   }
   if(tot>=200){
    var best=0; for(var bi=0;bi<36;bi++) if(bins[bi]>bins[best]) best=bi;
    bodyHue=(best+0.5)*10;
   }
  })();
  function isBodyHue(r,g,b){
   var mxf=Math.max(r,g,b), mnf=Math.min(r,g,b);
   var satf=mxf? (mxf-mnf)/mxf : 0, Lf=(mxf+mnf)/510;
   if(!(satf>0.5&&Lf>0.2&&Lf<0.8)) return false;
   var hf=rgbToHsl(r,g,b)[0]*360, dh=Math.abs(hf-bodyHue); if(dh>180) dh=360-dh;
   return dh<=15;
  }
  var lvals=[];
  for(var y=0;y<H;y++){
   var v=(y-bb.y)/bb.h;
   for(var x=0;x<W;x++){
    var i4=(y*W+x)*4;
    if(d[i4+3]<=24) continue;
    var u=(x-bb.x)/bb.w;
    if(baseZone&&!inPoly(u,v,baseZone)) continue;
    var prot=false, gprot=false;
    for(var wi=0;wi<fit.wheels.length;wi++){
     var wh=fit.wheels[wi], dx=(x-BX(wh[0]))/(wh[2]*bb.w*1.06), dy=(y-BY(wh[1]))/(wh[3]*bb.h*1.06);
     var q=dx*dx+dy*dy;
     if(q<1){
      if(q<=0.44){
       /* the core is hardware — with ONE exception (glass fix pass,
          the amggt residue): the authored ellipses are coarse ovals
          (a third wider than the tyre), so BODYWORK — the arch lip
          over the tyre, the bumper corner behind the wheel — falls
          inside the core. A core pixel outside the BOTTOM sector
          (dy<0.30; the bottom is the contact-patch zone, hardware
          only) painted in the car's own dominant body hue is
          bodywork, not hardware — calipers sit at hub height in
          their own colours; tyres and rims are never body-hue
          paint. Such a pixel is not protected by this wheel (and
          takes graphics like any body panel). */
       if(dy<0.30&&bodyHue!==null&&isBodyHue(d[i4],d[i4+1],d[i4+2])) continue;
       gprot=true; prot=true; break;
      }
      gprot=true;
      var mxc=Math.max(d[i4],d[i4+1],d[i4+2]), mnc=Math.min(d[i4],d[i4+1],d[i4+2]);
      var satc=mxc? (mxc-mnc)/mxc : 0, Lc=(mxc+mnc)/510;
      if(!(satc>0.35&&Lc>0.12&&Lc<0.88)){ prot=true; break; }
     }
    }
    /* bright/specular protection across the WHOLE authored glass
       polygon (glass fix pass, Inspector #2): reflections live at
       the glass edges too, in the ring between the authored polygon
       and its inset — a bright or specular pixel anywhere inside
       the authored glass zone stays original, full stop. Ordinary
       ring pixels (rails, pillars: saturated mid-light paint) still
       take the respray exactly as before. */
    if(!prot) for(var ga=0;ga<glassPolys.length;ga++){
     if(inPoly(u,v,glassPolys[ga])){
      /* specular = bright WITHOUT paint chroma: a max-channel test
         alone would also spare saturated bright paint (solar yellow
         has V=0.98) and left amggt's cant rail stock — the rail is
         paint (S=0.61) and resprays; lavender speckle (S=0.35,
         L=0.63) and pale sheen (S<=0.30) are glass and stay. */
      var hsa=rgbToHsl(d[i4],d[i4+1],d[i4+2]), Va=Math.max(d[i4],d[i4+1],d[i4+2])/255;
      if(hsa[2]>=0.72||(hsa[1]<=0.45&&hsa[2]>=0.55&&Va>=0.75)) prot=true;
      break;
     }
    }
    for(var gi=0;gi<glassInset.length&&!prot;gi++){
     if(inPoly(u,v,glassInset[gi])){
      /* the frame exception (fitment round 3), REBUILT by the glass
         fix pass: the old test measured saturation as (max-min)/max,
         which explodes on dark pixels — dark teal glass tint
         (29,46,54 reads ratio-sat 0.46) and bright lavender/purple
         reflection speckle both classified as "paint" and were
         repainted (Inspector #2, full-res counts: 19.3% of amggt's
         in-polygon glass changed, incl. 89% of its bright
         reflection pixels; same class on alpina, bentley, jesko).
         The exception now fires only on TRUE PAINT in HSL terms:
         real chroma (S>=0.45) at mid lightness (0.30..0.72) — the
         luminance/saturation signature of body-coloured frame trim baked into the
         glasshouse. Dark tint, pale reflection, chrome and bright
         speckle are glass, and stay original. (No max-channel term:
         saturated bright paint legitimately has V near 1.0 — what
         separates it from specular is its chroma, tested above.) */
      var hsg=rgbToHsl(d[i4],d[i4+1],d[i4+2]);
      if(!(hsg[1]>=0.45&&hsg[2]>=0.30&&hsg[2]<=0.72)) prot=true;
     }
    }
    if(!prot&&fit.keep) for(var ki=0;ki<fit.keep.length;ki++){
     var k=fit.keep[ki]; if(u>=k[0]&&u<=k[2]&&v>=k[1]&&v<=k[3]){ prot=true; break; }
    }
    if(prot) continue;
    mask[y*W+x]=1;
    if(!gprot) gmask[y*W+x]=1;
    if((x&3)===0&&(y&3)===0) lvals.push(Math.max(d[i4],d[i4+1],d[i4+2])*0.5+Math.min(d[i4],d[i4+1],d[i4+2])*0.5);
   }
  }
  if(!lvals.length) return null;
  lvals.sort(function(a,b){return a-b;});
  var Lmed=lvals[Math.floor(lvals.length/2)]/255;
  /* ---- base respray: HSL swap toward the treatment, shading kept ---- */
  for(var y2=0;y2<H;y2++){
   var v2=(y2-bb.y)/bb.h;
   for(var x2=0;x2<W;x2++){
    var idx=y2*W+x2; if(!mask[idx]) continue;
    var i42=idx*4, u2=(x2-bb.x)/bb.w;
    var tgt=zoneTarget(brand,u2,v2,fit)||baseTarget(brand,u2,v2,fit);
    var thsl=rgbToHsl(tgt[0],tgt[1],tgt[2]);
    var ohsl=rgbToHsl(d[i42],d[i42+1],d[i42+2]);
    var L=ohsl[2], Lp;
    if(L<0.05) Lp=thsl[2]*0.35+L*0.5; /* deep shade keeps the hue at a third strength — round 1's flat clamp turned gloss shadow bands into black slabs (Bentley/Alpina) */
    else Lp=thsl[2]+(L>=Lmed? (L-Lmed)*0.8 : (L-Lmed)*0.45);
    if(Lp<0.03)Lp=0.03; if(Lp>0.97)Lp=0.97;
    if(ohsl[2]>0.965&&ohsl[1]<0.06) continue; /* near-white specular / clear lens only: stays (round 1's wider rule left whole silver panels unsprayed) */
    var rgb=hslToRgb(thsl[0],thsl[1],Lp);
    d[i42]=rgb[0]; d[i42+1]=rgb[1]; d[i42+2]=rgb[2];
   }
  }
  g.putImageData(idd,0,0);
  /* ---- graphics layer, composited through the same mask ---- */
  var gc=document.createElement("canvas"); gc.width=W; gc.height=H;
  var gg=gc.getContext("2d");
  paintGraphics(gg,fit,brand,bb,W,H);
  var mid=gg.getImageData(0,0,W,H), md=mid.data;
  for(var p=0;p<W*H;p++){ if(!gmask[p]) md[p*4+3]=0; }
  gg.putImageData(mid,0,0);
  g.drawImage(gc,0,0);
  c._liveryKey=key; _cache[key]=c; return c;
 }catch(e){ return null; }
}
function imgFor(car){
 if(!car||!FITS[car.id]) return null;
 if(equipped(car.id)!==FITS[car.id].brand) return null;
 if(!unlocked(car.id)) return null;
 return process(car,null);
}

/* ================= graphics painters (sprite px space) ================= */
function paintGraphics(g,fit,brand,bb,W,H){
 var P=PALETTES[brand];
 function X(f){ return bb.x+f*bb.w; }
 function Y(f){ return bb.y+f*bb.h; }
 var U=bb.h/722; /* the design's /722 unit, in px */
 if(brand==="fm") paintFM(g,fit,P,X,Y,U,bb);
 else if(brand==="auraflow") paintAura(g,fit,P,X,Y,U,bb);
 else if(brand==="walknsit") paintWalk(g,fit,P,X,Y,U,bb);
 else if(brand==="boost") paintBoost(g,fit,P,X,Y,U,bb);
 else if(brand==="banana") paintBanana(g,fit,P,X,Y,U,bb);
 else if(brand==="zilla") paintZilla(g,fit,P,X,Y,U,bb);
}
function paintFM(g,fit,P,X,Y,U,bb){
 /* liquid-level stripe: wheel-to-wheel ONLY (fitment law: it ends at
    the arch edges — endpoints derive from the measured wheel register,
    and the mask clips it off the discs regardless) */
 var rw=fit.wheels[0], fw=fit.wheels[fit.wheels.length-1];
 var x0=X(rw[0]+rw[2]+0.012), x1=X(fw[0]-fw[2]-0.012);
 var yT=Y(fit.rockerY), hgt=32*U;
 g.fillStyle=P.night; g.fillRect(x0,yT-5*U-3*U,x1-x0,5*U);            /* pinline above */
 g.fillStyle=P.serum; g.fillRect(x0,yT,x1-x0,hgt);                    /* the liquid */
 g.fillStyle=P.serumDeep; g.fillRect(x0,yT+hgt-3*U,x1-x0,3*U);        /* shadow edge */
 g.fillStyle=P.bone;                                                  /* etched ticks */
 var step=bb.w*0.028;
 for(var x=x0+step*0.5, n=0; x<x1-2; x+=step, n++){
  var th=(n%4===3)? hgt*0.8 : hgt*0.5;
  g.fillRect(x,yT+hgt-th,Math.max(2,2.2*U),th);
 }
 /* the seal: centred inside the clean door panel (fitment correction
    Dec 25: rearward of the reference composite's placement, clear of
    the shut-line, the fender vent and the arch edge) */
 var sim=sealImg();
 if(sim&&sim.complete&&sim.naturalWidth){
  var sh=fit.seal[2]*bb.h, sw=sh*(sim.naturalWidth/sim.naturalHeight);
  g.drawImage(sim, X(fit.seal[0])-sw/2, Y(fit.seal[1])-sh/2, sw, sh);
 }
 /* the lab's pilot light: one amber fleck on the wing endplate */
 g.fillStyle=P.amber;
 g.beginPath(); g.arc(X(fit.amber[0]),Y(fit.amber[1]),Math.max(2,7*U),0,6.2832); g.fill();
}
function paintAura(g,fit,P,X,Y,U,bb){
 /* horizon sweep: one silver line at the beltline, thinning to the nose */
 var yB=Y(fit.beltY), x0=bb.x+bb.w*0.005, x1=bb.x+bb.w*0.995, th=10*U;
 g.fillStyle=P.moonSilver;
 g.beginPath();
 g.moveTo(x0,yB-th*0.5); g.lineTo(x1,yB); g.lineTo(x0,yB+th*0.5); g.closePath(); g.fill();
 /* crescent high on the haunch (punched from the layer: base shows through) */
 var cx=X(fit.crescent[0]), cy=Y(fit.crescent[1]), r=30*U;
 g.fillStyle=P.moonSilver;
 g.beginPath(); g.arc(cx,cy,r,0,6.2832); g.fill();
 g.save(); g.globalCompositeOperation="destination-out";
 g.beginPath(); g.arc(cx+r*0.42,cy-r*0.30,r*0.86,0,6.2832); g.fill(); g.restore();
 /* wordmark, lowercase, small — the signature, never the pitch */
 g.fillStyle=P.moonSilver;
 g.font="600 "+Math.round(32*U)+"px 'Segoe UI', Arial, sans-serif";
 g.textBaseline="alphabetic";
 g.fillText("auraflow focus", X(fit.wordAt[0]), Y(fit.wordAt[1]));
 /* the Study/Focus tell: one mint dot on the front fender */
 g.fillStyle=P.focusMint;
 g.beginPath(); g.arc(X(fit.dot[0]),Y(fit.dot[1]),Math.max(2,9*U),0,6.2832); g.fill();
}
function pawPrint(g,cx,cy,s,rot,color,alpha){
 g.save(); g.translate(cx,cy); g.rotate(rot); g.globalAlpha=alpha; g.fillStyle=color;
 g.beginPath(); g.ellipse(0,s*0.18,s*0.34,s*0.27,0,0,6.2832); g.fill();
 var toes=[[-0.30,-0.22],[-0.11,-0.36],[0.11,-0.36],[0.30,-0.22]];
 for(var i=0;i<4;i++){ g.beginPath(); g.ellipse(toes[i][0]*s,toes[i][1]*s,s*0.105,s*0.15,0,0,6.2832); g.fill(); }
 g.restore();
}
function paintWalk(g,fit,P,X,Y,U,bb){
 /* coral door sweep: one rounded panel, top edge dipping in a smile */
 var dx0=X(fit.door[0]), dy0=Y(fit.door[1]), dx1=X(fit.door[2]), dy1=Y(fit.door[3]);
 var r=26*U, grad=g.createLinearGradient(0,dy0,0,dy1);
 grad.addColorStop(0,"#FF8A6B"); grad.addColorStop(0.5,P.coral); grad.addColorStop(1,"#E86444");
 g.fillStyle=grad; g.globalAlpha=0.93;
 g.beginPath();
 g.moveTo(dx0,dy0+24*U);
 g.quadraticCurveTo((dx0+dx1)/2,dy0+95*U,dx1,dy0+24*U);
 g.lineTo(dx1,dy1-r); g.quadraticCurveTo(dx1,dy1,dx1-r,dy1);
 g.lineTo(dx0+r,dy1); g.quadraticCurveTo(dx0,dy1,dx0,dy1-r);
 g.closePath(); g.fill();
 g.globalAlpha=1;
 /* the leash: a gently arcing teal band at the beltline + collar tag */
 var yB=Y(fit.beltY);
 g.strokeStyle=P.teal; g.lineWidth=14*U; g.lineCap="round";
 g.beginPath(); g.moveTo(bb.x+bb.w*0.01,yB);
 g.quadraticCurveTo(bb.x+bb.w*0.5,yB+12*U,bb.x+bb.w*0.99,yB);
 g.stroke();
 g.fillStyle=P.sunTag;
 g.beginPath(); g.arc(X(fit.tag[0]),Y(fit.tag[1]),22*U,0,6.2832); g.fill();
 g.fillStyle=P.teal;
 g.beginPath(); g.arc(X(fit.tag[0]),Y(fit.tag[1]),6*U,0,6.2832); g.fill();
 /* paw trail climbing the haunch, fading as it goes */
 var alphas=[1,0.55,0.30];
 for(var i=0;i<3;i++) pawPrint(g,X(fit.paws[i][0]),Y(fit.paws[i][1]),70*U,-0.35,P.coral,alphas[i]);
 /* wordmark on the rearmost panel */
 g.fillStyle=P.teal;
 g.font="700 "+Math.round(36*U)+"px 'Segoe UI', Arial, sans-serif";
 g.fillText("walknsit", X(fit.wordAt[0]), Y(fit.wordAt[1]));
}
function paintBoost(g,fit,P,X,Y,U,bb){
 /* the gauge: a 210-degree arc over the haunch, needle at redline */
 var cx=X(fit.gauge[0]), cy=Y(fit.gauge[1]), R=fit.gauge[2]*bb.h, bw2=26*U;
 var a0=Math.PI*0.89, a1=Math.PI*2.06; /* 160deg -> 371deg, over the top */
 function arcSeg(s,e,col){ g.strokeStyle=col; g.lineWidth=bw2; g.beginPath(); g.arc(cx,cy,R,s,e); g.stroke(); }
 arcSeg(a0,a0+(a1-a0)*0.36,P.gaugeGreen);
 arcSeg(a0+(a1-a0)*0.36,a0+(a1-a0)*0.71,P.gaugeAmber);
 arcSeg(a0+(a1-a0)*0.71,a1,P.redline);
 g.strokeStyle="#EDE6D6"; g.lineWidth=Math.max(2,2.4*U);
 for(var a=a0; a<=a1+0.001; a+=Math.PI/12){
  g.beginPath();
  g.moveTo(cx+Math.cos(a)*(R-bw2*0.62),cy+Math.sin(a)*(R-bw2*0.62));
  g.lineTo(cx+Math.cos(a)*(R+bw2*0.62),cy+Math.sin(a)*(R+bw2*0.62));
  g.stroke();
 }
 /* needle at the end of the sweep, pointing forward-down */
 var na=a1, nx=cx+Math.cos(na)*R, ny=cy+Math.sin(na)*R;
 g.fillStyle=P.redline;
 g.beginPath();
 g.moveTo(cx+Math.cos(na)*(R-bw2*1.5),cy+Math.sin(na)*(R-bw2*1.5));
 g.lineTo(nx+Math.cos(na)*bw2*0.9-Math.sin(na)*bw2*0.28, ny+Math.sin(na)*bw2*0.9+Math.cos(na)*bw2*0.28);
 g.lineTo(nx+Math.cos(na)*bw2*0.9+Math.sin(na)*bw2*0.28, ny+Math.sin(na)*bw2*0.9-Math.cos(na)*bw2*0.28);
 g.closePath(); g.fill();
 /* turbo swirl on the front fender: an original two-stroke spiral */
 g.strokeStyle=P.heat; g.lineWidth=Math.max(2,3.2*U); g.lineCap="round";
 for(var s2=0;s2<2;s2++){
  g.beginPath();
  var cx2=X(fit.swirl[0]), cy2=Y(fit.swirl[1]), R2=fit.swirl[2]*bb.h, off=s2*Math.PI;
  for(var t=0;t<=Math.PI*4.4;t+=0.15){
   var rr=R2*(t/(Math.PI*4.4)), px=cx2+Math.cos(t+off)*rr, py=cy2+Math.sin(t+off)*rr*0.92;
   if(t===0)g.moveTo(px,py); else g.lineTo(px,py);
  }
  g.stroke();
 }
 /* wordmark: block caps, two lines, at the door's front edge */
 g.fillStyle=P.heat;
 g.font="900 "+Math.round(52*U)+"px 'Arial Black', Arial, sans-serif";
 var wx=X(fit.wordAt[0]), wy=Y(fit.wordAt[1]);
 g.fillText("BUILT TO",wx,wy);
 g.fillText("BOOST",wx,wy+56*U);
}
function pixelText(g,text,x,yTop,targetH,maxW,color,shadow){
 /* chunky block letters: rendered small, scaled up unsmoothed.
    targetH = cap height in px; the strip never exceeds maxW. */
 var tc=document.createElement("canvas");
 var tg=tc.getContext("2d");
 tg.font="900 10px 'Courier New', monospace";
 var tw=Math.ceil(tg.measureText(text).width)+2;
 tc.width=tw; tc.height=13;
 tg=tc.getContext("2d");
 tg.font="900 10px 'Courier New', monospace"; tg.textBaseline="top";
 if(shadow){ tg.fillStyle=shadow; tg.fillText(text,1,1); }
 tg.fillStyle=color; tg.fillText(text,0,0);
 var tu=targetH/10;
 if(tw*tu>maxW) tu=maxW/tw;
 g.save(); g.imageSmoothingEnabled=false;
 g.drawImage(tc,x,yTop,tw*tu,13*tu);
 g.restore();
 return tw*tu;
}
function paintBanana(g,fit,P,X,Y,U,bb){
 var unit=18*U; /* the set's pixel grid: 18/722 of body height */
 /* pixel-step diagonal stripes across the haunch/roof-edge region */
 var rg=fit.stripes, rx0=X(rg[0][0]), ry0=Y(rg[0][1]), rx1=X(rg[1][0]), ry1=Y(rg[2][1]);
 g.save();
 g.beginPath(); g.rect(rx0,ry0,rx1-rx0,ry1-ry0); g.clip();
 var ci=0;
 for(var sx=rx0-unit*2; sx<rx1+unit; sx+=unit){
  for(var sy=ry0-unit*2; sy<ry1+unit; sy+=unit){
   var band=Math.floor(((sx-rx0)+(sy-ry0))/(unit*3));
   g.fillStyle=(band%2===0)? P.magenta : P.cyan;
   g.fillRect(sx,sy,unit+1,unit+1);
  }
  ci++;
 }
 g.restore();
 /* the pixel banana on the panel (original blocky geometry): a
    crescent — tips up at both ends, belly sagging between */
 var bx=X(fit.bananaAt[0]), by=Y(fit.bananaAt[1]), bh2=fit.bananaAt[2]*bb.h, pu=bh2/8;
 var map=[
  "X................X",
  "XX..............XX",
  "XXX............XXX",
  ".XXX..........XXX.",
  "..XXX........XXX..",
  "...XXX......XXX...",
  "....XXXXXXXXXX....",
  ".....XXXXXXXX....."];
 g.fillStyle=P.cabinet;
 for(var r2=0;r2<map.length;r2++) for(var c2=0;c2<map[r2].length;c2++)
  if(map[r2][c2]==="X") g.fillRect(bx-pu*9+c2*pu-pu*0.16, by-bh2/2+r2*pu-pu*0.16, pu*1.32, pu*1.32);
 g.fillStyle="#FFC400"; /* the fruit: a deeper cut of the base yellow */
 for(var r3=0;r3<map.length;r3++) for(var c3=0;c3<map[r3].length;c3++)
  if(map[r3][c3]==="X") g.fillRect(bx-pu*9+c3*pu, by-bh2/2+r3*pu, pu, pu);
 g.fillStyle=P.peel;
 for(var c4=6;c4<=11;c4++) g.fillRect(bx-pu*9+c4*pu, by-bh2/2+5*pu, pu, pu); /* peel highlight along the belly */
 /* wordmark along the rocker / side skirt, Player-2 Purple on Cyan:
    cap height ~5.5% of body height, fitted inside the panel width */
 var th=(fit.textH||0.055)*bb.h;
 pixelText(g,"BANANA ARCADE",X(fit.wordAt[0]),Y(fit.wordAt[1])-1.3*th,th,bb.w*0.42,P.purple,P.cyan);
}
function paintZilla(g,fit,P,X,Y,U,bb){
 /* film-strip beltline: bone sprockets on the black base, full length */
 var yB=Y(fit.beltY), sq=26*U, pitch=44*U, x0=bb.x+sq*0.4, x1=bb.x+bb.w-sq*0.4;
 g.fillStyle=P.reelBone;
 for(var x=x0; x<x1; x+=pitch){
  g.fillRect(x,yB-sq*1.30,sq,sq);
  g.fillRect(x,yB+sq*0.30,sq,sq);
 }
 /* the REC dot at the nose tip of the band */
 g.fillStyle=P.ember;
 g.beginPath(); g.arc(bb.x+bb.w-13*U,yB,13*U,0,6.2832); g.fill();
 /* kaiju silhouette: long low body, dorsal plates, tail to the bumper */
 var kx0=X(fit.kaiju[0]), ky0=Y(fit.kaiju[1]), kx1=X(fit.kaiju[2]), ky1=Y(fit.kaiju[3]);
 var kw=kx1-kx0, kh=ky1-ky0;
 var pts=[[0,0.66],[0.06,0.55],[0.14,0.47],[0.22,0.43],[0.27,0.24],[0.33,0.41],[0.40,0.22],[0.46,0.40],[0.53,0.26],[0.58,0.42],[0.65,0.37],[0.72,0.29],[0.82,0.29],[0.92,0.40],[0.98,0.44],[0.90,0.52],[0.80,0.50],[0.73,0.55],[0.68,0.60],[0.70,0.80],[0.75,0.99],[0.64,0.99],[0.59,0.83],[0.45,0.86],[0.34,0.82],[0.38,0.99],[0.27,0.99],[0.23,0.82],[0.10,0.84],[0.02,0.78]];
 g.fillStyle=P.gold;
 g.beginPath();
 pts.forEach(function(p,i){ var px=kx0+p[0]*kw, py=ky0+p[1]*kh; if(i===0)g.moveTo(px,py); else g.lineTo(px,py); });
 g.closePath(); g.fill();
 /* wordmark: letterspaced caps, small, on the front fender */
 g.fillStyle=P.gold;
 var fs2=Math.round((fit.wordSize||34)*U);
 g.font="700 "+fs2+"px 'Segoe UI', Arial, sans-serif";
 var word="ZILLA FILMS", wx=X(fit.wordAt[0]), wy=Y(fit.wordAt[1]), adv=fs2*0.98;
 for(var ci2=0;ci2<word.length;ci2++){ g.fillText(word[ci2],wx,wy); wx+= (word[ci2]===" "? adv*0.6 : adv); }
}

/* ================= surfaces ================= */
function panelHTML(car){
 var fit=car&&FITS[car.id]; if(!fit) return "";
 var B=BRANDS[fit.brand], un=unlocked(car.id), eq=equipped(car.id)===fit.brand, w=winsOf(car.id);
 var h='<div style="background:rgba(13,16,21,.82);border:1px solid #2a3038;border-radius:10px;padding:10px 12px;margin-top:10px;text-align:center">';
 h+='<div style="font-size:11px;letter-spacing:2px;color:#ffd23f;font-weight:800">🏁 HOUSE LIVERY · '+B.name+' — “'+B.treatment+'”</div>';
 if(!un){
  h+='<div style="font-size:12.5px;color:var(--mut);margin:5px 0 2px">This car wears a house livery — <b style="color:#e8ecf1">earned, never sold</b>. Win '+UNLOCK_WINS+' drag races in this car to earn it.<br><b style="color:#ffd23f">Drag wins in this car: '+Math.min(w,UNLOCK_WINS)+' / '+UNLOCK_WINS+'</b></div>';
 }else{
  h+='<div style="font-size:12.5px;color:var(--mut);margin:5px 0 8px">Earned with '+UNLOCK_WINS+' drag wins in this car — yours for good, free forever. Wheels, glass and trim stay original, as always.</div>';
  h+='<div style="display:flex;gap:6px;flex-wrap:wrap">'
   +'<button class="livery-btn" data-livery="'+fit.brand+'" style="flex:1 1 40%;min-height:44px;border-radius:10px;cursor:pointer;font-weight:800;font-size:12.5px;border:1px solid '+(eq?'#ffd23f':'#2a3038')+';background:'+(eq?'#2a2008':'#0d1015')+';color:'+(eq?'#ffd23f':'#ff5da2')+'">'+(eq?'✓ LIVERY ON':'🎨 EQUIP “'+B.treatment+'”')+'</button>'
   +'<button class="livery-btn" data-livery="" style="flex:1 1 40%;min-height:44px;border-radius:10px;cursor:pointer;font-weight:800;font-size:12.5px;border:1px solid '+(!eq?'#ffd23f':'#2a3038')+';background:'+(!eq?'#2a2008':'#0d1015')+';color:'+(!eq?'#ffd23f':'#9aa3ad')+'">STOCK PAINT</button>'
   +'</div>';
 }
 h+='</div>';
 return h;
}
function wire(car,renderFn){
 document.querySelectorAll(".livery-btn").forEach(function(b){
  b.addEventListener("click",function(){
   var brand=b.getAttribute("data-livery")||null;
   if((equipped(car.id)||null)===brand) return;
   equip(car.id,brand);
   try{ if(typeof window.coinSound==="function") window.coinSound(); }catch(e){}
   var B=BRANDS[FITS[car.id].brand];
   renderFn(brand? "🏁 House livery on: "+B.name+" — “"+B.treatment+'”. Earned, never sold.'
                 : "🏁 House livery off — stock paint, as she came.");
  });
 });
}
function showroomSwap(img,car){
 if(!car||!FITS[car.id]) return false;
 if(equipped(car.id)!==FITS[car.id].brand||!unlocked(car.id)) return false;
 var c=process(car,img); if(!c) return false;
 try{ img.src=c.toDataURL("image/webp",0.92); return true; }catch(e){ return false; }
}

var API={PALETTES:PALETTES,BRANDS:BRANDS,FITS:FITS,UNLOCK_WINS:UNLOCK_WINS,SEAL_SRC:SEAL_SRC,
 validate:validate,validateAll:validateAll,forCar:forCar,unlocked:unlocked,equipped:equipped,equip:equip,
 winsOf:winsOf,warm:warm,process:process,imgFor:imgFor,panelHTML:panelHTML,wire:wire,showroomSwap:showroomSwap};
if(typeof window!=="undefined") window.SpoolLiveries=API;
if(typeof module!=="undefined"&&module.exports) module.exports=API;
})();
