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
       counts:{launch:0,shift:0,nitro:0,hit:0},callT:-9,callTxt:'',callKind:'',callN:0,surgeT:-9,finDone:false,burstT:-9,cutT:-9,cutWho:0,cutLine:"",cutKind:"",lead:0,lastCut:-9,strobeDone:false,fgOff:0};
var CREW=[{n:"MIA \u201cBOOST\u201d REYES",img:"art/crew/mia.webp",c:"#ff2ea6"},{n:"DEX \u201cDIAL-IN\u201d PARK",img:"art/crew/dex.webp",c:"#37c8ff"},{n:"RICKY \u201cKING\u201d VALDEZ",img:"art/crew/ricky.webp",c:"#ffd23f"}];
CREW.forEach(function(c){try{c.el=new Image();c.el.src=c.img;}catch(e){}});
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
   Juice.nitro(nitro);
   if(env){ /* v9021 lead-change cut-in, hysteresis + cooldown */
     if(env.racing&&Math.abs(env.px-env.rx)>2.3){
       var ld=env.px>env.rx?1:-1;
       if(S.lead&&ld!==S.lead)Juice.cutin(ld>0?"lead-you":"lead-riv",env.rival);
       S.lead=ld;
     }
     if(!env.racing&&env.px<2){S.lead=0;S.finDone=false;} if(env.dist&&env.px>=env.dist&&!S.finDone){S.finDone=true;Juice.callout("finish");}
     Juice.beats(g,W,H,tsec,env.phase||"",env.mph||0,env.px||0,env.dist||0,lowFx,env);
     Juice.foreground(g,W,H,env.px||0,env.youBase||H,lowFx);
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
     g.fillStyle=sg;g.fillRect(0,H*0.10,W,H*0.34);g.restore();}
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
     /* cone — v9856 FEMTO (scale bible: 0.71 m, physics.js SCALE_BIBLE):
        full-fidelity redraw at true scale for this near plane — capped
        at 40px by the strip's own law: the top stays at the near-lane
        base line, never over the cars. Spacing/parallax unchanged.
        v9858: ported 1:1 from index.html _drawCone — true-cone profile
        (10.5in foot, 2.2in top), the two MUTCD night bands (.446-.589
        and .661-.875 of height), stepped painterly floodlit shading,
        cyan-left / magenta-right night-meet rims, hollow top. */
     var cx2=x+120, _fcx=cx2+7, _fh=40, _fgy=H-5, _fbh=Math.max(1.6,_fh*0.055), _fbw=_fh*0.507, _fbb=_fh*0.375, _fbt=_fh*0.078, _fy0=_fgy-_fbh*0.4, _fy1=_fgy-_fh, _fhb=_fy0-_fy1;
     function _fhw(f){var w=_fbt/2+(_fbb/2-_fbt/2)*Math.pow(1-f,1.18);if(f<0.10)w*=1+0.09*(1-f/0.10);return w;}
     function _fhwF(F){return _fhw(Math.max(0,Math.min(1,(F*_fh-_fbh*0.4)/_fhb)));}
     var _fwT=_fhwF(0.875)*2; /* top band's top-edge width (v9856 token, kept live) */
     function _fbody(){g.beginPath();var fs=[0,.07,.16,.28,.42,.56,.70,.82,.91,.97],i,f;
       for(i=0;i<fs.length;i++){f=fs[i];if(i===0)g.moveTo(_fcx+_fhw(f),_fy0-f*_fhb);else g.lineTo(_fcx+_fhw(f),_fy0-f*_fhb);}
       g.quadraticCurveTo(_fcx,_fy1-_fh*0.030,_fcx-_fhw(1),_fy1);
       for(i=fs.length-1;i>=0;i--){f=fs[i];g.lineTo(_fcx-_fhw(f),_fy0-f*_fhb);}
       g.closePath();}
     g.fillStyle="rgba(0,0,0,.5)";g.beginPath();g.ellipse(_fcx,H-4,_fbw*0.56,3,0,0,7);g.fill();
     g.fillStyle="rgba(0,0,0,.30)";g.beginPath();g.ellipse(_fcx,H-4,_fbw*0.36,2,0,0,7);g.fill();
     var cg=g.createLinearGradient(0,_fgy-_fbh,0,_fgy);
     cg.addColorStop(0,"#f06a12");cg.addColorStop(.3,"#e85d10");cg.addColorStop(.72,"#b44408");cg.addColorStop(1,"#571d02");
     g.fillStyle=cg; g.fillRect(_fcx-_fbw/2,_fgy-_fbh,_fbw,_fbh);
     g.fillStyle="rgba(255,214,150,.42)"; g.fillRect(_fcx-_fbw/2,_fgy-_fbh,_fbw,Math.max(1,_fbh*0.36));
     g.fillStyle="rgba(40,12,0,.45)"; g.fillRect(_fcx-_fbw/2,_fgy-Math.max(1,_fbh*0.22),_fbw,Math.max(1,_fbh*0.22));
     g.fillStyle="rgba(55,230,255,.38)"; g.fillRect(_fcx-_fbw/2,_fgy-_fbh,1,_fbh);
     g.fillStyle="rgba(255,46,166,.38)"; g.fillRect(_fcx+_fbw/2-1,_fgy-_fbh,1,_fbh);
     g.fillStyle="rgba(30,8,0,.35)";g.beginPath();g.ellipse(_fcx,_fgy-_fbh+1,_fbb*0.60,Math.max(1,_fbh*0.55),0,0,7);g.fill();
     var cg2=g.createLinearGradient(_fcx-_fbb/2,0,_fcx+_fbb/2,0);
     cg2.addColorStop(0,"#571d02");cg2.addColorStop(.14,"#8a3405");cg2.addColorStop(.145,"#a63c06");cg2.addColorStop(.29,"#d64f08");cg2.addColorStop(.295,"#e85d10");cg2.addColorStop(.44,"#ff8a2a");cg2.addColorStop(.52,"#ffb066");cg2.addColorStop(.60,"#ff8a2a");cg2.addColorStop(.74,"#e85d10");cg2.addColorStop(.88,"#a63c06");cg2.addColorStop(1,"#571d02");
     _fbody(); g.fillStyle=cg2; g.fill();
     g.save(); _fbody(); g.clip();
     var sg2=g.createLinearGradient(_fcx-_fbb*0.30,0,_fcx+_fbb*0.02,0);sg2.addColorStop(0,"rgba(255,220,170,0)");sg2.addColorStop(.55,"rgba(255,220,170,.20)");sg2.addColorStop(1,"rgba(255,220,170,0)");g.fillStyle=sg2;g.fillRect(_fcx-_fbb*0.30,_fy1,_fbb*0.34,_fhb);
     var dg2=g.createLinearGradient(_fcx+_fbb*0.08,0,_fcx+_fbb/2,0);dg2.addColorStop(0,"rgba(60,15,0,0)");dg2.addColorStop(1,"rgba(60,15,0,.30)");g.fillStyle=dg2;g.fillRect(_fcx+_fbb*0.08,_fy1,_fbb*0.44,_fhb);
     g.fillStyle="rgba(70,25,0,.20)";g.fillRect(_fcx,_fy1,1,_fhb);g.fillStyle="rgba(255,200,150,.10)";g.fillRect(_fcx-1,_fy1,1,_fhb);
     g.restore();
     function _fcollar(F0,F1){var yT=_fgy-F1*_fh,yB=_fgy-F0*_fh;
       g.fillStyle="rgba(70,25,0,.22)";g.beginPath();g.moveTo(_fcx-_fhwF(F0),yB);g.lineTo(_fcx+_fhwF(F0),yB);g.lineTo(_fcx+_fhwF(F0),yB+_fh*0.028);g.lineTo(_fcx-_fhwF(F0),yB+_fh*0.028);g.closePath();g.fill();
       var rg=g.createLinearGradient(0,yT,0,yB);rg.addColorStop(0,"#ffffff");rg.addColorStop(.38,"#f2f6fa");rg.addColorStop(.42,"#d7e1ec");rg.addColorStop(.8,"#bfcddd");rg.addColorStop(1,"#93a7bc");
       g.beginPath();g.moveTo(_fcx-_fhwF(F0),yB);g.lineTo(_fcx+_fhwF(F0),yB);g.lineTo(_fcx+_fhwF(F1),yT);g.lineTo(_fcx-_fhwF(F1),yT);g.closePath();g.fillStyle=rg;g.fill();
       g.save();g.beginPath();g.moveTo(_fcx-_fhwF(F0),yB);g.lineTo(_fcx+_fhwF(F0),yB);g.lineTo(_fcx+_fhwF(F1),yT);g.lineTo(_fcx-_fhwF(F1),yT);g.closePath();g.clip();
       for(var fi=0;fi<6;fi++){g.fillStyle=fi===0?"rgba(55,230,255,.13)":(fi===5?"rgba(255,46,166,.11)":(fi%2?"rgba(255,255,255,.10)":"rgba(140,160,185,.10)"));g.fillRect(_fcx-_fhwF(F0)+_fhwF(F0)*2*(fi/6),yT,_fhwF(F0)*2/6,yB-yT);}
       g.restore();
       g.fillStyle="rgba(90,40,0,.30)";g.fillRect(_fcx-_fhwF(F1),yT,_fhwF(F1)*2,1);g.fillRect(_fcx-_fhwF(F0),yB-1,_fhwF(F0)*2,1);}
     _fcollar(0.446,0.589); _fcollar(0.661,0.875);
     function _frim(side,colA,colB){for(var pi=0;pi<2;pi++){g.strokeStyle=pi?colB:colA;g.lineWidth=pi?0.8:1.4;g.beginPath();var fs2=[0.02,.16,.32,.48,.64,.80,.93],i2,f2;for(i2=0;i2<fs2.length;i2++){f2=fs2[i2];var x2=_fcx+side*_fhw(f2),y2=_fy0-f2*_fhb;i2===0?g.moveTo(x2,y2):g.lineTo(x2,y2);}g.stroke();}}
     _frim(-1,"rgba(55,230,255,.16)","rgba(55,230,255,.5)"); _frim(1,"rgba(255,46,166,.16)","rgba(255,46,166,.5)");
     g.fillStyle="#1d0a02";g.beginPath();g.ellipse(_fcx,_fy1+_fh*0.004,_fbt*0.60,Math.max(.9,_fh*0.015),0,0,7);g.fill();
     g.strokeStyle="rgba(255,196,140,.55)";g.lineWidth=1;g.beginPath();g.ellipse(_fcx,_fy1+_fh*0.004,_fbt*0.60,Math.max(.9,_fh*0.015),0,Math.PI*1.02,Math.PI*1.48);g.stroke();
     g.strokeStyle="rgba(255,46,166,.45)";g.beginPath();g.ellipse(_fcx,_fy1+_fh*0.004,_fbt*0.60,Math.max(.9,_fh*0.015),0,Math.PI*1.55,Math.PI*1.95);g.stroke();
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
