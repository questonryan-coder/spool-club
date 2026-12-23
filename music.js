// Spool Club v186 — arcade racer music + attract sound + CENTRAL AUDIO UNLOCK.
// v186 root cause (owner laptop, silent attract): unlock listeners were
// bubble-phase on window, but the attract overlay stops propagation in
// capture phase — TAP TO RACE never reached them, so music/attract cues
// stayed locked forever. Unlock now runs window-CAPTURE (before the
// overlay), retries resume on every gesture until running, unlocks the
// race + sfx contexts too, and revs once as audible proof on attract tap.
// 100% original synthesized WebAudio (chiptune/synthwave loop composed for
// this game; no samples, no copyrighted material). Autoplay-policy
// compliant: nothing sounds until the first user interaction unlocks the
// AudioContext — attract mode is silent until then, then exhibition races
// get tree beeps, launch, nitrous and finish cues over the music.
// Music ducks under engine/shift/nitrous (hooks from index.html) and
// respects both the global sound mute and its own persisted music toggle.
// Balance/save untouched: writes only spoolclub_music_muted.
(function(){
"use strict";
var MUSIC_KEY="spoolclub_music_muted";
var musicMuted=false;
try{ musicMuted=!!JSON.parse(localStorage.getItem(MUSIC_KEY)||"false"); }catch(e){}
function globalMuted(){ try{ return !!JSON.parse(localStorage.getItem("spoolclub_muted")||"false"); }catch(e){ return false; } }
function silenced(){ return musicMuted||globalMuted(); }

var ctx=null, master=null, musicGain=null, unlocked=false, playing=false;
var schedTimer=0, step=0, nextTime=0;
var BPM=132, STEP_DUR=60/BPM/4;           // 16th notes
var MUSIC_VOL=0.30, DUCK_VOL=0.08;       // v9867 rider (a): raised with the engine's new staging (engine nominal ~0.13-0.29 since v9867; was balanced under the old ~0.05-0.10 engine). Duck ratio preserved.
var duckUntil=0;

// Original progression: Am – F – C – G, one bar each, synthwave drive.
// Roots (Hz): A1 F1 C2 G1. Arp walks chord tones + octave, chiptune square.
var CHORDS=[
  {root:55.00, arp:[220.00,261.63,329.63,440.00]},   // Am
  {root:43.65, arp:[174.61,220.00,261.63,349.23]},   // F
  {root:65.41, arp:[261.63,329.63,392.00,523.25]},   // C
  {root:49.00, arp:[196.00,246.94,293.66,392.00]}    // G
];
var ARP_PAT=[0,1,2,3,2,1,2,3,0,1,2,3,2,3,2,1];      // 16 steps per bar
/* v9848 AAA pass 5 - fatigue variation WITHIN the house sound: a B-side
   progression (Am-Em-F-G, same voicing family) plays on alternate days,
   so a long collection grind is not the same four chords forever. The
   announcer chain is untouched (voice.js is a separate, locked system). */
var CHORDS_B=[
  {root:55.00, arp:[220.00,261.63,329.63,440.00]},   // Am
  {root:41.20, arp:[164.81,196.00,246.94,329.63]},   // Em
  {root:43.65, arp:[174.61,220.00,261.63,349.23]},   // F
  {root:49.00, arp:[196.00,246.94,293.66,392.00]}    // G
];
function dayAlt(){ try{ return Math.floor(Date.now()/86400000)%2===1; }catch(e){ return false; } }
/* v9903 SOUND PASS — THE CREDITS PIECE (GAP-04): a composed lead over
   the house progression — not another bed arrangement. Eight bars
   (Am–F–C–G twice), a singable line that climbs to the octave in bar 5
   and cadences home to A in bar 8; it plays ONLY on the credits
   surface, over the credits bed's own voicing (100 BPM, triangle,
   semi −5 rides along via the bed transpose). Events are
   [startStep, midiNote, lenSteps] on the 16-step bar grid; chord-tone
   construction means the line sits on the B-side progression too
   (bar 2/6: F tones over Em still resolve). Banked master rendered
   from this same table: marketing/sound-bank-2026-12-22/ (render-credits.js). */
var PIECE_LEAD=[
 [0,69,4],[4,72,4],[8,76,8],
 [16,77,4],[20,76,4],[24,72,8],
 [32,76,4],[36,79,4],[40,76,8],
 [48,74,4],[52,71,4],[56,67,8],
 [64,69,4],[68,72,4],[72,76,4],[76,81,4],
 [80,77,8],[88,76,8],
 [96,76,4],[100,74,4],[104,71,8],
 [112,69,16]
];
/* v5805 twelve original music beds/stings: one house progression,
   own tempo/transpose/arp/drums per surface. All synthesized for
   Spool Club, owned by Queston Safety Systems LLC. */
var BEDS={
 menu:{bpm:132,semi:0,arp:0,drums:1,wave:"square"},
 staging:{bpm:140,semi:3,arp:1,drums:1,wave:"square"},
 bracket:{bpm:144,semi:5,arp:2,drums:1,wave:"square"},
 garage:{bpm:112,semi:-2,arp:3,drums:0.6,wave:"triangle"},
 shop:{bpm:120,semi:7,arp:1,drums:0.7,wave:"triangle"},
 results:{bpm:126,semi:0,arp:2,drums:0.8,wave:"square"},
 attract:{bpm:136,semi:2,arp:0,drums:1,wave:"square"},
 orbital:{bpm:148,semi:10,arp:3,drums:0.9,wave:"sine"},
 daily:{bpm:118,semi:4,arp:1,drums:0.7,wave:"triangle"},
 king:{bpm:138,semi:-4,arp:2,drums:1,wave:"square"},
 monster:{bpm:142,semi:-7,arp:3,drums:1,wave:"sawtooth"},
 credits:{bpm:100,semi:-5,arp:3,drums:0.4,wave:"triangle"}
};
var ARP_PATS=[[0,1,2,3,2,1,2,3,0,1,2,3,2,3,2,1],
 [3,2,1,0,1,2,3,2,3,2,1,0,1,2,1,0],
 [0,0,2,3,0,0,2,3,1,1,3,2,1,1,3,2],
 [0,2,1,3,0,2,1,3,0,2,3,1,0,2,3,1]];
var bedName="menu";
function bed(){ return BEDS[bedName]||BEDS.menu; }
function stepDur(){ return 60/bed().bpm/4; }
function setBed(name){ if(BEDS[name]&&name!==bedName){ bedName=name; }
 return bedName; }

var BASS_PAT=[1,0,1,0,1,0,1,1,1,0,1,0,1,0,1,1];     // driving 8ths + push

function lowFx(){ return !!window.__spoolLowFx; }

/* v9848 AAA pass 5 - ONE master discipline: every bus in the game
   (music 0.90, sfx 1.00, voice 0.92) sits at a matched nominal into a
   -1 dB-class compressor ceiling, and ONE night law scales them all:
   spoolclub_night=1 multiplies every master by 0.55 (TV-at-night mode),
   applied live via the spool-night event from the hub toggle. */
function nightF(){ try{ return localStorage.getItem("spoolclub_night")==="1"?0.55:1; }catch(e){ return 1; } }
window.addEventListener("spool-night",function(){ if(master) master.gain.value=0.9*nightF(); });
function ensureCtx(){
  if(ctx) return ctx;
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!AC) return null;
  try{
    ctx=new AC();
    master=ctx.createGain(); master.gain.value=0.9*nightF();
    // gentle limiter-ish glue: compressor keeps music+engine from clipping
    var comp=ctx.createDynamicsCompressor();
    comp.threshold.value=-18; comp.ratio.value=6; comp.attack.value=0.003; comp.release.value=0.18;
    master.connect(comp); comp.connect(ctx.destination);
    musicGain=ctx.createGain(); musicGain.gain.value=MUSIC_VOL;
    musicGain.connect(master);
  }catch(e){ ctx=null; }
  return ctx;
}

function env(g,t,peak,dur){
  g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak,0.0002),t+0.01);
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
}
function osc(type,freq,t,dur,peak,dest,slideTo){
  var o=ctx.createOscillator(), g=ctx.createGain();
  o.type=type; o.frequency.setValueAtTime(freq,t);
  if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
  env(g,t,peak,dur);
  o.connect(g); g.connect(dest||musicGain);
  o.start(t); o.stop(t+dur+0.05);
  return o;
}
var noiseBuf=null;
function noise(t,dur,peak,filterType,freq,dest){
  if(!noiseBuf){
    noiseBuf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    var d=noiseBuf.getChannelData(0);
    for(var i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  }
  var src=ctx.createBufferSource(); src.buffer=noiseBuf; src.loop=true;
  var f=ctx.createBiquadFilter(); f.type=filterType; f.frequency.value=freq;
  var g=ctx.createGain(); env(g,t,peak,dur);
  src.connect(f); f.connect(g); g.connect(dest||musicGain);
  src.start(t); src.stop(t+dur+0.05);
}

// One 16th step of the loop. Voices: kick/hat/snare, bass, arp, pad (bar).
function scheduleStep(s,t){
  var bar=Math.floor(s/16)%4, st=s%16, ch=(dayAlt()?CHORDS_B:CHORDS)[bar], bd=bed(), tr=Math.pow(2,bd.semi/12), sd=stepDur();
  // drums
  if(bd.drums>0.5&&st%4===0) osc("sine",150,t,0.16,0.55*bd.drums,musicGain,42); // kick
  if(bd.drums>0.5&&(st===4||st===12)) noise(t,0.12,0.16*bd.drums,"bandpass",1800); // snare/clap
  if(st%2===0) noise(t,0.04,st%4===2?0.07:0.04,"highpass",7000);    // hats
  else if(!lowFx()) noise(t,0.03,0.025,"highpass",8000);            // 16th ghost hat
  // bass: saw through lowpass, octave bounce on the push steps
  if(BASS_PAT[st]){
    var bf=ch.root*2*tr*(st===7||st===15?2:1);
    var o=ctx.createOscillator(), f=ctx.createBiquadFilter(), g=ctx.createGain();
    o.type="sawtooth"; o.frequency.value=bf;
    f.type="lowpass"; f.frequency.setValueAtTime(900,t);
    f.frequency.exponentialRampToValueAtTime(240,t+sd*1.8); f.Q.value=6;
    env(g,t,0.34,sd*1.9);
    o.connect(f); f.connect(g); g.connect(musicGain);
    o.start(t); o.stop(t+sd*2);
  }
  // arp: chiptune square lead, quiet enough to sit behind the engine
  var af=ch.arp[ARP_PATS[bd.arp][st]]*tr;
  osc(bd.wave,af,t,sd*0.95,0.075);
  // the credits piece: composed lead, credits surface only (GAP-04)
  if(bedName==="credits"){
    for(var pi=0;pi<PIECE_LEAD.length;pi++){ var ev=PIECE_LEAD[pi];
      if(ev[0]===s){ var mf=440*Math.pow(2,(ev[1]-69)/12)*tr, md=ev[2]*sd*0.94;
        osc("triangle",mf,t,md,0.115);
        osc("sine",mf/2,t,md,0.05);
      }
    }
  }
  if(!lowFx()&&st%4===2) osc(bd.wave,af*2,t,sd*0.9,0.028); // sparkle octave
  // pad: detuned saws on bar start (skipped on lowfx)
  if(st===0&&!lowFx()){
    ch.arp.slice(0,3).forEach(function(pf,i){
      var o=ctx.createOscillator(), f=ctx.createBiquadFilter(), g=ctx.createGain();
      o.type="sawtooth"; o.frequency.value=pf*tr; o.detune.value=i%2?7:-7;
      f.type="lowpass"; f.frequency.value=1100;
      g.gain.setValueAtTime(0.0001,t);
      g.gain.exponentialRampToValueAtTime(0.035,t+0.4);
      g.gain.exponentialRampToValueAtTime(0.0001,t+sd*16);
      o.connect(f); f.connect(g); g.connect(musicGain);
      o.start(t); o.stop(t+sd*16+0.05);
    });
  }
}
function scheduler(){
  if(!playing||!ctx) return;
  if(nextTime<ctx.currentTime-0.25) nextTime=ctx.currentTime+0.06; // v186 no catch-up burst after suspend
  var ahead=lowFx()?0.18:0.12;
  while(nextTime<ctx.currentTime+ahead){
    if(!silenced()) scheduleStep(step,nextTime);
    step=(step+1)%(bedName==="credits"?128:64); nextTime+=stepDur();
  }
}
function resumeCtx(){
  if(!ctx) return;
  if(ctx.state==="suspended"||ctx.state==="interrupted"){
    try{ var p=ctx.resume(); if(p&&p.catch)p.catch(function(){}); }catch(e){}
  }
}
function startMusic(){
  if(playing||!unlocked||silenced()) return;
  if(!ensureCtx()) return;
  resumeCtx();
  playing=true; step=0; nextTime=ctx.currentTime+0.06;
  clearInterval(schedTimer);
  schedTimer=setInterval(scheduler,lowFx()?50:25);
  scheduler();
}
function stopMusic(){
  playing=false; clearInterval(schedTimer); schedTimer=0;
}
// Duck under engine/shift/nitrous: dip fast, recover over ~0.9s.
function duck(ms){
  if(!ctx||!musicGain) return;
  var t=ctx.currentTime, hold=(ms||700)/1000;
  duckUntil=Math.max(duckUntil,t+hold);
  try{
    musicGain.gain.cancelScheduledValues(t);
    musicGain.gain.setTargetAtTime(DUCK_VOL,t,0.03);
    musicGain.gain.setTargetAtTime(MUSIC_VOL,duckUntil,0.35);
  }catch(e){}
}

// --- attract exhibition cues (only after unlock; silent before) ---
// race-clock seconds -> real seconds via scale, mirroring attract.js timing:
// tree ambers at 0.3/0.6/0.9, green 1.2, nitrous window rt 2.6-3.5.
function attractCue(info){
  if(!unlocked||silenced()||!ensureCtx()) return false;
  resumeCtx();
  var scale=(info&&info.scale)||1;
  var t0=ctx.currentTime+0.05;
  var at=function(raceClock){ return t0+raceClock/scale; };
  duck(2600);
  [0.3,0.6,0.9].forEach(function(tc){ osc("square",440,at(tc),0.12,0.10,master); });
  osc("square",880,at(1.2),0.35,0.14,master);                        // green
  // launch: twin-engine rev sweep
  osc("sawtooth",70,at(1.2),1.1/scale+0.4,0.10,master,320);
  osc("sawtooth",52,at(1.2),1.1/scale+0.4,0.08,master,240);
  noise(at(1.2),0.5,0.06,"bandpass",600,master);                     // tire bite
  // nitrous whoosh in the window
  noise(at(1.2+2.6),0.55,0.09,"highpass",3000,master);
  // finish sting at the winner's ET
  var et=Math.min((info&&info.etA)||9,(info&&info.etB)||9);
  var ft=at(1.2+et);
  osc("square",659,ft,0.14,0.09,master);
  osc("square",880,ft+0.13,0.28,0.09,master);
  noise(ft,1.0,0.05,"bandpass",800,master);                          // crowd swell
  return true;
}

// --- unlock on first interaction (autoplay policy) ---
// v186: CAPTURE phase on window — runs before the attract overlay's
// capture stopPropagation, so TAP TO RACE / any key / panel press all
// unlock. Retryable: every gesture re-resumes until ctx is running
// (a rejected resume no longer bricks sound for the session).
var revved=false;
function unlock(){
  var first=!unlocked;
  unlocked=true;
  ensureCtx(); resumeCtx();
  try{ if(window.__spoolSfx&&window.__spoolSfx.unlock) window.__spoolSfx.unlock(); }catch(e){}
  try{ if(window.__spoolRaceAudio&&window.__spoolRaceAudio.unlock) window.__spoolRaceAudio.unlock(); }catch(e){}
  startMusic();
  paintBtn();
  // Audible proof on the attract tap: one engine rev + coin, once.
  if(first&&!revved&&ctx&&!silenced()){
    var at=document.getElementById("attract");
    if(at&&at.style.display==="block"){
      revved=true;
      var t=ctx.currentTime+0.02;
      osc("sawtooth",70,t,0.42,0.13,master,340);
      osc("square",1318,t+0.30,0.09,0.05,master);
      osc("square",1760,t+0.39,0.16,0.05,master);
    }
  }
}
["pointerdown","touchstart","mousedown","keydown","click"].forEach(function(ev){
  window.addEventListener(ev,unlock,{passive:true,capture:true});
});
window.__spoolUnlockAudio=unlock;
document.addEventListener("visibilitychange",function(){
  if(document.hidden){ stopMusic(); if(ctx&&ctx.state==="running") ctx.suspend(); }
  else if(unlocked){ resumeCtx(); startMusic(); }
});

// --- music toggle button, beside the existing sound mute ---
var btn=null;
function paintBtn(){
  if(!btn) return;
  btn.textContent=musicMuted?"🎵 Music: Off":"🎵 Music: On";
  btn.setAttribute("aria-pressed",musicMuted?"false":"true");
}
function addBtn(){
  var mute=document.getElementById("mute-btn");
  if(!mute||document.getElementById("music-btn")) return;
  btn=document.createElement("button");
  btn.id="music-btn"; btn.type="button";
  btn.style.cssText="background:none;color:var(--mut);font-size:13px;min-height:44px;padding:4px 8px";
  btn.addEventListener("click",function(){
    musicMuted=!musicMuted;
    try{ localStorage.setItem(MUSIC_KEY,JSON.stringify(musicMuted)); }catch(e){}
    paintBtn();
    if(musicMuted) stopMusic(); else unlock();
  });
  var st=document.createElement("style"); st.textContent="body.race-live #music-btn,body.race-running #music-btn,body.race-fs #music-btn,body.race-live #night-btn,body.race-running #night-btn,body.race-fs #night-btn,body.race-live #mute-btn,body.race-running #mute-btn,body.race-fs #mute-btn{display:none!important} /* v4989 header sound chrome never over staging/pass/fs */"; document.head.appendChild(st);
  mute.parentNode.insertBefore(btn,mute);
  paintBtn();
  // v9848 night toggle: one law, three buses (music/sfx/voice listen)
  if(!document.getElementById("night-btn")){
    var nb=document.createElement("button");
    nb.id="night-btn"; nb.type="button";
    nb.style.cssText="background:none;color:var(--mut);font-size:13px;min-height:44px;padding:4px 8px";
    var paintNight=function(){ var on=false; try{ on=localStorage.getItem("spoolclub_night")==="1"; }catch(e){} nb.textContent=on?"\u{1F319} Night: On":"\u{1F319} Night: Off"; nb.setAttribute("aria-pressed",on?"true":"false"); };
    nb.addEventListener("click",function(){ var on=false; try{ on=localStorage.getItem("spoolclub_night")==="1"; localStorage.setItem("spoolclub_night",on?"0":"1"); }catch(e){} window.dispatchEvent(new Event("spool-night")); paintNight(); });
    mute.parentNode.insertBefore(nb,mute);
    paintNight();
  }
  // global mute also silences music live
  mute.addEventListener("click",function(){
    setTimeout(function(){ if(globalMuted()) stopMusic(); else unlock(); },0);
  });
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",addBtn);
else addBtn();

/* v5805 bed follows surface; race/result classes outrank screen,
   king/monster/orbital set explicitly by game code via setBed */
function bedForSurface(){
 var b=document.body; if(!b) return;
 if(b.classList.contains("race-result")){ setBed("results"); return; }
 if(b.classList.contains("race-live")){ if(bedName!=="king"&&bedName!=="monster"&&bedName!=="orbital") setBed("staging"); return; }
 var scr=b.getAttribute("data-arcade-screen")||"home";
 setBed({home:"menu",pink:"bracket",drop:"daily",games:"staging",
  garage:"garage",clubhouse:"credits",shop:"shop"}[scr]||"menu");
}
if(window.MutationObserver&&document.body)
 bedForSurface(); new MutationObserver(bedForSurface).observe(document.body,
  {attributes:true,attributeFilter:["class","data-arcade-screen"]});
window.__spoolMusic={
  version:5805, setBed:setBed, beds:Object.keys(BEDS),
  piece:{name:"Credits Piece",bars:8,events:PIECE_LEAD.length,surface:"credits"},
  bed:function(){ return bedName; }, unlock:unlock, duck:duck, attractCue:attractCue,
  start:startMusic, stop:stopMusic,
  state:function(){ return {unlocked:unlocked,playing:playing,musicMuted:musicMuted,
    globalMuted:globalMuted(),ctxState:ctx?ctx.state:"none",
    musicVol:MUSIC_VOL,duckVol:DUCK_VOL,bpm:bed().bpm,bed:bedName}; }
};
})();
