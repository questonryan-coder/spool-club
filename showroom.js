/* v7293 360 SHOWROOM REBUILD (owner Dec 17: "360 showroom needs alot of work").
   Defects fixed: frames rendered at wildly different sizes/ground lines
   (side tiny+floating, rear huge, hero a black rectangle inset), hard pop
   every 22.5deg, controls below the stage eating the screen, false
   overclaim.
   Now: every cutout frame is alpha-bbox measured and normalized to one
   turntable width + one ground line; hero scene is full-bleed cover;
   rotation holds each rendered angle clean, then blends+squashes through
   the boundary; drag has inertia and snaps to a stop; controls overlay
   the stage; honest label — 4 rendered angles, mirrored for the full turn.
   8 stops x 45deg: FRONT 3/4 -> HERO -> SIDE -> REAR 3/4 -> mirrored. */
(function(){
"use strict";
var host=document.getElementById("showroom360"); if(!host||typeof CARS==="undefined") return;
var ALL=CARS.concat(typeof MONSTERS!=="undefined"?MONSTERS:[]);
function owned(id){ try{return JSON.parse(localStorage.getItem("spoolclub_garage")||"[]").some(function(g){return g.id===id;});}catch(e){return false;} }
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var idx=0, ang=45, auto=!window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    drag=null, vel=0, snapTo=null, resumeAt=0, raf=null, last=0, visible=true;
ALL.forEach(function(c,i){ if(c.id==="r34") idx=i; });
host.innerHTML=
 '<div style="background:radial-gradient(ellipse at 50% 0%,#1d2a47,#070a12 72%);border:1px solid #2e7cf6;border-radius:16px;padding:12px;margin:14px 0;box-shadow:0 0 24px rgba(46,124,246,.25)">'
+'<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap"><b style="font-size:17px;letter-spacing:.04em">360° SHOWROOM</b><span style="color:#9aa3ad;font-size:12px">all '+ALL.length+' machines · drag to spin</span></div>'
+'<select id="sr-car" aria-label="Choose machine for 360 showroom" style="width:100%;margin:9px 0;padding:11px;border-radius:10px;background:rgba(13,16,21,.9);color:#e8ecf1;border:1px solid #2e7cf6;font-size:15px;min-height:48px">'
+ALL.map(function(c,i){var lock=c.secret&&!owned(c.id);return '<option value="'+i+'">'+(owned(c.id)?"✓ ":"")+(lock?"Secret machine — Orbital Catch":esc(c.name))+'</option>';}).join("")
+'</select>'
+'<div id="sr-stage" role="slider" aria-label="360 degree turntable, drag or use arrow keys" aria-valuemin="0" aria-valuemax="360" aria-valuenow="45" tabindex="0" style="position:relative;height:clamp(250px,64vw,400px);border-radius:12px;overflow:hidden;background:radial-gradient(ellipse at 50% 84%,rgba(46,124,246,.38),transparent 56%),linear-gradient(180deg,rgba(5,8,16,.18),rgba(5,8,16,.66)),url(art/nightmeet-backdrop-land.webp?v=6957) center/cover;touch-action:pan-y;cursor:grab;outline:none">'
+'<div id="sr-ring" style="position:absolute;left:9%;right:9%;bottom:6.5%;height:15%;border-radius:50%;border:2px solid rgba(245,197,66,.6);box-shadow:0 0 26px rgba(46,124,246,.55) inset,0 0 18px rgba(245,197,66,.25);background:radial-gradient(ellipse,rgba(0,0,0,.55),transparent 72%);pointer-events:none"></div>'
+'<img id="sr-a" alt="" draggable="false" style="position:absolute;pointer-events:none;will-change:transform,opacity">'
+'<img id="sr-b" alt="" draggable="false" style="position:absolute;pointer-events:none;will-change:transform,opacity;opacity:0">'
+'<span id="sr-badge" style="position:absolute;top:10px;left:10px;background:rgba(0,0,0,.68);color:#f5c542;font-weight:800;font-size:12px;padding:5px 10px;border-radius:999px;pointer-events:none"></span>'
+'<span id="sr-deg" style="position:absolute;top:10px;right:10px;background:rgba(0,0,0,.68);color:#fff;font-weight:800;font-size:12px;padding:5px 10px;border-radius:999px;pointer-events:none"></span>'
+'<button id="sr-prev" aria-label="Previous machine" style="position:absolute;left:8px;top:44%;width:46px;height:46px;border-radius:50%;border:3px solid #37c8ff;background:radial-gradient(circle at 35% 30%,#aee6ff,#1663c7 68%);box-shadow:0 0 14px rgba(55,200,255,.8),0 4px 0 #062a5e;cursor:pointer;display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M11 2 L4 8 L11 14 Z" fill="#fff"/></svg></button>'
+'<button id="sr-next" aria-label="Next machine" style="position:absolute;right:8px;top:44%;width:46px;height:46px;border-radius:50%;border:3px solid #37c8ff;background:radial-gradient(circle at 35% 30%,#aee6ff,#1663c7 68%);box-shadow:0 0 14px rgba(55,200,255,.8),0 4px 0 #062a5e;cursor:pointer;display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2 L12 8 L5 14 Z" fill="#fff"/></svg></button>'
+'<div style="position:absolute;left:0;right:0;bottom:8px;display:flex;justify-content:center">'
+'<button id="sr-spin" style="min-height:42px;padding:8px 18px;border-radius:999px;border:3px solid #f5c542;background:radial-gradient(circle at 35% 30%,#fff3c4,#f5a623 68%);color:#191919;font-weight:900;box-shadow:0 0 14px rgba(245,197,66,.75),0 4px 0 #7a5200;cursor:pointer"></button>'
+'</div></div>'
+'<div id="sr-dots" style="display:flex;gap:6px;justify-content:center;margin-top:9px" role="group" aria-label="Showroom angles"></div>'
+'<div id="sr-name" style="text-align:center;font-weight:800;font-size:16px;margin-top:7px"></div>'
+'<div id="sr-spec" style="text-align:center;color:#9aa3ad;font-size:12.5px"></div>'
+'<div id="sr-mode" style="text-align:center;color:#9aa3ad;font-size:11.5px;margin-top:5px">16-frame turntable ring blended from this car\'s own rendered angles + mirrors — in-between frames are morphs of one real angle, not new renders · cards &amp; merch always use the hero angle</div></div>';
var sel=document.getElementById("sr-car"),stage=document.getElementById("sr-stage"),
 imA=document.getElementById("sr-a"),imB=document.getElementById("sr-b"),
 badge=document.getElementById("sr-badge"),deg=document.getElementById("sr-deg"),
 dots=document.getElementById("sr-dots");
sel.value=String(idx);
/* v9813: 16 ring stops x 22.5deg — dots are compact position markers */
var STOP_LABELS=["FRONT 3/4","FRONT-SIDE","FRONT-SIDE","SIDE","SIDE-REAR","REAR-SIDE","REAR 3/4","REAR 3/4","REAR 3/4","REAR-SIDE","SIDE-REAR","SIDE","SIDE-FRONT","FRONT-SIDE","FRONT 3/4","FRONT 3/4"];
var dotEls=STOP_LABELS.map(function(l,i){
 var b=document.createElement("button"); b.type="button"; b.textContent="";
 b.setAttribute("aria-label","Go to "+(i*22.5)+" degrees ("+l+")");
 b.style.cssText="flex:1;min-width:0;min-height:16px;padding:0;border-radius:999px;border:1.5px solid #2e4a73;background:rgba(10,18,36,.85);cursor:pointer";
 b.addEventListener("click",function(){ snapTo=i*22.5; resumeAt=performance.now()+5000; });
 dots.appendChild(b); return b;
});
function legacyFrames(c){
 var front="art/front/"+c.id+".webp?v=9669", side=(c.sideArt||"art/side/"+c.id+".webp").split("?")[0]+"?v=8877",
     rear="art/rear/"+c.id+".webp?v=9669", hero=c.art;
 /* w = turntable width fraction the car's alpha bbox is normalized to */
 return [{src:front,label:"FRONT 3/4",flip:1,w:.86},{src:hero,label:"HERO · MERCH ANGLE",flip:1,scene:1},
         {src:side,label:"SIDE",flip:1,w:.94},{src:rear,label:"REAR 3/4",flip:1,w:.88},
         {src:rear,label:"REAR 3/4",flip:-1,w:.88},{src:side,label:"SIDE",flip:-1,w:.94},
         {src:hero,label:"HERO · MERCH ANGLE",flip:-1,scene:1},{src:front,label:"FRONT 3/4",flip:-1,w:.86}];
}
/* v9813 ring: 16 baked frames (diag/make-v9813-ring.py) on one canvas +
   one ground line; falls back to the legacy 8-stop frames per car if a
   ring frame fails to load. STEP = degrees per frame for draw(). */
var ringBroken={};
function frames(c){
 if(ringBroken[c.id]) return legacyFrames(c);
 var out=[];
 for(var i=0;i<16;i++) out.push({src:"art/ring/"+c.id+"-"+(i<10?"0":"")+i+".webp?v=9813",label:STOP_LABELS[i],flip:1,w:.96,ring:1});
 return out;
}
function frameStep(){ return FR.length===16?22.5:45; }
var FR=[],meta={}; /* src -> {nw,nh,box:{x,y,w,h}|null} alpha bbox, measured once */
function measure(src,img){
 if(meta[src]&&meta[src].box!==undefined)return;
 var m={nw:img.naturalWidth,nh:img.naturalHeight,box:null};
 try{
  var S=180, cv=document.createElement("canvas"),
      sc=Math.min(1,S/Math.max(m.nw,m.nh));
  cv.width=Math.max(1,Math.round(m.nw*sc)); cv.height=Math.max(1,Math.round(m.nh*sc));
  var cx=cv.getContext("2d",{willReadFrequently:true});
  cx.drawImage(img,0,0,cv.width,cv.height);
  var d=cx.getImageData(0,0,cv.width,cv.height).data,
      x0=cv.width,y0=cv.height,x1=-1,y1=-1;
  for(var y=0;y<cv.height;y++)for(var x=0;x<cv.width;x++){
   if(d[(y*cv.width+x)*4+3]>24){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
  }
  if(x1>=0)m.box={x:x0/sc,y:y0/sc,w:(x1-x0+1)/sc,h:(y1-y0+1)/sc};
 }catch(e){ m.box=null; }
 meta[src]=m;
}
function preload(){
 FR.forEach(function(f){
  if(meta[f.src])return;
  var i=new Image(); i.decoding="async";
  i.onload=function(){ measure(f.src,i); draw(); };
  if(f.ring){ i.onerror=function(){ var c=ALL[idx]; if(c&&!ringBroken[c.id]){ ringBroken[c.id]=1; FR=legacyFrames(c); preload(); draw(); } }; }
  i.src=f.src; meta[f.src]={loading:1};
 });
}
function layout(im,f){
 var W=stage.clientWidth,H=stage.clientHeight; if(!W||!H)return;
 if(f.scene){ /* hero scene art: full-bleed cover, no black rectangle */
  im.style.left="0"; im.style.top="0"; im.style.width="100%"; im.style.height="100%";
  im.style.objectFit="cover"; im.style.objectPosition="50% 62%";
  return;
 }
 im.style.objectFit=""; im.style.objectPosition="";
 var m=meta[f.src];
 if(!m||!m.nw||!m.box){ /* not measured yet: safe contain, bottom-anchored */
  im.style.left="4%"; im.style.width="92%"; im.style.height="82%";
  im.style.top=""; im.style.bottom="9%"; im.style.objectFit="contain"; return;
 }
 im.style.bottom="";
 var targetW=W*f.w, scale=targetW/m.box.w;
 /* never taller than the stage: tall rear frames shrink to fit height */
 var maxH=H*.80; if(m.box.h*scale>maxH)scale=maxH/m.box.h;
 var iw=m.nw*scale, ih=m.nh*scale;
 var ground=H*.885; /* one ground line for every angle */
 im.style.width=iw+"px"; im.style.height=ih+"px";
 im.style.left=(W/2-(m.box.x+m.box.w/2)*scale)+"px";
 im.style.top=(ground-(m.box.y+m.box.h)*scale)+"px";
}
function setCar(i){
 idx=(i+ALL.length)%ALL.length; sel.value=String(idx);
 var c=ALL[idx],lock=c.secret&&!owned(c.id);
 FR=frames(c); preload();
 document.getElementById("sr-name").textContent=lock?"Secret machine":c.name+(owned(c.id)?"  ✓ IN YOUR GARAGE":"");
 document.getElementById("sr-spec").textContent=lock?"Earn it in the Orbital Catch — then spin it here.":(c.hp+" hp · 0–60 "+c.zero+"s · top "+c.top+" mph · "+(c.years||""));
 stage.style.boxShadow=c.id==="roadster2"?"inset 0 0 0 3px rgba(255,210,63,.85),inset 0 0 64px rgba(255,170,40,.45)":"";
 var filt=lock?"blur(14px) brightness(.55) drop-shadow(0 14px 18px rgba(0,0,0,.65))":"drop-shadow(0 14px 18px rgba(0,0,0,.65))";
 imA.style.filter=imB.style.filter=filt;
 imA.alt=imB.alt=lock?"Secret machine":c.name;
 draw();
 /* v9813: real-3D viewer (showroom3d.js) takes over the stage for cars
    that have a GLB model; it hides itself for turntable cars. */
 if(window.__spool3603dHook){ try{ window.__spool3603dHook(c,stage,lock); }catch(e){} }
}
function draw(){
 if(!FR.length)return;
 var step=frameStep(), N=FR.length;
 var a=((ang%360)+360)%360, pos=a/step, i=Math.floor(pos)%N, j=(i+1)%N, t=pos-Math.floor(pos);
 /* hold the rendered angle clean, blend only through the boundary */
 var blend=t<.72?0:(t-.72)/.28; blend=blend*blend*(3-2*blend);
 var squash=1-(N===16?0.05:0.13)*Math.sin(Math.min(1,Math.max(0,(t-.6)/.4))*Math.PI);
 function put(im,f,op){
  if(im.getAttribute("src")!==f.src)im.setAttribute("src",f.src);
  layout(im,f);
  im.style.opacity=op;
  im.style.transform="scaleX("+(f.flip*squash)+")";
  im.style.transformOrigin="50% 88%";
 }
 put(imA,FR[i],1-blend); put(imB,FR[j],blend);
 var cur=blend<.5?i:j;
 badge.textContent=(ALL[idx]&&ALL[idx].id==="roadster2"?"WHITE ROADSTER · DRIVABLE · WINNABLE · ":"")+FR[cur].label;
 deg.textContent=Math.round(a)+"° / 360°";
 var dotCur=(N===16)?cur:cur*2;
 dotEls.forEach(function(b,k){
  var on=k===dotCur;
  b.style.borderColor=on?"#f5c542":"#2e4a73";
  b.style.color=on?"#f5c542":"#9aa3ad";
  b.style.background=on?"rgba(60,44,4,.9)":"rgba(10,18,36,.85)";
 });
 stage.setAttribute("aria-valuenow",Math.round(a));
 stage.setAttribute("aria-valuetext",Math.round(a)+" degrees, "+badge.textContent);
}
function nearestStop(a){ var s=frameStep(); return Math.round(a/s)*s; }
function tick(ts){
 var dt=last?Math.min(50,ts-last):16; last=ts;
 if(visible&&!document.hidden){
  if(snapTo!==null&&!drag){
   var target=snapTo, diff=((target-ang)%360+540)%360-180;
   if(Math.abs(diff)<.4){ ang=target; snapTo=null; }
   else ang+=diff*Math.min(1,dt*.012);
   draw();
  }else if(!drag&&Math.abs(vel)>.02){
   ang+=vel*dt; vel*=Math.pow(.92,dt/16);
   if(Math.abs(vel)<=.02){ vel=0; snapTo=nearestStop(ang); }
   draw();
  }else if(auto&&!drag&&ts>resumeAt){
   ang+=dt*.018; draw(); /* full turn ~20s, readable stops */
  }
 }
 raf=requestAnimationFrame(tick);
}
raf=requestAnimationFrame(tick);
if(window.IntersectionObserver){ new IntersectionObserver(function(es){visible=!!(es[0]&&es[0].isIntersecting);last=0;},{rootMargin:"120px"}).observe(host); }
window.addEventListener("resize",draw);
sel.addEventListener("change",function(){setCar(+sel.value);});
document.getElementById("sr-prev").addEventListener("click",function(){setCar(idx-1);});
document.getElementById("sr-next").addEventListener("click",function(){setCar(idx+1);});
var spin=document.getElementById("sr-spin");
function spinLabel(){ spin.textContent=auto?"PAUSE SPIN":"AUTO-SPIN"; spin.setAttribute("aria-pressed",auto?"true":"false"); }
spinLabel();
spin.addEventListener("click",function(){auto=!auto;resumeAt=0;spinLabel();});
stage.addEventListener("pointerdown",function(e){
 if(window.__sr3dActive)return; /* v9813: the 3D viewer owns drag on the stage */
 if(e.target.closest&&e.target.closest("button"))return;
 drag={x:e.clientX,ang:ang,t:performance.now(),lx:e.clientX,lt:performance.now()};
 vel=0; snapTo=null; stage.setPointerCapture(e.pointerId); stage.style.cursor="grabbing";
});
stage.addEventListener("pointermove",function(e){
 if(!drag)return;
 var now=performance.now();
 if(now>drag.lt)vel=(e.clientX-drag.lx)*.55/Math.max(1,now-drag.lt);
 drag.lx=e.clientX; drag.lt=now;
 ang=drag.ang+(e.clientX-drag.x)*.55; draw();
});
function endDrag(){
 if(!drag)return; drag=null; stage.style.cursor="grab";
 resumeAt=performance.now()+5000;
 if(Math.abs(vel)<=.02)snapTo=nearestStop(ang);
}
stage.addEventListener("pointerup",endDrag); stage.addEventListener("pointercancel",endDrag);
stage.addEventListener("keydown",function(e){
 if(e.key==="ArrowLeft"){snapTo=nearestStop(ang)-45;resumeAt=performance.now()+5000;e.preventDefault();e.stopPropagation();}
 if(e.key==="ArrowRight"){snapTo=nearestStop(ang)+45;resumeAt=performance.now()+5000;e.preventDefault();e.stopPropagation();}
 if(e.key==="ArrowUp"){setCar(idx-1);e.preventDefault();e.stopPropagation();}
 if(e.key==="ArrowDown"){setCar(idx+1);e.preventDefault();e.stopPropagation();}
});
window.__spool360={count:ALL.length,
 frames:function(){return FR.map(function(f){return f.label;});},
 setCar:setCar, angle:function(){return ((ang%360)+360)%360;},
 setAngle:function(a){ang=a;snapTo=null;vel=0;draw();},
 measured:function(){return FR.map(function(f){var m=meta[f.src];return !!(m&&m.box);});}};
setCar(idx);
})();
