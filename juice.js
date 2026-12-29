/* v9141 torque-ring flash hook + v9117 COMIC-NEON LOUD + v9021 STAGE 2 parallax/beats/cut-ins + v8997 ARCADE JUICE — owner exact spec Dec17 08:28:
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
       counts:{launch:0,shift:0,nitro:0,hit:0},callT:-9,callTxt:'',callKind:'',callN:0,surgeT:-9,finDone:false,burstT:-9,cutT:-9,cutWho:0,cutLine:"",cutKind:"",lead:0,lastCut:-9,strobeDone:false,fgOff:0,boardsBottom:0,cutPend:null,cutFin:false,_lastH:0};
var CREW=[{n:"MIA \u201cBOOST\u201d REYES",img:"art/crew/mia.webp",c:"#ff2ea6"},{n:"DEX \u201cDIAL-IN\u201d PARK",img:"art/crew/dex.webp",c:"#37c8ff"},{n:"RICKY \u201cKING\u201d VALDEZ",img:"art/crew/ricky.webp",c:"#ffd23f"}];
CREW.forEach(function(c){try{c.el=new Image();}catch(e){}});
/* LOAD TRIM: cutscene portraits warm in after entry, not at boot. */
if(window.__lt&&window.__lt.onWarm2) window.__lt.onWarm2(function(){ CREW.forEach(function(c){ try{ if(c.el&&!c.el.src) c.el.src=c.img; }catch(e){} }); });
else CREW.forEach(function(c){ try{ c.el.src=c.img; }catch(e){} });
function reduced(){try{return document.body.classList.contains("reduced-motion")||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){return false;}}
function now(){return performance.now();}
var Juice={
 callout:function(kind){
   var map={launch:'VROOOOM!',perfect:'SHIFT SNAP!',shift:'KRA-KOOM!',nitro:'BOOST!!',finish:'KRA-KOOM!'};
   if(!map[kind])return;
   S.callTxt=map[kind]; S.callKind=kind; S.callT=now()/1000; S.surgeT=S.callT; S.burstT=S.callT; S.callN++;
 },
 shake:function(kind){
   S.lastKind=kind; if(S.counts[kind]!==undefined)S.counts[kind]++; Juice.callout(kind);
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
   return 2.6*Math.sin(a/0.16*Math.PI); /* v9117 exaggerated comic squash pitch */
 },
 nitro:function(on){S.nitroOn=!!on;},
 zoom:function(){                       /* 1.025 while spraying */
   var target=(S.nitroOn&&!reduced())?1.025:1;
   S.zoom+=(target-S.zoom)*0.18; return S.zoom;
 },
 fovBoost:function(){return 0;},         /* zoom handles FOV-feel now */
 draw:function(g,W,H,tsec,nitro,lowFx,axles,env){
   Juice.nitro(nitro); S._lastH=H; /* v9944: stage height for the cutin short-stage gate */
   if(env&&typeof env.boardsBottom==="number")S.boardsBottom=env.boardsBottom; /* v9892 scoreboard lower edge, for the burst keep-clear; v9995: 0 is a real value (boards off-frame) and clears the floor — it no longer sticks from a previous race */
   if(env){ /* v9021 lead-change cut-in, hysteresis + cooldown */
     if(env.racing&&Math.abs(env.px-env.rx)>2.3){
       var ld=env.px>env.rx?1:-1;
       if(S.lead&&ld!==S.lead)Juice.cutin(ld>0?"lead-you":"lead-riv",env.rival);
       S.lead=ld;
     }
     if(!env.racing&&env.px<2){S.lead=0;S.finDone=false;S.cutPend=null;S.cutFin=false;} if(env.dist&&env.px>=env.dist&&!S.finDone){S.finDone=true;Juice.callout("finish"); if(S.cutPend){ S.cutT=tsec; S.cutKind=S.cutPend.kind; S.cutWho=S.cutPend.who; S.cutLine=S.cutPend.line; S.cutFin=true; S.cutPend=null; } /* v9944: a held short-stage cut-in fires once, here in the finish window */ }
     Juice.beats(g,W,H,tsec,env.phase||"",env.mph||0,env.px||0,env.dist||0,lowFx,env);
     if(S._fgT!==tsec){S._fgT=tsec;Juice.foreground(g,W,H,env.px||0,env.youBase||H,lowFx);} /* v9895: the scene's plane() call normally beats this to the frame token (posts behind the cars); this fallback keeps the plane alive on any surface that never calls plane() */
     Juice.drawCutin(g,W,H,tsec); Juice.drawComic(g,W,H,tsec,axles,lowFx);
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
   /* v9857: nitrous visuals follow FLOW (boost ramp x bottle remaining,
      passed in env) and road speed — the vignette pulse, line count,
      line speed and line alpha all taper as the bottle empties instead
      of holding a fixed spray look for the whole burn. */
   var _nf=(env&&typeof env.nosFlow==="number")?env.nosFlow:0.8, _nmph=(env&&env.mph)||120;
   /* blue vignette, additive */
   g.save(); g.globalCompositeOperation="lighter";
   var pulse=0.5+0.5*Math.sin(tsec*11);
   var vg=g.createRadialGradient(W/2,H/2,H*0.30,W/2,H/2,W*0.72);
   vg.addColorStop(0,"rgba(50,130,255,0)");
   vg.addColorStop(0.75,"rgba(50,130,255,"+((0.05+0.04*pulse)*(0.5+0.6*_nf)).toFixed(3)+")");
   vg.addColorStop(1,"rgba(40,110,255,"+((0.16+0.10*pulse)*(0.5+0.6*_nf)).toFixed(3)+")");
   g.fillStyle=vg; g.fillRect(0,0,W,H); g.restore();
   /* 12-18 tapered speed lines, top/bottom edges only, center clear */
   var n=lowFx?Math.round(8+6*_nf):Math.round(10+8*_nf); g.save(); g.globalCompositeOperation="lighter";
   for(var j=0;j<n;j++){
     var top=j%2===0, seed=j*173.3;
     var speed=(560+_nmph*2.0+((j*61)%420))*(0.7+0.5*_nf), len=52+((j*83)%110);
     var x=W-(((seed+tsec*speed)%(W+len*2))-len);
     var y=top?5+((j*23)%Math.max(8,H*0.07)):H-5-((j*19)%Math.max(8,H*0.07));
     var a=(0.22+0.34*Math.abs(Math.sin(j*2.1+tsec*8)))*(0.5+0.6*_nf);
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

 /* v9840 comic bubble system (was v9117 halftone/chromatic — retired by
    the clean-lettering rule): skewed wide-burst onomatopoeia via
    drawBurstText. Upper band only — never over cars (lower lanes),
    HUD plates (top), or deck (DOM below canvas). */
 drawComic:function(g,W,H,tsec,axles,lowFx){
   var a=tsec-S.callT; if(a<0||a>0.85)return;
   var red=reduced(), p=a/0.85;
   var pop=red?1:(a<0.14?0.6+2.9*a:1.06-0.06*Math.min(1,(a-0.14)/0.2));
   var alpha=a>0.6?Math.max(0,(0.85-a)/0.25):1;
   /* chromatic surge edges */
   if(!red){g.save();g.globalCompositeOperation="lighter";g.globalAlpha=alpha*0.5;
     var sg=g.createLinearGradient(0,0,W,0);
     sg.addColorStop(0,"rgba(0,229,255,.35)");sg.addColorStop(.18,"rgba(0,229,255,0)");
     sg.addColorStop(.82,"rgba(255,46,166,0)");sg.addColorStop(1,"rgba(255,46,166,.35)");
     /* v9995 (refining Round 1): the finish surge band starts BELOW the
        top-end scoreboards — the additive wash no longer runs over the
        ET digits in the finish window. Other callouts keep the v9840 band. */
     var _sgY=S.boardsBottom?Math.max(H*0.10,S.boardsBottom):H*0.10;
     g.fillStyle=sg;g.fillRect(0,_sgY,W,Math.max(0,H*0.44-_sgY));g.restore();}
   /* comic smoke/plasma burst at rear axle on launch/nitro */
   if(!red&&axles&&axles.length&&(S.callKind==="launch"||S.callKind==="nitro")&&a<0.6){
     g.save();g.globalCompositeOperation="lighter";
     for(var i=0;i<(lowFx?7:13);i++){
       var bx=axles[0].x-10-i*13-a*120, by=axles[0].y-4-((i*29)%26)-a*22;
       var r=9+i*2.4+a*26;
       var rg=g.createRadialGradient(bx,by,1,bx,by,r);
       var col=i%3===0?"120,200,255":i%3===1?"255,150,60":"225,232,242";
       rg.addColorStop(0,"rgba("+col+","+(0.34*(1-a/0.6)).toFixed(3)+")");
       rg.addColorStop(1,"rgba("+col+",0)");
       g.fillStyle=rg;g.beginPath();g.arc(bx,by,r,0,7);g.fill();}
     g.restore();}
   var cx=W*(S.callKind==="nitro"?0.68:S.callKind==="launch"?0.34:0.5);
   var cy=Math.max(150,H*0.38);
   /* v9892 finish keep-clear (owner phone audit Dec 21): the finish
      KRA-KOOM used to land on the top-end scoreboards and bury the
      ET digits at the exact moment they matter. When the boards'
      lower edge is known, the finish burst centers below it. */
   /* v9995 (refining Round 1): the keep-clear now OUTRANKS the old
      H*0.55 cap — in short scenes the cap was the defect: at H=300 it
      pinned cy to 165 while the boards' lower edge sat ~200, so
      KRA-KOOM landed back ON the ET digits it was moved off in v9892.
      Clearance is boardsBottom + 66 (burst half-height ~47 incl. the
      pop overshoot, + ~19px of air) with no cap above it; if a scene
      is too short for both, the burst — an effect — yields toward the
      frame bottom, never the numbers. */
   /* v9995 (refining Round 1, second catch): the floor binds EVERY
      callout kind, not just 'finish' — a last-gear SHIFT KRA-KOOM
      fired a second before the stripe was still fading when the
      boards arrived and grazed the LANE 2 digit row (after-capture
      P, Dec 27). boardsBottom is only non-zero while the boards are
      on-frame, so early-race callouts are untouched. */
   if(S.boardsBottom){ var _bcb=S.boardsBottom+66; if(_bcb>cy)cy=_bcb; }
   g.save();g.globalAlpha=alpha;g.translate(cx,cy);
   g.rotate(red?0:-0.09);g.transform(1,0,-0.22,1,0,0);g.scale(pop,pop);
   Juice.drawBurstText(g,S.callTxt,S.callKind);
   g.restore();g.textAlign="left";g.textBaseline="alphabetic";
 },
 /* v9840 comic bubble system: wide flat burst — fat middle, spikes stay
    OUTSIDE the text zone; gold burst gets the magenta echo + cream core,
    nitro gets the magenta burst. Hype lettering: money word huge, setup
    words small. CLEAN LETTERING: one tight shadow per word; text steps
    down / wraps until it fits. No halftone, no chromatic split. */
 burstPath:function(g,rx,ry){
   g.beginPath();
   for(var k=0;k<28;k++){var ang=k/28*Math.PI*2, rr=(k%2?0.88:1);
     var px=Math.cos(ang)*rx*rr, py=Math.sin(ang)*ry*rr;
     k?g.lineTo(px,py):g.moveTo(px,py);}
   g.closePath();
 },
 drawBurstText:function(g,txt,kind){
   var magenta=(kind==="nitro"), fill=magenta?"#ff1e8a":"#f5b841",
       tc=magenta?"#ffffff":"#0b0e17", sh=magenta?"rgba(11,14,23,.45)":"rgba(255,255,255,.5)",
       shx=magenta?2.5:-1.5, shy=magenta?2.5:-1.5;
   var words=String(txt).split(/\s+/), mi=0;
   words.forEach(function(w2,i){ if(w2.replace(/[^A-Za-z0-9!]/g,"").length>=words[mi].replace(/[^A-Za-z0-9!]/g,"").length) mi=i; });
   var lines=[];
   var top=words.slice(0,mi).join(" "), bot=words.slice(mi+1).join(" ");
   if(top)lines.push({t:top,fs:16,money:false});
   lines.push({t:words[mi]||txt,fs:38,money:true});
   if(bot)lines.push({t:bot,fs:16,money:false});
   function setF(fs){ g.font="italic 900 "+fs+"px 'Arial Black',system-ui,sans-serif"; }
   var maxW=0, totalH=0;
   lines.forEach(function(L){ setF(L.fs);
     while(L.fs>11&&g.measureText(L.t).width>(L.money?300:272)){ L.fs-=2; setF(L.fs); }
     L.w=g.measureText(L.t).width; if(L.w>maxW)maxW=L.w; totalH+=L.fs*1.12; });
   var rx=Math.max(76,maxW/2+36), ry=Math.max(44,totalH/2+20);
   if(!magenta){ g.save(); g.translate(6,6); Juice.burstPath(g,rx,ry); g.fillStyle="#ff1e8a"; g.fill(); g.restore(); }
   Juice.burstPath(g,rx,ry); g.fillStyle=fill; g.fill();
   g.lineWidth=5; g.strokeStyle="#0b0e17"; g.lineJoin="round"; g.stroke();
   if(!magenta){ g.save(); g.scale(0.84,0.8); Juice.burstPath(g,rx,ry); g.globalAlpha*=0.8; g.fillStyle="#ffe9a8"; g.fill(); g.restore(); }
   g.textAlign="center"; g.textBaseline="middle";
   var y=-totalH/2;
   lines.forEach(function(L){ var cy2=y+L.fs*0.56; setF(L.fs);
     g.fillStyle=sh; g.fillText(L.t,shx,cy2+shy);
     g.fillStyle=tc; g.fillText(L.t,0,cy2);
     y+=L.fs*1.12; });
 },

 cutin:function(kind,rivalName){
   var t=now()/1000; if(t-S.lastCut<3.2)return; S.lastCut=t;
   var h=0,s=String(rivalName||""); for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%3;
   var line=kind==="perfect"?"PERFECT SHIFT!":kind==="lead-you"?"YOU TAKE THE LEAD!":
             kind==="lead-riv"?"RIVAL PULLS AHEAD!":"EAT MY BOOST!";
   /* v9944 SHORT-STAGE DEFERRAL (z-order campaign Round 6 — owner: the
      rivalry banner covered the dark car's cockpit mid-race). The card
      is fixed at y=86 logical: fine in a tall stage (crowd band), but a
      short stage (landscape, H<300) has NO car-free band at that depth —
      the card lands on the near car's cockpit. In a short stage the
      cut-in is held and fired once in the finish window (drawCutin's
      cutFin placement, the finish burst's own keep-clear rule), never
      over a cockpit mid-race. Tall stages keep the live card. */
   if(S._lastH&&S._lastH<300){ S.cutPend={kind:kind,who:h,line:line}; return; }
   S.cutT=t; S.cutKind=kind; S.cutWho=h; S.cutLine=line; S.cutFin=false;
 },
 /* v9895 (owner phone audit Dec 21): the guardrail posts used to paint
    inside Juice.draw — which the scene calls AFTER both cars — so a
    post crossed the silver car's cabin mid-race. The scene now calls
    plane() BEFORE the cars; a per-frame token (the frame's tsec) makes
    the two call sites exclusive: whichever runs first in a frame draws
    the plane, the other stands down. One plane per frame, unchanged
    art, correct depth. */
 plane:function(g,W,H,tsec,px,youBase,lowFx){
   if(S._fgT===tsec)return; S._fgT=tsec;
   Juice.foreground(g,W,H,px,youBase,lowFx);
 },
 /* v9021 foreground plane 1.4x track speed (track=13, fg=18.2):
    guardrail posts in the bottom strip only, below near lane,
    never over cars/HUD. (v9892: cones removed from this plane —
    owner ruling, cones at track edges/shutdown only.) */
 foreground:function(g,W,H,px,youBase,lowFx){
   var off=-((px*18.2)%240); S.fgOff=off;
   g.save();
   g.fillStyle="rgba(10,14,24,.85)"; g.fillRect(0,H-16,W,16);
   g.fillStyle="rgba(255,46,166,.5)"; g.fillRect(0,H-16,W,2);
   /* v9992 (owner Dec 27: blue timing poles standing ON the track between the lanes): the posts were anchored to H-64 whatever the lane geometry — on short landscape stages that plants the post body and its ball in the near lane's groove band. A post now hangs from the near lane's own base line: top = max(H-64, youBase+10), so it can never rise into the racing surface; portrait geometry is unchanged (there H-64 already sits below youBase+10). */
   var _pTop=Math.max(H-64,(youBase||H)+10), _pH=H-_pTop;
   for(var x=off-240;x<W+240;x+=240){
     /* post */
     if(_pH>=18){ var pg=g.createLinearGradient(x,0,x+12,0);
     pg.addColorStop(0,"rgba(6,8,14,.95)");pg.addColorStop(.5,"rgba(70,84,110,.9)");pg.addColorStop(1,"rgba(6,8,14,.95)");
     g.fillStyle=pg; g.fillRect(x,_pTop,11,_pH);
     g.fillStyle="rgba(55,200,255,.75)"; g.fillRect(x+4,_pTop,2.5,_pH); }
     g.fillStyle="rgba(255,248,226,.9)"; g.beginPath();g.arc(x+5.5,_pTop-4,4,0,7);g.fill();
     /* v9892 OWNER RULING (Dec 21): foreground cones REMOVED — they stood in front of the near lane in the finish/results state. Cones live at the track edges/shutdown only, never on the racing surface in front of or behind the cars. The guardrail posts + bottom band stay. */
   }
   g.restore();
 },
 /* v9021 stage beats: staging heat haze + rubber smoke thickening,
    floodlight strobe at 1/8 mile, 150+ peripheral streaks. */
 beats:function(g,W,H,tsec,phase,mph,px,dist,lowFx,env){
   if(reduced())return;
   var staging=(phase==="burnout"||phase.indexOf("tree")===0||phase==="greenwait"||phase==="idle");
   if(staging&&!lowFx){
     /* v9857: the staging haze + rubber smoke read the BURNOUT itself —
        env.burnHeat is the accumulated burnout work (taps x time x
        machine), so a fresh cold staging barely breathes and a cooked
        set of tires fills the air; both were fixed alphas/counts. */
     var _heatF=Math.max(0,Math.min(1.1,((env&&env.burnHeat)||0)/100));
     g.save(); g.globalCompositeOperation="lighter";
     for(var i=0;i<7;i++){ /* heat haze ribbons above track */
       var y=H*0.40+i*H*0.055, ph=tsec*2.2+i*1.7;
       g.strokeStyle="rgba(180,220,255,"+Math.max(0.008,(0.018+0.055*_heatF+0.02*Math.sin(ph))).toFixed(3)+")";
       g.lineWidth=5; g.beginPath();
       for(var x=0;x<=W;x+=28){var yy=y+Math.sin(x*0.02+ph)*(2.5+3*_heatF); x?g.lineTo(x,yy):g.moveTo(x,yy);}
       g.stroke();
     }
     for(var s2=0,_sN=6+Math.round(6*_heatF);s2<_sN;s2++){ /* rubber smoke wisps low */
       var sx=((s2*173.3+tsec*26)%(W+120))-60, sy=H*0.80+((s2*37)%Math.max(10,H*0.12));
       var _sr=34+22*_heatF;
       var rg=g.createRadialGradient(sx,sy,2,sx,sy,_sr);
       rg.addColorStop(0,"rgba(200,208,220,"+(0.04+0.09*_heatF).toFixed(3)+")");rg.addColorStop(1,"rgba(200,208,220,0)");
       g.fillStyle=rg; g.beginPath();g.arc(sx,sy,_sr,0,7);g.fill();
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
     /* v9857: streak speed + alpha scale with how far past 150 the car
        actually is (were fixed speed/alpha for every 150+ pass) */
     var _sm150=Math.min(1,(mph-150)/170);
     g.save(); g.globalCompositeOperation="lighter";
     var n=lowFx?8:14;
     for(var j=0;j<n;j++){
       var top=j%2===0, len=70+((j*67)%130), sp=700+mph*2.2+((j*53)%500);
       var x2=W-(((j*211.7+tsec*sp)%(W+len*2))-len);
       var y2=top?H*0.13+((j*17)%Math.max(8,H*0.05)):H-22-((j*13)%Math.max(8,H*0.06));
       var gr=g.createLinearGradient(x2-len,y2,x2,y2);
       gr.addColorStop(0,"rgba(160,225,255,0)");gr.addColorStop(1,"rgba(255,255,255,"+(0.35+0.55*_sm150).toFixed(3)+")");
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
   if(S.cutFin){ var _fcy=Math.min(Math.max(150,H*0.38),H*0.55); y=_fcy-ch/2-(1-p)*10; } /* v9944: finish-window placement — the drawComic finish rule (below the boards, capped at 55% of stage height) */
   var c=CREW[S.cutWho];
   g.save(); g.globalAlpha=p;
   g.fillStyle="rgba(248,250,255,.96)";
   g.strokeStyle=c.c; g.lineWidth=3.2;
   g.beginPath();
   g.moveTo(x+12,y);g.lineTo(x+cw,y);g.lineTo(x+cw-12,y+ch);g.lineTo(x+34,y+ch);
   g.lineTo(x+22,y+ch+13);g.lineTo(x+18,y+ch);g.lineTo(x,y+ch);g.closePath();
   g.fill(); g.strokeStyle="#0a0a12"; g.stroke();
   g.strokeStyle=c.c; g.lineWidth=1.6; g.stroke(); g.clip();
   if(c.el&&c.el.complete&&c.el.naturalWidth)
     g.drawImage(c.el,x+4,y-6,46,ch+12);
   g.fillStyle=c.c; g.font="900 10px system-ui,sans-serif"; g.textAlign="left";
   g.fillText(c.n,x+56,y+19);
   g.fillStyle="#0a0a12"; g.font="900 15px system-ui,sans-serif";
   g.fillText(S.cutLine,x+56,y+40);
   g.restore(); g.textAlign="left";
 },
 state:function(){return{kind:S.lastKind,counts:S.counts,hitMs:S.hitMs,
   kx:S._kx||0,ky:S._ky||0,zoom:S.zoom,nitro:S.nitroOn,
   scale:Juice.timeScale(),reduced:reduced(),cutKind:S.cutKind,cutLine:S.cutLine,callTxt:S.callTxt,callKind:S.callKind,callN:S.callN,fgOff:S.fgOff,strobe:!!S.strobeDone};}
};
window.SpoolJuice=Juice; window.__spoolJuice=S;
})();
