/* v9837 ANNOUNCER VOICE (owner completeness pack, Dec 17, 2026):
   an ORIGINAL voice for Spool Club, synthesized live with the game's
   own WebAudio pipeline (the sfx.js pattern) — no samples, no
   recordings, no imitation of any existing announcer. A formant
   voice (sawtooth glottis -> F1/F2/F3 resonators + fricative noise)
   speaks hand-authored phoneme lines with a shout contour, arena
   slap-back and a waveshaper edge. Announcer is SOUND, not music:
   it obeys the Sound toggle (spoolclub_muted, same key sfx.js
   reads) and stays silent when muted. Zero audio files: the whole
   voice is this script (~10 KB), rendered per callout.
   Callouts: STAGED… READY… GREEN! / PERFECT SHIFT! (pitch climbs
   with the combo) / YOU WIN! / OUTRUN! / NEW RECORD! /
   NEW CHALLENGER! / CONTINUE? / CHAMPION!
   Offline render hook (__spoolVoice.render) exists so the diag
   harness can render every line to WAV and level/spectrum-check it. */
(function(){"use strict";
function muted(){ try{ return !!JSON.parse(localStorage.getItem("spoolclub_muted")||"false"); }catch(e){ return false; } }

/* ---- phoneme table: formants [F1,F2,F3] Hz, kind, base gain ---- */
var V={ /* vowels / liquids / nasals: voiced */
 AA:{f:[730,1090,2440],k:"v"}, AE:{f:[660,1720,2410],k:"v"}, EH:{f:[530,1840,2480],k:"v"},
 IH:{f:[300,2200,2960],k:"v"}, IY:{f:[270,2290,3010],k:"v"}, AH:{f:[640,1190,2390],k:"v"},
 UH:{f:[440,1020,2240],k:"v"}, UW:{f:[300,870,2240],k:"v"}, OW:{f:[570,840,2410],k:"v"},
 ER:{f:[490,1350,1690],k:"v"}, L:{f:[360,1050,2400],k:"v"}, R:{f:[410,1310,1580],k:"v"},
 M:{f:[250,1000,2400],k:"n"}, N:{f:[250,1600,2400],k:"n"}, NG:{f:[250,2300,2400],k:"n"},
 W:{f:[300,610,2200],k:"v"}, Y:{f:[240,2300,3000],k:"v"},
 AY:{f:[660,1030,2440],f2:[270,2290,3010],k:"v"}, AW:{f:[640,1190,2390],f2:[300,870,2240],k:"v"},
 OY:{f:[570,840,2410],f2:[300,2200,2960],k:"v"},
 /* fricatives: noise through a band */
 S:{f:[6200,0,0],k:"f",g:.5}, Z:{f:[5200,0,0],k:"vf",g:.4}, SH:{f:[3400,0,0],k:"f",g:.55},
 ZH:{f:[2900,0,0],k:"vf",g:.4}, F:{f:[6800,0,0],k:"f",g:.32}, V:{f:[4800,0,0],k:"vf",g:.3},
 TH:{f:[6400,0,0],k:"f",g:.26}, H:{f:[1500,0,0],k:"f",g:.2},
 /* stops: closure gap + burst, then the next vowel carries the body */
 P:{k:"s",f:[900,0,0]}, B:{k:"s",f:[800,0,0]}, T:{k:"s",f:[2600,0,0]}, D:{k:"s",f:[1900,0,0]},
 K:{k:"s",f:[1800,0,0]}, G:{k:"s",f:[2100,0,0]}, CH:{k:"s",f:[3000,0,0],fr:1}, JH:{k:"s",f:[2400,0,0],fr:1},
 "_":{k:"sil"}
};
/* ---- lines: [phoneme, ms, stress 0..1] ---- */
var LINES={
 staged:[["S",95,0],["T",60,0],["AY",170,1],["JH",85,0],["D",70,0]],
 ready:[["R",60,0],["EH",115,0],["D",55,0],["IY",150,1]],
 green:[["G",65,0],["R",55,0],["IY",190,1],["N",95,0]],
 perfect:[["P",60,0],["ER",125,1],["F",80,0],["EH",90,0],["K",60,0],["T",55,0],["_",70,0],["SH",95,0],["IH",115,1],["F",75,0],["T",65,0]],
 youwin:[["Y",55,0],["UW",160,1],["_",60,0],["W",55,0],["IH",120,1],["N",100,0]],
 outrun:[["AW",150,1],["T",60,0],["R",55,0],["AH",120,0],["N",95,0]],
 record:[["N",60,0],["UW",150,1],["_",60,0],["R",55,0],["EH",105,0],["K",60,0],["ER",120,1],["D",70,0]],
 challenger:[["N",60,0],["UW",140,1],["_",60,0],["CH",90,0],["AE",130,1],["L",55,0],["IH",85,0],["N",55,0],["JH",75,0],["ER",130,0]],
 continueq:[["K",60,0],["AH",100,0],["N",55,0],["T",55,0],["IH",85,0],["N",55,0],["Y",45,0],["UW",150,1]],
 champion:[["CH",90,0],["AE",130,1],["M",65,0],["P",60,0],["IY",110,0],["AH",95,0],["N",95,0]]
};
function lineDur(key){ var L=LINES[key]||[]; var t=0; for(var i=0;i<L.length;i++)t+=L[i][1]; return t/1000+0.5; }

/* ---- synth core: works on live AudioContext or OfflineAudioContext ---- */
function buildChain(ctx){
 var master=ctx.createGain(); master.gain.value=0.85;
 var shaper=ctx.createWaveShaper();
 var curve=new Float32Array(256); for(var i=0;i<256;i++){ var x=i/128-1; curve[i]=Math.tanh(2.2*x); }
 shaper.curve=curve;
 var comp=ctx.createDynamicsCompressor();
 comp.threshold.value=-12; comp.ratio.value=12; comp.attack.value=0.003; comp.release.value=0.18;
 var trim=ctx.createGain(); trim.gain.value=0.88; /* hard ceiling: no callout may clip */
 master.connect(shaper); shaper.connect(comp); comp.connect(trim); trim.connect(ctx.destination);
 var dly=ctx.createDelay(0.5); dly.delayTime.value=0.088;
 var fb=ctx.createGain(); fb.gain.value=0.22; var wet=ctx.createGain(); wet.gain.value=0.16;
 master.connect(dly); dly.connect(fb); fb.connect(dly); dly.connect(wet); wet.connect(comp);
 return master;
}
var noiseBuf=null;
function getNoise(ctx){
 if(noiseBuf&&noiseBuf.sampleRate===ctx.sampleRate) return noiseBuf;
 var len=ctx.sampleRate*1; noiseBuf=ctx.createBuffer(1,len,ctx.sampleRate);
 var d=noiseBuf.getChannelData(0); for(var i=0;i<len;i++) d[i]=Math.random()*2-1;
 return noiseBuf;
}
function renderInto(ctx,out,key,opt){
 opt=opt||{};
 var L=LINES[key]; if(!L) return 0;
 var f0base=opt.f0||112, t=opt.when||0, peak=opt.gain||0.9;
 var total=0; for(var i=0;i<L.length;i++) total+=L[i][1]/1000;
 var pos=0;
 for(var s=0;s<L.length;s++){
  var ph=L[s], def=V[ph[0]]; if(!def){ pos+=ph[1]/1000; continue; }
  var dur=ph[1]/1000, stress=ph[2]||0;
  var f0=f0base*(1+0.28*stress)*(1+0.10*(pos/Math.max(total,0.01))-0.16*(pos/total)*(pos/total));
  var t0=t+pos;
  if(def.k==="v"||def.k==="n"||def.k==="vf"){
   var osc=ctx.createOscillator(); osc.type="sawtooth";
   osc.frequency.setValueAtTime(f0*0.94,t0);
   osc.frequency.linearRampToValueAtTime(f0*(stress?1.07:1.0),t0+dur*0.55);
   osc.frequency.linearRampToValueAtTime(f0*0.92,t0+dur);
   var og=ctx.createGain();
   var pk=peak*(def.k==="n"?0.75:1);
   og.gain.setValueAtTime(0.0001,t0);
   og.gain.exponentialRampToValueAtTime(pk,t0+0.014);
   og.gain.setValueAtTime(pk,t0+Math.max(0.014,dur-0.03));
   og.gain.exponentialRampToValueAtTime(0.0001,t0+dur+0.012);
   var lp=ctx.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=def.k==="n"?900:4200; lp.Q.value=0.4;
   osc.connect(lp);
   var gains=[1,0.55,0.26];
   for(var fi=0;fi<3;fi++){
    var bp=ctx.createBiquadFilter(); bp.type="bandpass"; bp.Q.value=fi===0?5.5:7;
    var from=def.f[fi], to=def.f2?def.f2[fi]:from;
    bp.frequency.setValueAtTime(from,t0);
    if(def.f2) bp.frequency.linearRampToValueAtTime(to,t0+dur);
    var fg=ctx.createGain(); fg.gain.value=gains[fi];
    lp.connect(bp); bp.connect(fg); fg.connect(og);
   }
   osc.connect(og); /* a thread of raw glottis under the formants */
   var raw=ctx.createGain(); raw.gain.value=0.12; lp.connect(raw); raw.connect(og);
   og.connect(out);
   osc.start(t0); osc.stop(t0+dur+0.05);
  }
  if(def.k==="f"||def.k==="vf"){
   var ns=ctx.createBufferSource(); ns.buffer=getNoise(ctx); ns.loop=true;
   ns.playbackRate.value=0.9+Math.random()*0.2;
   var bf=ctx.createBiquadFilter(); bf.type="bandpass"; bf.frequency.value=def.f[0]; bf.Q.value=1.1;
   var ng=ctx.createGain(); var npk=peak*(def.g||0.4);
   ng.gain.setValueAtTime(0.0001,t0);
   ng.gain.exponentialRampToValueAtTime(npk,t0+0.016);
   ng.gain.setValueAtTime(npk,t0+Math.max(0.016,dur-0.025));
   ng.gain.exponentialRampToValueAtTime(0.0001,t0+dur+0.01);
   ns.connect(bf); bf.connect(ng); ng.connect(out);
   ns.start(t0); ns.stop(t0+dur+0.05);
   if(def.k==="vf"){ /* voiced fricative: low buzz under the hiss */
    var vo=ctx.createOscillator(); vo.type="sawtooth"; vo.frequency.value=f0;
    var vg=ctx.createGain(); vg.gain.value=0.10*peak;
    var vlp=ctx.createBiquadFilter(); vlp.type="lowpass"; vlp.frequency.value=700;
    vo.connect(vlp); vlp.connect(vg); vg.connect(out); vo.start(t0); vo.stop(t0+dur+0.03);
   }
  }
  if(def.k==="s"){ /* stop: 34ms closure, then burst (longer if affricate) */
   var blen=def.fr?0.075:0.02, bpk=peak*0.5;
   var bs=ctx.createBufferSource(); bs.buffer=getNoise(ctx);
   var bb=ctx.createBiquadFilter(); bb.type="bandpass"; bb.frequency.value=def.f[0]; bb.Q.value=1.4;
   var bg2=ctx.createGain();
   var bt=t0+0.034;
   bg2.gain.setValueAtTime(0.0001,bt);
   bg2.gain.exponentialRampToValueAtTime(bpk,bt+0.008);
   bg2.gain.exponentialRampToValueAtTime(0.0001,bt+blen);
   bs.connect(bb); bb.connect(bg2); bg2.connect(out);
   bs.start(bt); bs.stop(bt+blen+0.03);
  }
  pos+=dur;
 }
 return total;
}

/* ---- live voice ---- */
var AC=null, chain=null, lastSay={};
function ac(){
 if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; } }
 if(AC.state==="suspended"||AC.state==="interrupted"){ var p=AC.resume(); if(p&&p.catch)p.catch(function(){}); }
 if(!chain) chain=buildChain(AC);
 return AC;
}
function say(key,opt){
 opt=opt||{};
 if(muted()&&!opt.force) return false;
 var now=Date.now();
 if(!opt.force&&lastSay[key]&&now-lastSay[key]<(opt.throttle||350)) return false;
 lastSay[key]=now;
 var ctx=ac(); if(!ctx) return false;
 try{ renderInto(ctx,chain,key,{when:ctx.currentTime+0.03,f0:opt.f0,gain:opt.gain}); return true; }catch(e){ return false; }
}

