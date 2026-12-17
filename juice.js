/* v9021 STAGE 2 parallax/beats/cut-ins + v8997 ARCADE JUICE — owner exact spec Dec17 08:28:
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
       counts:{launch:0,shift:0,nitro:0,hit:0},cutT:-9,cutWho:0,cutLine:"",cutKind:"",lead:0,lastCut:-9,strobeDone:false,fgOff:0};
var CREW=[{n:"MIA \u201cBOOST\u201d REYES",img:"art/crew/mia.webp",c:"#ff2ea6"},{n:"DEX \u201cDIAL-IN\u201d PARK",img:"art/crew/dex.webp",c:"#37c8ff"},{n:"RICKY \u201cKING\u201d VALDEZ",img:"art/crew/ricky.webp",c:"#ffd23f"}];
CREW.forEach(function(c){try{c.el=new Image();c.el.src=c.img;}catch(e){}});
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
 draw:function(g,W,H,tsec,nitro,lowFx,axles,env){
   Juice.nitro(nitro);
   if(env){ /* v9021 lead-change cut-in, hysteresis + cooldown */
     if(env.racing&&Math.abs(env.px-env.rx)>2.3){
       var ld=env.px>env.rx?1:-1;
       if(S.lead&&ld!==S.lead)Juice.cutin(ld>0?"lead-you":"lead-riv",env.rival);
       S.lead=ld;
     }
     if(!env.racing&&env.px<2)S.lead=0;
     Juice.beats(g,W,H,tsec,env.phase||"",env.mph||0,env.px||0,env.dist||0,lowFx);
     Juice.foreground(g,W,H,env.px||0,env.youBase||H,lowFx);
     Juice.drawCutin(g,W,H,tsec);
   }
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

 cutin:function(kind,rivalName){
   var t=now()/1000; if(t-S.lastCut<3.2)return; S.lastCut=t; S.cutT=t; S.cutKind=kind;
   var h=0,s=String(rivalName||""); for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%3;
   S.cutWho=h;
   S.cutLine=kind==="perfect"?"PERFECT SHIFT!":kind==="lead-you"?"YOU TAKE THE LEAD!":
             kind==="lead-riv"?"RIVAL PULLS AHEAD!":"EAT MY BOOST!";
 },
 /* v9021 foreground plane 1.4x track speed (track=13, fg=18.2):
    guardrail posts + cones in the bottom strip only, below near lane,
    never over cars/HUD. */
 foreground:function(g,W,H,px,youBase,lowFx){
   var off=-((px*18.2)%240); S.fgOff=off;
   g.save();
   g.fillStyle="rgba(10,14,24,.85)"; g.fillRect(0,H-16,W,16);
   g.fillStyle="rgba(255,46,166,.5)"; g.fillRect(0,H-16,W,2);
   for(var x=off-240;x<W+240;x+=240){
     /* post */
     var pg=g.createLinearGradient(x,0,x+12,0);
     pg.addColorStop(0,"rgba(6,8,14,.95)");pg.addColorStop(.5,"rgba(70,84,110,.9)");pg.addColorStop(1,"rgba(6,8,14,.95)");
     g.fillStyle=pg; g.fillRect(x,H-64,11,64);
     g.fillStyle="rgba(55,200,255,.75)"; g.fillRect(x+4,H-64,2.5,64);
     g.fillStyle="rgba(255,248,226,.9)"; g.beginPath();g.arc(x+5.5,H-68,4,0,7);g.fill();
     /* cone */
     var cx2=x+120; g.fillStyle="rgba(0,0,0,.5)";
     g.beginPath();g.ellipse(cx2+7,H-4,13,3,0,0,7);g.fill();
     var cg=g.createLinearGradient(cx2,0,cx2+14,0);
     cg.addColorStop(0,"#a63e06");cg.addColorStop(.5,"#ff7a1a");cg.addColorStop(1,"#8a3405");
     g.fillStyle=cg; g.beginPath();g.moveTo(cx2+7,H-34);g.lineTo(cx2+14,H-5);g.lineTo(cx2,H-5);g.closePath();g.fill();
     g.fillStyle="rgba(245,248,255,.9)"; g.fillRect(cx2+3.4,H-20,7.2,4.5);
   }
   g.restore();
 },
 /* v9021 stage beats: staging heat haze + rubber smoke thickening,
    floodlight strobe at 1/8 mile, 150+ peripheral streaks. */
 beats:function(g,W,H,tsec,phase,mph,px,dist,lowFx){
   if(reduced())return;
   var staging=(phase==="burnout"||phase.indexOf("tree")===0||phase==="greenwait"||phase==="idle");
   if(staging&&!lowFx){
     g.save(); g.globalCompositeOperation="lighter";
     for(var i=0;i<7;i++){ /* heat haze ribbons above track */
       var y=H*0.40+i*H*0.055, ph=tsec*2.2+i*1.7;
       g.strokeStyle="rgba(180,220,255,"+(0.05+0.03*Math.sin(ph)).toFixed(3)+")";
       g.lineWidth=5; g.beginPath();
       for(var x=0;x<=W;x+=28){var yy=y+Math.sin(x*0.02+ph)*4; x?g.lineTo(x,yy):g.moveTo(x,yy);}
       g.stroke();
     }
     for(var s2=0;s2<10;s2++){ /* rubber smoke wisps low */
       var sx=((s2*173.3+tsec*26)%(W+120))-60, sy=H*0.80+((s2*37)%Math.max(10,H*0.12));
       var rg=g.createRadialGradient(sx,sy,2,sx,sy,44);
       rg.addColorStop(0,"rgba(200,208,220,.10)");rg.addColorStop(1,"rgba(200,208,220,0)");
       g.fillStyle=rg; g.beginPath();g.arc(sx,sy,44,0,7);g.fill();
     }
     g.restore();
   }
   if(px<8)S.strobeDone=false;
   if(dist&&px>dist*0.5&&!S.strobeDone){S.strobeDone=true;S.strobeT=tsec;}
   var sa=tsec-(S.strobeT||-9);
   if(sa>=0&&sa<0.55){ /* 1/8-mile floodlight strobe, top area only */
     var fl=Math.abs(Math.sin(sa*38))*(1-sa/0.55);
     g.save(); g.globalCompositeOperation="lighter";
     var fg=g.createLinearGradient(0,0,0,H*0.45);
     fg.addColorStop(0,"rgba(255,248,226,"+(0.34*fl).toFixed(3)+")");
     fg.addColorStop(1,"rgba(255,248,226,0)");
     g.fillStyle=fg; g.fillRect(0,0,W,H*0.45); g.restore();
   }
   if(mph>=150){ /* peripheral streaks, edges only, center clear */
     g.save(); g.globalCompositeOperation="lighter";
     var n=lowFx?8:14;
     for(var j=0;j<n;j++){
       var top=j%2===0, len=70+((j*67)%130), sp=1050+((j*53)%500);
       var x2=W-(((j*211.7+tsec*sp)%(W+len*2))-len);
       var y2=top?H*0.13+((j*17)%Math.max(8,H*0.05)):H-22-((j*13)%Math.max(8,H*0.06));
       var gr=g.createLinearGradient(x2-len,y2,x2,y2);
       gr.addColorStop(0,"rgba(160,225,255,0)");gr.addColorStop(1,"rgba(255,255,255,.85)");
       g.fillStyle=gr; g.beginPath();g.moveTo(x2-len,y2);g.lineTo(x2,y2-1.6);g.lineTo(x2,y2+1.6);g.closePath();g.fill();
     }
     g.restore();
   }
 },
 /* v9021 reactive rival cut-in: small top-center card below plates,
    crowd/barrier band only, slides in/out, gone in 1.5s. */
 drawCutin:function(g,W,H,tsec){
   var a=tsec-S.cutT; if(a<0||a>1.5)return;
   var p=a<0.18?a/0.18:a>1.25?Math.max(0,(1.5-a)/0.25):1;
   var cw=Math.min(212,W*0.56), ch=52, x=(W-cw)/2, y=86-(1-p)*16;
   var c=CREW[S.cutWho];
   g.save(); g.globalAlpha=p;
   g.fillStyle="rgba(6,9,17,.88)";
   g.strokeStyle=c.c; g.lineWidth=2.4;
   g.beginPath();
   g.moveTo(x+12,y);g.lineTo(x+cw,y);g.lineTo(x+cw-12,y+ch);g.lineTo(x,y+ch);g.closePath();
   g.fill(); g.stroke(); g.clip();
   if(c.el&&c.el.complete&&c.el.naturalWidth)
     g.drawImage(c.el,x+4,y-6,46,ch+12);
   g.fillStyle=c.c; g.font="900 10px system-ui,sans-serif"; g.textAlign="left";
   g.fillText(c.n,x+56,y+19);
   g.fillStyle="#fff"; g.font="900 15px system-ui,sans-serif";
   g.fillText(S.cutLine,x+56,y+40);
   g.restore(); g.textAlign="left";
 },
 state:function(){return{kind:S.lastKind,counts:S.counts,hitMs:S.hitMs,
   kx:S._kx||0,ky:S._ky||0,zoom:S.zoom,nitro:S.nitroOn,
   scale:Juice.timeScale(),reduced:reduced(),cutKind:S.cutKind,cutLine:S.cutLine,fgOff:S.fgOff,strobe:!!S.strobeDone};}
};
window.SpoolJuice=Juice; window.__spoolJuice=S;
})();
