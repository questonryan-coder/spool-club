/* v8997 ARCADE JUICE — owner exact spec Dec17 08:28:
   launch camera kick 6-10px X, spring damping .82;
   >100MPH/N2O vertical micro-shake +-1-1.5px, track/car canvas only,
   never HUD/buttons (DOM untouched);
   green shift 35-50ms hit-stop (physics/X freeze, particles+tach live),
   white-cyan shockwave ring 120ms at rear axle (both axles AWD),
   1-frame rgba(255,255,255,.14) flash, 1.5deg pitch;
   N2O 12-18 tapered speed lines top/bottom edges, center clear,
   1.02-1.03 zoom, blue vignette 'lighter', elongated plasma exhaust.
   Reduced-motion: no shake/freeze/lines/zoom. */
(function(){
"use strict";
var S={kx:0,kv:0,lastT:0,shakeKind:"",hitUntil:0,hitMs:0,ringT:-9,
       flashFrames:0,pitchT:-9,nitroOn:false,zoom:1,lastKind:"",
       counts:{launch:0,shift:0,nitro:0,hit:0}};
function reduced(){try{return document.body.classList.contains("reduced-motion")||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){return false;}}
function now(){return performance.now();}
var Juice={
 shake:function(kind){
   S.lastKind=kind; if(S.counts[kind]!==undefined)S.counts[kind]++;
   if(reduced())return;
   S.shakeKind=kind;
   if(kind==="launch")S.kv-=520;        /* spring kick: peaks ~8px X */
   else if(kind==="nitro")S.kv-=300;
   else if(kind==="perfect")S.kv-=210;
   else S.kv-=130;
 },
 /* spring-integrated camera offset; damping ratio .82 */
 offset:function(tsec,nitro,mph){
   if(reduced())return{x:0,y:0};
   var dt=Math.min(0.05,Math.max(0.001,tsec-(S.lastT||tsec))); S.lastT=tsec;
   var k=260, c=2*0.82*Math.sqrt(k);    /* zeta=.82 */
   S.kv+=(-k*S.kx-c*S.kv)*dt; S.kx+=S.kv*dt;
   S.kx=Math.max(-10,Math.min(10,S.kx));
   var y=0;
   if(mph>100||nitro)y=Math.sin(tsec*97)*1.25;   /* +-1.25px micro-shake */
   S._kx=S.kx; S._ky=y;
   return{x:S.kx,y:y};
 },
 hitStop:function(perfect){
   S.counts.hit++; S.lastKind=perfect?"hit-perfect":"hit-good";
   S.ringT=now()/1000; S.pitchT=S.ringT;
   if(reduced())return 0;
   S.hitMs=perfect?46:36;               /* inside 35-50ms */
   S.hitUntil=now()+S.hitMs; S.flashFrames=1;
   return S.hitMs;
 },
 timeScale:function(){ return (!reduced()&&now()<S.hitUntil)?0.05:1; },
 pitchDeg:function(tsec){               /* 1.5deg shift pitch, 160ms */
   if(reduced())return 0;
   var a=tsec-S.pitchT; if(a<0||a>0.16)return 0;
   return 1.5*Math.sin(a/0.16*Math.PI);
 },
 nitro:function(on){S.nitroOn=!!on;},
 zoom:function(){                       /* 1.025 while spraying */
   var target=(S.nitroOn&&!reduced())?1.025:1;
   S.zoom+=(target-S.zoom)*0.18; return S.zoom;
 },
 fovBoost:function(){return 0;},         /* zoom handles FOV-feel now */
 draw:function(g,W,H,tsec,nitro,lowFx,axles){
   Juice.nitro(nitro);
   /* 1-frame white flash */
   if(S.flashFrames>0){g.fillStyle="rgba(255,255,255,.14)";
     g.fillRect(0,0,W,H); S.flashFrames--;}
   /* shockwave ring(s) 120ms, white-cyan, rear axle (+front AWD) */
   var ra=tsec-S.ringT;
   if(!reduced()&&ra>=0&&ra<0.12&&axles&&axles.length){
     var p=ra/0.12;
     for(var i=0;i<axles.length;i++){
       g.save(); g.globalCompositeOperation="lighter";
       g.strokeStyle="rgba(190,245,255,"+(0.95*(1-p)).toFixed(3)+")";
       g.lineWidth=6*(1-p)+1.6;
       g.beginPath();g.ellipse(axles[i].x,axles[i].y,16+p*72,(16+p*72)*0.38,0,0,7);g.stroke();
       g.strokeStyle="rgba(255,255,255,"+(0.6*(1-p)).toFixed(3)+")";
       g.lineWidth=1.4; g.beginPath();
       g.ellipse(axles[i].x,axles[i].y,6+p*30,(6+p*30)*0.34,0,0,7);g.stroke();
       g.restore();}
   }
   if(!nitro||reduced())return;
   /* blue vignette, additive */
   g.save(); g.globalCompositeOperation="lighter";
   var pulse=0.5+0.5*Math.sin(tsec*11);
   var vg=g.createRadialGradient(W/2,H/2,H*0.30,W/2,H/2,W*0.72);
   vg.addColorStop(0,"rgba(50,130,255,0)");
   vg.addColorStop(0.75,"rgba(50,130,255,"+(0.05+0.04*pulse).toFixed(3)+")");
   vg.addColorStop(1,"rgba(40,110,255,"+(0.16+0.10*pulse).toFixed(3)+")");
   g.fillStyle=vg; g.fillRect(0,0,W,H); g.restore();
   /* 12-18 tapered speed lines, top/bottom edges only, center clear */
   var n=lowFx?12:16; g.save(); g.globalCompositeOperation="lighter";
   for(var j=0;j<n;j++){
     var top=j%2===0, seed=j*173.3;
     var speed=760+((j*61)%420), len=52+((j*83)%110);
     var x=W-(((seed+tsec*speed)%(W+len*2))-len);
     var y=top?5+((j*23)%Math.max(8,H*0.07)):H-5-((j*19)%Math.max(8,H*0.07));
     var a=0.22+0.34*Math.abs(Math.sin(j*2.1+tsec*8));
     var grad=g.createLinearGradient(x-len,y,x,y);
     grad.addColorStop(0,"rgba(150,220,255,0)");
     grad.addColorStop(0.75,"rgba(170,230,255,"+a.toFixed(3)+")");
     grad.addColorStop(1,"rgba(255,255,255,"+(a+0.15).toFixed(3)+")");
     g.fillStyle=grad; g.beginPath();   /* tapered wedge */
     g.moveTo(x-len,y); g.lineTo(x,y-1.7); g.lineTo(x,y+1.7);
     g.closePath(); g.fill();
   }
   g.restore();
 },
 state:function(){return{kind:S.lastKind,counts:S.counts,hitMs:S.hitMs,
   kx:S._kx||0,ky:S._ky||0,zoom:S.zoom,nitro:S.nitroOn,
   scale:Juice.timeScale(),reduced:reduced()};}
};
window.SpoolJuice=Juice; window.__spoolJuice=S;
})();
