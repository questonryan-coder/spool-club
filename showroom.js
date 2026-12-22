/* v7293 SHOWROOM REBUILD (owner Dec 17: "showroom needs alot of work").
   v9878 RENAME (owner Dec 20 05:38, marketing/showroom/SPEC.md NAMING
   LAW): this viewer is THE SHOWROOM — side/front/rear stills are not a
   360, and no surface claims 360 until a car's full 16-angle filmstrip
   is live for that car. Internal ids (showroom360, __spool360) predate
   the law and stay; every player-visible label was renamed.
   Defects fixed: frames rendered at wildly different sizes/ground lines
   (side tiny+floating, rear huge, hero a black rectangle inset), hard pop
   every 22.5deg, controls below the stage eating the screen, false
   overclaim.
   Now: every cutout frame is alpha-bbox measured and normalized to one
   turntable width + one ground line; hero scene is full-bleed cover;
   rotation holds each rendered angle clean, then blends through the
   boundary; drag has inertia and snaps to a stop.
   v9871 INTERIM FIX (owner Dec 20 00:17, marketing/showroom/SPEC.md
   acceptance rules): the mirrored half-turn (scaleX(-1) stops) and the
   blend squash are REMOVED — the synthesized 209deg REAR 3/4 rendered
   cars rolled diagonally off their contact patch ("No car should look
   like this angle"). The turntable now holds only its TRUE rendered
   angles: 4 stops x 90deg (FRONT 3/4 -> SIDE -> REAR 3/4 -> SIDE),
   every frame flat on its wheels on one ground line, transitions are
   plain dissolves between true frames. Transport controls (prev /
   PAUSE SPIN / next) moved BELOW the stage — nothing overlays the car.
   The filmstrip redesign supersedes this interim build later. */