/* ---- callout triggers (wrappers/observers only; race code untouched) ---- */
function wrapSfx(){
 if(!window.__spoolSfx||window.__spoolSfx.__voiceHooked) return;
 var orig=window.__spoolSfx.perfectShift;
 if(typeof orig==="function"){
  window.__spoolSfx.perfectShift=function(streak){
   var r=orig.apply(this,arguments);
   say("perfect",{f0:110+Math.min(60,(streak||1)*9),gain:0.92,throttle:300});
   return r;
  };
 }
 window.__spoolSfx.__voiceHooked=true;
}
function wrapFinish(){
 if(!window.__spoolArcade||window.__spoolArcade.__voiceHooked||typeof window.__spoolArcade.finish!=="function") return;
 var orig=window.__spoolArcade.finish;
 window.__spoolArcade.finish=function(run){
  var note=orig(run);
  try{
   if(run&&run.counts){
    say(run.win?"youwin":"outrun",{throttle:600});
    var pb={}; try{ pb=JSON.parse(localStorage.getItem("spoolclub_voice_pb")||"{}"); }catch(e){}
    var prev=pb[run.car];
    var isRec=(prev&&run.et<prev)||(!prev&&window.__spoolArcade.qualifies&&window.__spoolArcade.qualifies(run.et));
    if(!prev||run.et<prev){ pb[run.car]=run.et; try{ localStorage.setItem("spoolclub_voice_pb",JSON.stringify(pb)); }catch(e){} }
    if(isRec) setTimeout(function(){ say("record",{throttle:600}); },1150);
   }
  }catch(e){}
  return note;
 };
 window.__spoolArcade.__voiceHooked=true;
}
var wasLive=false, wasRunning=false;
new MutationObserver(function(){
 var b=document.body.classList;
 var live=b.contains("race-live"), run=b.contains("race-running");
 if(live&&!wasLive){ say("staged",{throttle:900}); }
 if(run&&!wasRunning){ say("ready",{throttle:900}); setTimeout(function(){ say("green",{throttle:900}); },520); }
 wasLive=live; wasRunning=run;
}).observe(document.body,{attributes:true,attributeFilter:["class"]});
document.addEventListener("click",function(e){
 var t=e.target&&e.target.closest?e.target.closest("#ps-card [data-w]"):null;
 if(t) say("challenger",{throttle:1200});
},true);
var challSeen=0;
new MutationObserver(function(){
 var db=document.getElementById("drag-body"); if(!db) return;
 if(/CHALLENGER in Lane 2/.test(db.textContent||"")&&Date.now()-challSeen>6000){ challSeen=Date.now(); say("challenger",{throttle:1200}); }
}).observe(document.body,{childList:true,subtree:true});
(function watchContinue(){
 var el=document.getElementById("arcade-continue");
 if(!el){ setTimeout(watchContinue,900); return; }
 var on=false;
 new MutationObserver(function(){
  var is=el.classList.contains("on");
  if(is&&!on) say("continueq",{throttle:1500});
  on=is;
 }).observe(el,{attributes:true,attributeFilter:["class"]});
})();
window.addEventListener("spool:champion",function(){ setTimeout(function(){ say("champion",{throttle:600}); },650); });
wrapSfx(); wrapFinish();
var hookT=setInterval(function(){ wrapSfx(); wrapFinish(); if(window.__spoolSfx&&window.__spoolSfx.__voiceHooked&&window.__spoolArcade&&window.__spoolArcade.__voiceHooked) clearInterval(hookT); },700);
setTimeout(function(){ clearInterval(hookT); },20000);

/* offline render for the diag ear-check (levels/spectrum, no clipping) */
function render(key){
 var sr=44100, dur=lineDur(key)+0.35;
 var off=new OfflineAudioContext(1,Math.ceil(sr*dur),sr);
 var ch=buildChain(off);
 renderInto(off,ch,key,{when:0.05});
 return off.startRendering();
}
window.__spoolVoice={version:9837,say:say,render:render,lines:Object.keys(LINES),muted:muted};
})();
