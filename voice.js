/* v9841 ANNOUNCER VOICE — KONG (owner decision, Dec 18, 2026):
   the formant synthesizer is retired. The announcer is now KONG's
   own real voice — the house voice (avocado_v2:magnus), recorded
   line by line and run through the owner-approved track-PA
   treatment: PA chain (band-pass 320Hz–6.8kHz, compression, tanh
   saturation, slap echo) + wall echo, loudnorm −11 LUFS. The owner
   approved the exact sound in spool-announcer-voice-LIVE5.mp3.
   Lines are the SF-benchmarked set (marketing/announcer-phrases-
   100-sf-benchmark.md): no pink-slip talk; the stripe is the finish
   line, the strip is the track.
   Announcer is SOUND, not music: it obeys the Sound toggle
   (spoolclub_muted, same key sfx.js reads) and stays silent when
   muted. Same __spoolVoice API as v9837 ({say, render, lines,
   muted}) — no call sites changed.
   BEDS: two low-level ambient loops (8-engine pits + real crowd
   voices, EVEN level, never swelling) run under the race and
   attract scenes only, through the same mute gate.
   Offline render hook (__spoolVoice.render) returns the decoded
   clip buffer so the diag harness can level/spectrum-check it. */
(function(){"use strict";
function muted(){ try{ return !!JSON.parse(localStorage.getItem("spoolclub_muted")||"false"); }catch(e){ return false; } }
/* v9848 AAA pass 5 - night law (see music.js): the announcer master
   scales with the same 0.55 factor; the treatment chain is untouched. */
function nightF(){ try{ return localStorage.getItem("spoolclub_night")==="1"?0.55:1; }catch(e){ return 1; } }
window.addEventListener("spool-night",function(){ if(master) master.gain.value=0.92*nightF(); updatePresence(); });

var BASE=(function(){ try{ var s=document.currentScript; if(s&&s.src) return s.src.replace(/voice\.js(\?.*)?$/,""); }catch(e){} return ""; })();

/* ---- lines: key -> spoken text (files: audio/announcer-kong/<key>.mp3) ---- */
var LINES={
 staged:"STAGED AND READY!",
 ready:"WATCH THE TREE!",
 green:"GREEN! GO GO GO!",
 perfect:"PERFECT SHIFT!",
 youwin:"YOU WIN!",
 outrun:"OUTRUN!",
 record:"NEW TRACK RECORD! HISTORY AT THE STRIP!",
 challenger:"A NEW CHALLENGER ROLLS UP TO THE LINE!",
 continueq:"CONTINUE?",
 champion:"CHAMPION OF THE STRIP!",
 standard:"The Standard rolls out. Mind your manners.",
 /* v9903 SOUND PASS (GAP-02/03): bracket-round calls + initials
    ceremony, same house voice + locked PA treatment, calibrated
    against the locked champion take (announcer bank INTEGRATION.md
    expansion set). Triggers: spool:bracket (pinkslip.js) + the
    ceremony observer below. */
 bracketset:"THE BRACKET IS SET! WAR IS COMING!",
 roundwon:"THAT'S THE ROUND! ON TO THE NEXT!",
 semifinal:"SEMIFINAL! TWO WINS FROM GLORY!",
 bracketfinal:"THE CHAMP WAITS AT THE TOP!",
 recordbooks:"INTO THE RECORD BOOKS FOREVER!"
};
var KEYS=Object.keys(LINES);
var CLIP=function(key){ return BASE+"audio/announcer-kong/"+key+".mp3"; };
var BEDS=[
 {key:"pits", url:BASE+"audio/beds/pits-loop.mp3", gain:0.85},
 {key:"crowd", url:BASE+"audio/beds/crowd-loop.mp3", gain:4.92} /* v9875 AAA CYCLE 1 IMPROVE — "the living-room mix" (cycle-01.md F1: the bed sat ~22 dB under the locked announcer and vanished at living-room volume). Code-gain staging only, files untouched (v9848/v9867 precedent): the crowd file measures -34.83 LUFS / TP -19.26, so at 4.92 it lands at ~-21.0 LUFS at its node (TP ~-5.4) — mid-band of the pick's -22..-20 target. The pits file measures -24.34 LUFS / TP -9.83: +8.5 dB to 0.85 puts its node at ~-25.8 LUFS / TP ~-1.3; full parity with the crowd would clip it ~+6.9 dB, so the re-balance lands crowd-forward ON PURPOSE (the pick's own words: "raise and re-balance") and the old 2.25x crowd:pits ratio is retired — named residual in marketing/proof-v9875/BUILD-REPORT.md. History: v9848 set 0.36/0.16 on the unified discipline; the v9867 rider (a) doubled both to 0.72/0.32 keeping that balance; v9875 supersedes the absolute staging AND the ratio. Beds now route through the presence bus (see bedState/ac) — ducking still scales these staged gains x0.45. */
];

/* ---- clip loading: decode up front via an offline context so the
   first callout never waits on the network ---- */
var buffers={}, bedBuffers={}, loadState={};
function decodeCtx(){
 if(decodeCtx.c) return decodeCtx.c;
 try{ decodeCtx.c=new OfflineAudioContext(1,44100,44100); }catch(e){ decodeCtx.c=null; }
 return decodeCtx.c;
}
function loadBuf(url,store,key){
 if(loadState[url]) return loadState[url];
 var dc=decodeCtx();
 var p=fetch(url).then(function(r){ if(!r.ok) throw new Error("http "+r.status); return r.arrayBuffer(); })
 .then(function(ab){ return dc.decodeAudioData(ab); })
 .then(function(buf){ store[key]=buf; return buf; })
 .catch(function(){ return null; });
 loadState[url]=p; return p;
}
var COREKEYS=["staged","ready","green","perfect","youwin","continueq"];
function preload(){
 for(var i=0;i<KEYS.length;i++) loadBuf(CLIP(KEYS[i]),buffers,KEYS[i]);
 for(var j=0;j<BEDS.length;j++) loadBuf(BEDS[j].url,bedBuffers,BEDS[j].key);
}
function preloadCore(){
 for(var i=0;i<COREKEYS.length;i++){ var k=COREKEYS[i]; if(KEYS.indexOf(k)>=0) loadBuf(CLIP(k),buffers,k); }
}
var readyPromise=new Promise(function(res){
 var tries=0;
 (function poll(){
  tries++;
  var n=0; for(var i=0;i<KEYS.length;i++) if(buffers[KEYS[i]]) n++;
  if(n>=KEYS.length||tries>120){ res(n); return; }
  setTimeout(poll,250);
 })();
});
function loadedCount(){ var n=0; for(var i=0;i<KEYS.length;i++) if(buffers[KEYS[i]]) n++; return n; }

/* ---- live voice ---- */
var AC=null, master=null, lastSay={};
var bedIn=null, bedShelf=null, bedPeak=null;
/* v9875 PRESENCE STAGE (Cycle 1): the beds route through a bus —
   lowshelf 180 Hz -> peaking 2.8 kHz -> master. The game cannot hear
   the room's volume knob; the one honest in-game low-level state is
   the night law (masters x0.55 = -5.19 dB). Compensation returns
   0.55 x that attenuation as EQ shaping (half shelf, half peak):
   0 dB and flat by day / at full level, ~+2.86 dB of shaping at
   night. Factor-driven off the existing spool-night signal — never
   a constant boost, and the announcer path never touches this bus. */
function presenceCompDb(){ var f=nightF(); if(f>=1) return 0; return 0.55*(-20*Math.log(f)/Math.LN10); }
function updatePresence(){
 if(!AC||!bedShelf||!bedPeak) return;
 var half=presenceCompDb()/2, t=AC.currentTime;
 try{ bedShelf.gain.setTargetAtTime(half,t,0.15); bedPeak.gain.setTargetAtTime(half,t,0.15); }catch(e){}
}
function ac(){
 if(!AC){
  try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; }
  master=AC.createGain(); master.gain.value=0.92*nightF();
  bedIn=AC.createGain(); bedIn.gain.value=1;
  bedShelf=AC.createBiquadFilter(); bedShelf.type="lowshelf"; bedShelf.frequency.value=180; bedShelf.gain.value=0;
  bedPeak=AC.createBiquadFilter(); bedPeak.type="peaking"; bedPeak.frequency.value=2800; bedPeak.Q.value=0.9; bedPeak.gain.value=0;
  bedIn.connect(bedShelf); bedShelf.connect(bedPeak); bedPeak.connect(master);
  updatePresence();
  var comp=AC.createDynamicsCompressor(); /* ceiling for overlapping calls */
  comp.threshold.value=-6; comp.ratio.value=4; comp.attack.value=0.003; comp.release.value=0.18;
  master.connect(comp); comp.connect(AC.destination);
 }
 if(AC.state==="suspended"||AC.state==="interrupted"){ var p=AC.resume(); if(p&&p.catch)p.catch(function(){}); }
 return AC;
}
/* v9847 SINGLE-VOICE SCHEDULER (owner Dec 18: "some of the sounds
   overlap a bit too much — 3 different sayings all at once").
   Measured cause: say() started an independent buffer per call and
   the fixed trigger delays are shorter than the clips (ready 2.32s
   vs green at +0.52s; youwin 2.59s vs record at +1.15s; continueq
   landed on record's 3.84s tail) — stacking was guaranteed. Now:
   ONE voice channel. A playing line is never talked over. Priority
   classes decide the single pending slot; finish-class lines
   (record/champion/win) may cut low chatter; GREEN cuts READY (the
   tree pair is one breath); a low line that would land >0.9s late
   is dropped instead of arriving stale. Beds duck while he talks. */
var PRIO={record:60,champion:55,youwin:50,outrun:50,green:40,ready:35,staged:30,perfect:25,standard:20,challenger:15,continueq:10,
 recordbooks:45,bracketfinal:28,semifinal:24,roundwon:22,bracketset:18}; /* v9903: bracket calls below finish-class; recordbooks in the record tier */
var curLine=null, pendLine=null;
function duckBeds(on){
 if(!AC) return; var t=AC.currentTime;
 for(var k in bedNodes){ var bd=null; for(var i=0;i<BEDS.length;i++) if(BEDS[i].key===k) bd=BEDS[i];
  if(!bd) continue; var tgt=on?bd.gain*0.45:bd.gain;
  try{ bedNodes[k].gain.gain.cancelScheduledValues(t); bedNodes[k].gain.gain.setTargetAtTime(Math.max(tgt,0.0001),t,0.12); }catch(e){}
 }
}
function playLine(key,opt,prio){
 var ctx=ac(); if(!ctx) return false;
 var buf=buffers[key]; if(!buf) return false;
 try{
  var src=ctx.createBufferSource(); src.buffer=buf;
  var rate=opt.rate||(opt.f0?Math.min(1.22,Math.max(0.92,opt.f0/112)):1);
  src.playbackRate.value=rate;
  var g=ctx.createGain(); g.gain.value=opt.gain||0.95;
  src.connect(g); g.connect(master);
  var rec={key:key,prio:prio,src:src,endsAt:ctx.currentTime+0.02+(buf.duration/Math.max(rate,0.01))};
  src.onended=function(){
   if(curLine!==rec) return; /* a cut line's end event: not ours anymore */
   curLine=null; duckBeds(false);
   var p=pendLine; pendLine=null;
   if(p) setTimeout(function(){ if(!curLine) playLine(p.key,p.opt,p.prio); },110);
  };
  src.start(ctx.currentTime+0.02);
  curLine=rec; duckBeds(true);
  return true;
 }catch(e){ return false; }
}
function say(key,opt){
 opt=opt||{};
 if(!LINES[key]) return false;
 if(muted()&&!opt.force) return false;
 var now=Date.now();
 if(!opt.force&&lastSay[key]&&now-lastSay[key]<(opt.throttle||350)) return false;
 var ctx=ac(); if(!ctx) return false;
 var buf=buffers[key];
 if(!buf){ loadBuf(CLIP(key),buffers,key); return false; } /* still loading: honest miss, next call lands */
 var prio=PRIO[key]||20;
 if(curLine){
  var cut=(prio>=50&&curLine.prio<30)||(key==="green"&&curLine.key==="ready");
  if(cut){
   lastSay[key]=now;
   var old=curLine; curLine=null;
   try{ old.src.stop(); }catch(e){}
   return playLine(key,opt,prio);
  }
  var remaining=curLine.endsAt-ctx.currentTime;
  if(prio<40&&remaining>0.9) return true; /* would arrive stale: drop, never stack */
  if(!pendLine||prio>=pendLine.prio){ pendLine={key:key,opt:opt,prio:prio}; lastSay[key]=now; }
  return true;
 }
 lastSay[key]=now;
 return playLine(key,opt,prio);
}

/* ---- ambient beds: pits + crowd voices under race / attract ---- */
var bedNodes={}, bedsOn=false;
function wantBeds(){
 if(muted()) return false;
 var b=document.body.classList;
 return b.contains("race-live")||b.contains("attract-on");
}
function startBeds(){
 var ctx=ac(); if(!ctx||ctx.state!=="running") return;
 for(var i=0;i<BEDS.length;i++){
  var bd=BEDS[i]; if(bedNodes[bd.key]) continue;
  var buf=bedBuffers[bd.key]; if(!buf){ loadBuf(bd.url,bedBuffers,bd.key); continue; }
  try{
   var src=ctx.createBufferSource(); src.buffer=buf; src.loop=true;
   var g=ctx.createGain(); g.gain.setValueAtTime(0.0001,ctx.currentTime);
   g.gain.exponentialRampToValueAtTime(bd.gain,ctx.currentTime+1.2);
   src.connect(g); g.connect(bedIn||master); src.start();
   bedNodes[bd.key]={src:src,gain:g};
  }catch(e){}
 }
 bedsOn=!!(bedNodes.pits||bedNodes.crowd);
 if(curLine) duckBeds(true); /* v9875: beds born under a line are born ducked — at the old 0.72 staging this cold-start gap was inaudible; at 4.92 the staged line must duck beds that start beneath it (the v9847 law: beds duck while he talks) */
}
function stopBeds(){
 if(!AC) { bedsOn=false; return; }
 var t=AC.currentTime;
 for(var k in bedNodes){
  (function(n){
   try{ n.gain.gain.cancelScheduledValues(t); n.gain.gain.setValueAtTime(Math.max(n.gain.gain.value,0.0001),t); n.gain.gain.exponentialRampToValueAtTime(0.0001,t+0.5); setTimeout(function(){ try{n.src.stop();}catch(e){} },650); }catch(e){}
  })(bedNodes[k]);
 }
 bedNodes={}; bedsOn=false;
}
function checkBeds(){ if(wantBeds()) startBeds(); else if(bedsOn) stopBeds(); }
setInterval(checkBeds,900);

/* ---- callout triggers (wrappers/observers only; race code untouched) ---- */
function wrapSfx(){
 if(!window.__spoolSfx||window.__spoolSfx.__voiceHooked) return;
 var orig=window.__spoolSfx.perfectShift;
 if(typeof orig==="function"){
  window.__spoolSfx.perfectShift=function(streak){
   var r=orig.apply(this,arguments);
   say("perfect",{rate:Math.min(1.22,1.0+((streak||1)-1)*0.045),gain:0.92,throttle:300}); /* v9851 owner FINAL word Dec 19, 00:12 (after hearing both): the perfect-shift call CLIMBS with the streak — streak 1 = 1.00 natural voice, +0.045 per consecutive perfect, cap 1.22: faster, more intense, yelling-gorilla energy, capped before chipmunk. History: the original f0 climb (110+streak*9) was replaced Dec 18, 23:44 by a DESCENT (max(0.78, 1−0.045*streak)) — the owner heard it and rejected it: rate-down is a slow-motion tape effect ("still weird, it get slow motion"). Descent undone same pass; this climb ships. Playback rate only; recorded clips and PA chain untouched. */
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
    var isRec=(prev&&run.et<prev)||(!prev&&window.__spoolArcade.qualifies&&window.__spoolArcade.qualifies(run.et,run.car)); /* v9925: qualifies is per-car now — the record call follows the same rule as the ceremony */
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
 checkBeds();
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
/* v9903 SOUND PASS: Crew Bracket calls (GAP-02). pinkslip.js
   dispatches spool:bracket at its own state transitions; the line
   names the state that just became true. */
window.addEventListener("spool:bracket",function(ev){
 var d=(ev&&ev.detail)||{};
 if(d.stage==="start") say("bracketset",{throttle:1500});
 else if(d.stage==="advance"&&d.round===1) say("roundwon",{throttle:1200});
 else if(d.stage==="advance"&&d.round===2) say("semifinal",{throttle:1200});
 else if(d.stage==="advance"&&d.round===3) say("bracketfinal",{throttle:1200});
});
/* v9903 SOUND PASS: initials ceremony (GAP-03). The ceremony only
   opens when a run qualifies for the top-10 board — the record
   books moment. Observer only; arcade.js untouched. */
new MutationObserver(function(muts){
 for(var i=0;i<muts.length;i++) for(var j=0;j<muts[i].addedNodes.length;j++){
  var n=muts[i].addedNodes[j];
  if(n&&n.id==="arcade-ceremony"){ say("recordbooks",{throttle:1500}); return; }
 }
}).observe(document.body,{childList:true});
wrapSfx(); wrapFinish();
var hookT=setInterval(function(){ wrapSfx(); wrapFinish(); if(window.__spoolSfx&&window.__spoolSfx.__voiceHooked&&window.__spoolArcade&&window.__spoolArcade.__voiceHooked) clearInterval(hookT); },700);
setTimeout(function(){ clearInterval(hookT); },20000);

/* offline render for the diag ear-check: resolves to the decoded
   clip buffer (levels/spectrum are the recorded treatment itself) */
function render(key){
 if(!LINES[key]) return Promise.resolve(null);
 if(buffers[key]) return Promise.resolve(buffers[key]);
 return loadBuf(CLIP(key),buffers,key);
}
/* v9875 probe surface: the mix, readable — staged gains, live node
   gains (ducking visible), presence compensation and filter gains,
   the master and the night factor. Read-only; changes nothing. */
function bedState(){
 var st={night:nightF(),presenceDb:presenceCompDb(),shelfDb:bedShelf?bedShelf.gain.value:null,peakDb:bedPeak?bedPeak.gain.value:null,master:master?master.gain.value:null,on:bedsOn,playing:curLine?curLine.key:null,beds:{}};
 for(var i=0;i<BEDS.length;i++){ var bd=BEDS[i], n=bedNodes[bd.key];
  st.beds[bd.key]={staged:bd.gain,node:n?n.gain.gain.value:null}; }
 return st;
}
/* LOAD TRIM (Dec 29): boot no longer fetches the whole announcer set. The race-critical callouts decode at the first gesture; the full set and the beds follow on the post-entry warm tier. say() still loads on demand. */
if(window.__lt&&window.__lt.onWarm){ window.__lt.onWarm(preloadCore); window.__lt.onWarm2(preload); } else { preload(); }
window.__spoolVoice={version:9875,say:say,render:render,lines:KEYS.slice(),muted:muted,ready:readyPromise,loadedCount:loadedCount,bedsActive:function(){ return bedsOn; },bedState:bedState,nowPlaying:function(){ return curLine?curLine.key:null; }};
})();