(function(){
"use strict";
var host=document.getElementById("showroom360"); if(!host||typeof CARS==="undefined") return;
var ALL=CARS.concat(typeof MONSTERS!=="undefined"?MONSTERS:[]);
function owned(id){ try{return JSON.parse(localStorage.getItem("spoolclub_garage")||"[]").some(function(g){return g.id===id;});}catch(e){return false;} }
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var idx=0, ang=90, auto=!window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    drag=null, vel=0, snapTo=null, resumeAt=0, raf=null, last=0, visible=true;
ALL.forEach(function(c,i){ if(c.id==="r34") idx=i; });
host.innerHTML=
 '<div style="background:radial-gradient(ellipse at 50% 0%,#1d2a47,#070a12 72%);border:1px solid #2e7cf6;border-radius:16px;padding:12px;margin:14px 0;box-shadow:0 0 24px rgba(46,124,246,.25)">'
+'<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap"><b style="font-size:17px;letter-spacing:.04em">THE SHOWROOM</b><span style="color:#9aa3ad;font-size:12px">all '+ALL.length+' machines · drag to spin</span></div>'
+'<select id="sr-car" aria-label="Choose machine for the showroom" style="width:100%;margin:9px 0;padding:11px;border-radius:10px;background:rgba(13,16,21,.9);color:#e8ecf1;border:1px solid #2e7cf6;font-size:15px;min-height:48px">'
+ALL.map(function(c,i){var lock=c.secret&&!owned(c.id);return '<option value="'+i+'">'+(owned(c.id)?"✓ ":"")+(lock?"Secret machine — dethrone the Drag King":esc(window.spoolFullName?window.spoolFullName(c):"Spool Club "+c.name))+'</option>';}).join("")
+'</select>'
+'<div id="sr-stage" role="slider" aria-label="Turntable, drag or use arrow keys" aria-valuemin="0" aria-valuemax="360" aria-valuenow="90" tabindex="0" style="position:relative;height:clamp(250px,64vw,400px);border-radius:12px;overflow:hidden;background:radial-gradient(ellipse at 50% 84%,rgba(46,124,246,.38),transparent 56%),linear-gradient(180deg,rgba(5,8,16,.18),rgba(5,8,16,.66)),url(art/nightmeet-backdrop-land.webp?v=9878) center/cover;touch-action:pan-y;cursor:grab;outline:none">'
+'<div id="sr-ring" style="position:absolute;left:9%;right:9%;bottom:6.5%;height:15%;border-radius:50%;border:2px solid rgba(245,197,66,.6);box-shadow:0 0 26px rgba(46,124,246,.55) inset,0 0 18px rgba(245,197,66,.25);background:radial-gradient(ellipse,rgba(0,0,0,.55),transparent 72%);pointer-events:none"></div>'
+'<img id="sr-a" alt="" draggable="false" style="position:absolute;pointer-events:none;will-change:transform,opacity">'
+'<img id="sr-b" alt="" draggable="false" style="position:absolute;pointer-events:none;will-change:transform,opacity;opacity:0">'
+'<span id="sr-badge" style="position:absolute;top:10px;left:10px;background:rgba(0,0,0,.68);color:#f5c542;font-weight:800;font-size:12px;padding:5px 10px;border-radius:999px;pointer-events:none"></span>'
+'<span id="sr-deg" style="position:absolute;top:10px;right:10px;background:rgba(0,0,0,.68);color:#fff;font-weight:800;font-size:12px;padding:5px 10px;border-radius:999px;pointer-events:none"></span>'
+'</div>'
+'<div id="sr-controls" style="display:flex;justify-content:center;align-items:center;gap:12px;margin-top:10px">'
+'<button id="sr-prev" aria-label="Previous machine" style="width:46px;height:46px;flex:none;border-radius:50%;border:3px solid #37c8ff;background:radial-gradient(circle at 35% 30%,#aee6ff,#1663c7 68%);box-shadow:0 0 14px rgba(55,200,255,.8),0 4px 0 #062a5e;cursor:pointer;display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M11 2 L4 8 L11 14 Z" fill="#fff"/></svg></button>'
+'<button id="sr-spin" style="min-height:42px;padding:8px 18px;border-radius:999px;border:3px solid #f5c542;background:radial-gradient(circle at 35% 30%,#fff3c4,#f5a623 68%);color:#191919;font-weight:900;box-shadow:0 0 14px rgba(245,197,66,.75),0 4px 0 #7a5200;cursor:pointer"></button>'
+'<button id="sr-next" aria-label="Next machine" style="width:46px;height:46px;flex:none;border-radius:50%;border:3px solid #37c8ff;background:radial-gradient(circle at 35% 30%,#aee6ff,#1663c7 68%);box-shadow:0 0 14px rgba(55,200,255,.8),0 4px 0 #062a5e;cursor:pointer;display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2 L12 8 L5 14 Z" fill="#fff"/></svg></button>'
+'</div>'
+'<div id="sr-dots" style="display:flex;gap:6px;justify-content:center;margin-top:9px" role="group" aria-label="Showroom angles"></div>'
+'<div id="sr-name" style="text-align:center;font-weight:800;font-size:16px;margin-top:7px"></div>'
+'<div id="sr-spec" style="text-align:center;color:#9aa3ad;font-size:12.5px"></div>'
+'<div style="text-align:center;color:#9aa3ad;font-size:11.5px;margin-top:5px">3 rendered angles — front 3/4, side, rear 3/4 — every stop flat on its wheels, the car itself, never card art</div></div>';
function dimsOf(c){ /* v9846: the spec line carries the car's real dimensions — the cheapest honest scale storytelling there is */
 try{ var s=window.__spoolPhys&&window.__spoolPhys.scaleOf(c); if(s&&s.len) return " · "+s.len.toFixed(2)+" m long · "+s.h.toFixed(2)+" m tall"; }catch(e){}
 return "";
}
var sel=document.getElementById("sr-car"),stage=document.getElementById("sr-stage"),
 imA=document.getElementById("sr-a"),imB=document.getElementById("sr-b"),
 badge=document.getElementById("sr-badge"),deg=document.getElementById("sr-deg"),
 dots=document.getElementById("sr-dots");
sel.value=String(idx);
var STOP_LABELS=["FRONT 3/4","SIDE","REAR 3/4","SIDE"];
var dotEls=STOP_LABELS.map(function(l,i){
 var b=document.createElement("button"); b.type="button"; b.textContent=l;
 b.setAttribute("aria-label","Go to "+l+" angle");
 b.style.cssText="flex:1;min-width:0;white-space:nowrap;min-height:34px;padding:5px 2px;border-radius:999px;border:1.5px solid #2e4a73;background:rgba(10,18,36,.85);color:#9aa3ad;font-size:9.5px;font-weight:800;cursor:pointer";
 b.addEventListener("click",function(){ snapTo=i*90; resumeAt=performance.now()+5000; });
 dots.appendChild(b); return b;
});
function frames(c){
 var front="art/front/"+c.id+".webp?v=9876", side=(c.sideArt||"art/side/"+c.id+".webp").split("?")[0]+"?v=9876",
     rear="art/rear/"+c.id+".webp?v=9877", hero=side; /* v9843 owner ruling (Dec 18, 2026): the showroom shows the car itself, never card art — the old HERO stop used c.art (card art); it now presents the side sprite on the stage like every other stop */
 /* w = turntable width fraction the car's alpha bbox is normalized to.
    v9846 Compressed Truth: the fraction scales with the machine —
    base x min(1, disp^0.7) — so a kart sits small on the ring and a car
    keeps the full stage; giants (disp >= 1) stay full width and separate
    by height under the stage cap instead. */
 var _sf=1; try{ var _so=window.__spoolPhys&&window.__spoolPhys.scaleOf(c); if(_so&&_so.disp) _sf=Math.min(1,Math.pow(_so.disp,0.7)); }catch(e){}
 return [{src:front,label:"FRONT 3/4",flip:1,w:.86*_sf},{src:side,label:"SIDE",flip:1,w:.94*_sf},
         {src:rear,label:"REAR 3/4",flip:1,w:.88*_sf},{src:side,label:"SIDE",flip:1,w:.94*_sf}];
}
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
  i.src=f.src; meta[f.src]={loading:1};
 });
}
function layout(im,f){
 var W=stage.clientWidth,H=stage.clientHeight; if(!W||!H)return;
 if(f.scene){ /* hero scene art: full-bleed cover, no black rectangle */
  im.style.left="0"; im.style.top="0"; im.style.width="100%"; im.style.height="100%";
  if(H<120){ /* v9842 short stage (landscape phone, fit.js caps the stage
     at 84px): cover would slice the car to a midsection band — contain
     keeps the whole scene visible over the stage backdrop instead */
   im.style.objectFit="contain"; im.style.objectPosition="50% 50%";
   return;
  }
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
 document.getElementById("sr-name").textContent=lock?"Secret machine":((window.__spoolNumTag?window.__spoolNumTag(c):"")+c.name)+(owned(c.id)?"  ✓ IN YOUR GARAGE":""); /* v9880 K SHIP: roster number on the showroom card (marketing/ROSTER-NUMBERS.md) */
 document.getElementById("sr-spec").textContent=lock?"Earn it by dethroning the Drag King — then spin it here.":(c.hp+" hp · 0–60 "+c.zero+"s · top "+c.top+" mph · "+(c.years||"")+dimsOf(c));
 stage.style.boxShadow=c.id==="roadster2"?"inset 0 0 0 3px rgba(255,210,63,.85),inset 0 0 64px rgba(255,170,40,.45)":"";
 var filt=lock?"blur(14px) brightness(.55) drop-shadow(0 14px 18px rgba(0,0,0,.65))":"drop-shadow(0 14px 18px rgba(0,0,0,.65))";
 imA.style.filter=imB.style.filter=filt;
 imA.alt=imB.alt=lock?"Secret machine":c.name;
 draw();
}
function draw(){
 if(!FR.length)return;
 var a=((ang%360)+360)%360, pos=a/90, i=Math.floor(pos)%4, j=(i+1)%4, t=pos-Math.floor(pos);
 /* hold the rendered angle clean, dissolve only through the boundary —
    v9871: no squash, no mirror; both frames sit flat on the ground line */
 var blend=t<.72?0:(t-.72)/.28; blend=blend*blend*(3-2*blend);
 function put(im,f,op){
  if(im.getAttribute("src")!==f.src)im.setAttribute("src",f.src);
  layout(im,f);
  im.style.opacity=op;
  im.style.transform="scaleX("+f.flip+")";
  im.style.transformOrigin="50% 88%";
 }
 put(imA,FR[i],1-blend); put(imB,FR[j],blend);
 var cur=blend<.5?i:j;
 badge.textContent=(ALL[idx]&&ALL[idx].id==="roadster2"?"WHITE ROADSTER · DRIVABLE · WINNABLE · ":"")+FR[cur].label;
 deg.textContent=Math.round(a)+"° / 360°";
 dotEls.forEach(function(b,k){
  var on=k===cur;
  b.style.borderColor=on?"#f5c542":"#2e4a73";
  b.style.color=on?"#f5c542":"#9aa3ad";
  b.style.background=on?"rgba(60,44,4,.9)":"rgba(10,18,36,.85)";
 });
 stage.setAttribute("aria-valuenow",Math.round(a));
 stage.setAttribute("aria-valuetext",Math.round(a)+" degrees, "+badge.textContent);
}
function nearestStop(a){ return Math.round(a/90)*90; }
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
 if(e.key==="ArrowLeft"){snapTo=nearestStop(ang)-90;resumeAt=performance.now()+5000;e.preventDefault();e.stopPropagation();}
 if(e.key==="ArrowRight"){snapTo=nearestStop(ang)+90;resumeAt=performance.now()+5000;e.preventDefault();e.stopPropagation();}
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
