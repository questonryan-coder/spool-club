/* v191 360 SHOWROOM — every machine fully rendered 360 degrees.
   8 stops x 45deg: FRONT 3/4 (art/front) -> HERO best/merch angle (card art)
   -> SIDE (art/side) -> REAR 3/4 (art/rear) -> mirrored REAR/SIDE/HERO/FRONT.
   Drag to spin, auto-rotate, arcade SELECT buttons step. Merch/cards keep
   the hero best angle untouched — turntable is showroom only. */
(function(){
"use strict";
var host=document.getElementById("showroom360"); if(!host||typeof CARS==="undefined") return;
var ALL=CARS.concat(typeof MONSTERS!=="undefined"?MONSTERS:[]);
function owned(id){ try{return JSON.parse(localStorage.getItem("spoolclub_garage")||"[]").some(function(g){return g.id===id;});}catch(e){return false;} }
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var idx=0, ang=45, auto=!window.matchMedia("(prefers-reduced-motion: reduce)").matches, drag=null, raf=null, last=0, visible=true; /* v224 reduced-motion + offscreen pause */
ALL.forEach(function(c,i){ if(c.id==="r34") idx=i; });
host.innerHTML=
 '<div style="background:radial-gradient(ellipse at 50% 30%,#1b2740,#070a12 70%);border:1px solid #2e7cf6;border-radius:16px;padding:14px;margin:14px 0">'
+'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-size:17px">🔄 360° SHOWROOM</b><span style="color:#9aa3ad;font-size:12.5px">all '+ALL.length+' machines · drag to spin · every angle rendered</span></div>'
+'<select id="sr-car" aria-label="Choose machine for 360 showroom" style="width:100%;margin:10px 0;padding:11px;border-radius:10px;background:rgba(13,16,21,.82);color:#e8ecf1;border:1px solid #232833;font-size:15px">'
+ALL.map(function(c,i){var lock=c.secret&&!owned(c.id);return '<option value="'+i+'">'+(owned(c.id)?"✓ ":"")+(lock?"🔒 Secret machine — Orbital Catch":esc(c.name))+'</option>';}).join("")
+'</select>'
+'<div id="sr-stage" role="slider" aria-label="360 degree turntable, drag or use arrow keys" aria-valuemin="0" aria-valuemax="360" aria-valuenow="45" tabindex="0" style="position:relative;height:min(52vw,340px,62vh);min-height:210px;border-radius:12px;overflow:hidden;background:radial-gradient(ellipse at 50% 82%,rgba(46,124,246,.35),transparent 55%),linear-gradient(180deg,rgba(5,8,16,.25),rgba(5,8,16,.72)),url(art/nightmeet-backdrop-land.webp?v=5973) center/cover; /* v5973 showroom night-meet */touch-action:pan-y;cursor:grab;outline:none">'
+'<div style="position:absolute;left:8%;right:8%;bottom:9%;height:34px;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.75),transparent 70%)"></div>'
+'<div style="position:absolute;left:12%;right:12%;bottom:7%;height:54px;border-radius:50%;border:2px solid rgba(245,197,66,.55);box-shadow:0 0 24px rgba(46,124,246,.5) inset"></div>'
+'<img id="sr-a" alt="" draggable="false" style="position:absolute;inset:0;margin:auto;max-width:92%;max-height:88%;object-fit:contain;pointer-events:none;filter:drop-shadow(0 14px 18px rgba(0,0,0,.65))">'
+'<img id="sr-b" alt="" draggable="false" style="position:absolute;inset:0;margin:auto;max-width:92%;max-height:88%;object-fit:contain;pointer-events:none;filter:drop-shadow(0 14px 18px rgba(0,0,0,.65));opacity:0">'
+'<span id="sr-badge" style="position:absolute;top:10px;left:10px;background:rgba(0,0,0,.65);color:#f5c542;font-weight:800;font-size:12px;padding:5px 9px;border-radius:999px"></span>'
+'<span id="sr-deg" style="position:absolute;top:10px;right:10px;background:rgba(0,0,0,.65);color:#fff;font-weight:800;font-size:12px;padding:5px 9px;border-radius:999px"></span>'
+'</div>'
+'<div id="sr-name" style="text-align:center;font-weight:800;font-size:17px;margin-top:10px"></div>'
+'<div id="sr-spec" style="text-align:center;color:#9aa3ad;font-size:13px"></div>'
+'<div style="display:flex;gap:10px;justify-content:center;align-items:center;margin-top:12px">'
+'<button id="sr-prev" aria-label="Previous machine" style="width:52px;height:52px;border-radius:50%;border:3px solid #0b3d91;background:radial-gradient(circle at 35% 30%,#7db8ff,#1663c7 65%);color:#fff;font-size:20px;font-weight:900;box-shadow:0 4px 0 #062a5e">◀</button>'
+'<button id="sr-spin" style="min-height:48px;padding:10px 18px;border-radius:999px;border:3px solid #7a5200;background:radial-gradient(circle at 35% 30%,#ffe08a,#f5a623 65%);color:#191919;font-weight:900;box-shadow:0 4px 0 #7a5200">⏸ PAUSE SPIN</button>'
+'<button id="sr-next" aria-label="Next machine" style="width:52px;height:52px;border-radius:50%;border:3px solid #0b3d91;background:radial-gradient(circle at 35% 30%,#7db8ff,#1663c7 65%);color:#fff;font-size:20px;font-weight:900;box-shadow:0 4px 0 #062a5e">▶</button>'
+'</div><div style="text-align:center;color:#9aa3ad;font-size:12px;margin-top:8px">FRONT · ⭐ HERO / MERCH ANGLE · SIDE · REAR · full 360° — cards &amp; merch always use the best hero angle</div></div>';
var sel=document.getElementById("sr-car"),stage=document.getElementById("sr-stage"),
 imA=document.getElementById("sr-a"),imB=document.getElementById("sr-b"),
 badge=document.getElementById("sr-badge"),deg=document.getElementById("sr-deg");
sel.value=String(idx);
function frames(c){
 var front="art/front/"+c.id+".webp?v=6813", side=(c.sideArt||"art/side/"+c.id+".webp").split("?")[0]+"?v=6813",
     rear="art/rear/"+c.id+".webp?v=6813", hero=c.art;
 return [{src:front,label:"FRONT 3/4",flip:1},{src:hero,label:"⭐ HERO · MERCH ANGLE",flip:1},
         {src:side,label:"SIDE",flip:1},{src:rear,label:"REAR 3/4",flip:1},
         {src:rear,label:"REAR 3/4",flip:-1},{src:side,label:"SIDE",flip:-1},
         {src:hero,label:"⭐ HERO · MERCH ANGLE",flip:-1},{src:front,label:"FRONT 3/4",flip:-1}];
}
var FR=[],cache={};
function preload(){ [0,1,3].forEach(function(k){var f=FR[k]; if(f&&!cache[f.src]){var i=new Image();i.decoding="async";i.src=f.src;cache[f.src]=i;}}); } /* v224 preload adjacent only */
function setCar(i){
 idx=(i+ALL.length)%ALL.length; sel.value=String(idx);
 var c=ALL[idx],lock=c.secret&&!owned(c.id);
 FR=frames(c); preload();
 document.getElementById("sr-name").textContent=lock?"🔒 Secret machine":c.name+(owned(c.id)?"  ✓ IN YOUR GARAGE":"");
 document.getElementById("sr-spec").textContent=lock?"Earn it in the Orbital Catch — then spin it here.":(c.hp+" hp · 0–60 "+c.zero+"s · top "+c.top+" mph · "+(c.years||""));
 stage.style.boxShadow=c.id==="roadster2"?"inset 0 0 0 3px rgba(255,210,63,.85),inset 0 0 64px rgba(255,170,40,.45)":""; /* v5973 Orbital gold-ring showroom, pilot visible */ imA.style.filter=imB.style.filter=lock?"blur(14px) brightness(.55) drop-shadow(0 14px 18px rgba(0,0,0,.65))":"drop-shadow(0 14px 18px rgba(0,0,0,.65))"; imA.alt=imB.alt=lock?"Secret machine":c.name; /* v224 blur art only, badge readable */
 draw();
}
function draw(){
 if(!FR.length)return;
 var a=((ang%360)+360)%360, pos=a/45, i=Math.floor(pos)%8, j=(i+1)%8, t=pos-Math.floor(pos);
 var squash=1-0.16*Math.sin(t*Math.PI);
 function put(im,f,op){ if(im.getAttribute("src")!==f.src)im.setAttribute("src",f.src);
   im.style.opacity=op; im.style.transform="scaleX("+(f.flip*squash)+")"; }
 put(imA,FR[i],t<0.5?1:0); put(imB,FR[j],t<0.5?0:1); /* v3493 no crossfade ghost wheels: one frame at a time */
 badge.textContent=(ALL[idx]&&ALL[idx].id==="roadster2"?"⚪ WHITE ROADSTER · DRIVABLE · WINNABLE · ":"")+(t<0.5?FR[i]:FR[j]).label;
 deg.textContent=Math.round(a)+"° / 360°";
 stage.setAttribute("aria-valuenow",Math.round(a)); stage.setAttribute("aria-valuetext",Math.round(a)+" degrees, "+badge.textContent);
}
function tick(ts){
 if(auto&&!drag&&visible&&!document.hidden){ if(last)ang+=Math.min(50,ts-last)*0.022; draw(); }
 last=ts; raf=requestAnimationFrame(tick);
}
raf=requestAnimationFrame(tick);
if(window.IntersectionObserver){ new IntersectionObserver(function(es){visible=!!(es[0]&&es[0].isIntersecting);last=0;},{rootMargin:"120px"}).observe(host); }
sel.addEventListener("change",function(){setCar(+sel.value);});
document.getElementById("sr-prev").addEventListener("click",function(){setCar(idx-1);});
document.getElementById("sr-next").addEventListener("click",function(){setCar(idx+1);});
var spin=document.getElementById("sr-spin");
spin.textContent=auto?"⏸ PAUSE SPIN":"▶ AUTO-SPIN"; spin.setAttribute("aria-pressed",auto?"true":"false");
spin.addEventListener("click",function(){auto=!auto;spin.textContent=auto?"⏸ PAUSE SPIN":"▶ AUTO-SPIN";spin.setAttribute("aria-pressed",auto?"true":"false");});
stage.addEventListener("pointerdown",function(e){drag={x:e.clientX,ang:ang};stage.setPointerCapture(e.pointerId);stage.style.cursor="grabbing";});
stage.addEventListener("pointermove",function(e){if(drag){ang=drag.ang+(e.clientX-drag.x)*0.55;draw();}});
function endDrag(){drag=null;stage.style.cursor="grab";}
stage.addEventListener("pointerup",endDrag); stage.addEventListener("pointercancel",endDrag);
stage.addEventListener("keydown",function(e){
 if(e.key==="ArrowLeft"){ang-=15;draw();e.preventDefault();}
 if(e.key==="ArrowRight"){ang+=15;draw();e.preventDefault();}
 if(e.key==="ArrowUp"){setCar(idx-1);e.preventDefault();}
 if(e.key==="ArrowDown"){setCar(idx+1);e.preventDefault();}
});
window.__spool360={count:ALL.length,frames:function(){return FR.map(function(f){return f.label;});},setCar:setCar,angle:function(){return ((ang%360)+360)%360;}};
setCar(idx);
})();
