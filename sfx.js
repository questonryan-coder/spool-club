// Spool Club v186 — full synthesized sound pack. 100% original WebAudio,
// no samples. Autoplay-compliant: context is created/resumed only inside
// calls that originate from user interaction or an already-unlocked race.
// Respects the global mute (spoolclub_muted) on every cue. Writes nothing.
(function(){
"use strict";
var ctx=null, master=null, noiseBuf=null, heartTimer=0, lastClick=0, lastSpool=0, lastSting={};
/* v9848 AAA pass 5 - one master discipline (see music.js): sfx nominal
   is 1.00 like the other buses (was 1.28, the drift outlier); the
   compressor still guards clipping, and night mode scales all buses. */
function nightF(){ try{ return localStorage.getItem("spoolclub_night")==="1"?0.55:1; }catch(e){ return 1; } }
window.addEventListener("spool-night",function(){ if(master) master.gain.value=1.00*nightF(); });
var bed=null; /* strip engine bed state (stripBedStart/Stop) */
/* ===== v9866 THE SOUNDS PASS — the track bus. Every furniture voice
   (cone knock, wall scrape, floodlight hum, marker rattle, board
   relay) feeds ONE bus into the existing master; the params come from
   tracksfx.js (SpoolTrackSfx), never from constants here. A 140 ms
   mix poller ducks the bus to 0.32 under the announcer (the voice
   outranks furniture), forces silence while muted, and runs the two
   dead-man switches: a voice whose factor stops being re-asserted
   kills itself — the hum after 650 ms, the scrape after 1500 ms at
   zero gain. The poller starts no voice; humSet/scrapeSet are the
   only doors. (Ship-night reconstruction note: the original bus block
   was lost with the Dec 20 VM restart before it was ever committed;
   this block is rebuilt to the build report's spec and re-verified
   end to end — diag, survival, demo — in the v9866 ship record.) */
var trkBus=null, trkDuck=1;
var trkLast={knocks:0,lastKnockMph:0,rattles:0,clicks:0,hum:0,scrapeGain:0,scrapeHz:0};
var scrapeV=null, scrapeIdleAt=0, humV=null, humLastSet=0;
function TSX(){ try{ return window.SpoolTrackSfx||null; }catch(e){ return null; } }
function trkEnsure(){
 if(!ensure()) return null;
 if(!trkBus){ trkBus=ctx.createGain(); trkBus.gain.value=muted()?0:trkDuck; trkBus.connect(master); }
 return trkBus;
}
function trkBuf(){
 if(!noiseBuf){ noiseBuf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate); var d=noiseBuf.getChannelData(0); for(var i=0;i<d.length;i++) d[i]=Math.random()*2-1; }
 return noiseBuf;
}
function trkTone(type,f0,f1,dur,peak,delay){
 if(!trkEnsure()) return false;
 var t=ctx.currentTime+(delay||0);
 var o=ctx.createOscillator(), g=ctx.createGain();
 o.type=type; o.frequency.setValueAtTime(Math.max(1,f0),t);
 if(f1&&f1!==f0) o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+dur);
 env(g,t,peak||0.08,dur);
 o.connect(g); g.connect(trkBus); o.start(t); o.stop(t+dur+0.05);
 return true;
}
function trkNoise(dur,peak,ftype,f0,f1,delay,q){
 if(!trkEnsure()) return false;
 var t=ctx.currentTime+(delay||0);
 var src=ctx.createBufferSource(); src.buffer=trkBuf(); src.loop=true;
 var f=ctx.createBiquadFilter(); f.type=ftype; f.Q.value=q||0.9;
 f.frequency.setValueAtTime(f0,t);
 if(f1&&f1!==f0) f.frequency.exponentialRampToValueAtTime(f1,t+dur);
 var g=ctx.createGain(); env(g,t,peak,dur,0.02);
 src.connect(f); f.connect(g); g.connect(trkBus);
 src.start(t); src.stop(t+dur+0.05);
 return true;
}
function scrapeStart(){
 if(scrapeV) return;
 if(!trkEnsure()) return;
 var src=ctx.createBufferSource(); src.buffer=trkBuf(); src.loop=true;
 var f=ctx.createBiquadFilter(); f.type="bandpass"; f.frequency.value=900; f.Q.value=1.1;
 var g=ctx.createGain(); g.gain.value=0;
 src.connect(f); f.connect(g); g.connect(trkBus);
 try{ src.start(); }catch(e){}
 scrapeV={src:src,f:f,g:g};
}
function scrapeStop(){
 if(!scrapeV) return;
 try{ scrapeV.src.stop(); }catch(e){}
 try{ scrapeV.src.disconnect(); scrapeV.g.disconnect(); }catch(e){}
 scrapeV=null; scrapeIdleAt=0;
}
function humStart(partials){
 if(humV) return;
 if(!trkEnsure()) return;
 var g=ctx.createGain(); g.gain.value=0; g.connect(trkBus);
 var oscs=[];
 (partials||[[120,1]]).forEach(function(p){
  var o=ctx.createOscillator(), og=ctx.createGain();
  o.type="sine"; o.frequency.value=p[0]; og.gain.value=p[1];
  o.connect(og); og.connect(g);
  try{ o.start(); }catch(e){}
  oscs.push(o);
 });
 humV={g:g,oscs:oscs};
}
function humStop(){
 if(!humV) return;
 humV.oscs.forEach(function(o){ try{ o.stop(); }catch(e){} try{ o.disconnect(); }catch(e){} });
 try{ humV.g.disconnect(); }catch(e){}
 humV=null;
}
setInterval(function(){
 try{
  var playing=false;
  try{ playing=!!(window.__spoolVoice&&window.__spoolVoice.nowPlaying&&window.__spoolVoice.nowPlaying()); }catch(e){}
  trkDuck=playing?0.32:1;
  if(trkBus&&ctx){ try{ trkBus.gain.setTargetAtTime(muted()?0:trkDuck,ctx.currentTime,0.05); }catch(e){} }
  if(humV&&performance.now()-humLastSet>650) humStop();
  if(scrapeV&&scrapeIdleAt&&performance.now()-scrapeIdleAt>1500) scrapeStop();
 }catch(e){}
},140);
function muted(){ try{ return !!JSON.parse(localStorage.getItem("spoolclub_muted")||"false"); }catch(e){ return false; } }
function ensure(){
 if(muted()) return null;
 if(!ctx){
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!AC) return null;
  try{
   ctx=new AC();
   master=ctx.createGain(); master.gain.value=1.00*nightF() /* v9848 unified master (was 1.28 arcade-loud, the three-master drift outlier) */;
   var comp=ctx.createDynamicsCompressor();
   comp.threshold.value=-12; comp.ratio.value=6; comp.attack.value=0.003; comp.release.value=0.16;
   master.connect(comp); comp.connect(ctx.destination);
  }catch(e){ ctx=null; return null; }
 }
 if(ctx.state==="suspended"||ctx.state==="interrupted"){ try{ var p=ctx.resume(); if(p&&p.catch)p.catch(function(){}); }catch(e){} }
 return ctx;
}
function env(g,t,peak,dur,att){
 g.gain.setValueAtTime(0.0001,t);
 g.gain.exponentialRampToValueAtTime(Math.max(peak,0.0002),t+(att||0.012));
 g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
}
function tone(type,f0,f1,dur,peak,delay){
 var c=ensure(); if(!c) return false;
 var t=c.currentTime+(delay||0);
 var o=c.createOscillator(), g=c.createGain();
 o.type=type; o.frequency.setValueAtTime(Math.max(1,f0),t);
 if(f1&&f1!==f0) o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+dur);
 env(g,t,peak||0.08,dur);
 o.connect(g); g.connect(master); o.start(t); o.stop(t+dur+0.05);
 return true;
}
function noise(dur,peak,ftype,f0,f1,delay,q){
 var c=ensure(); if(!c) return false;
 if(!noiseBuf){
  noiseBuf=c.createBuffer(1,c.sampleRate,c.sampleRate);
  var d=noiseBuf.getChannelData(0);
  for(var i=0;i<d.length;i++) d[i]=Math.random()*2-1;
 }
 var t=c.currentTime+(delay||0);
 var src=c.createBufferSource(); src.buffer=noiseBuf; src.loop=true;
 var f=c.createBiquadFilter(); f.type=ftype; f.Q.value=q||0.9;
 f.frequency.setValueAtTime(f0,t);
 if(f1&&f1!==f0) f.frequency.exponentialRampToValueAtTime(f1,t+dur);
 var g=c.createGain(); env(g,t,peak,dur,0.02);
 src.connect(f); f.connect(g); g.connect(master);
 src.start(t); src.stop(t+dur+0.05);
 return true;
}
/* one far-off rev for the strip bed: a family voice at distance —
   short, quiet, fixed random pan, no doppler sweep */
function bedRev(family,vol){
 if(!ctx||!master||muted()) return false;
 var F={"i4":[110,4],"flat4":[98,4],"i5":[104,5],"i6":[92,6],"flat6":[87,6],
  "v6":[82,6],"v8":[65,8],"v10":[73,10],"v12":[78,12],"rotary":[147,6],
  "monster":[49,8],"orbital":[55,12]};
 var f=F[family]||F.v8, base=f[0]*1.15, t=ctx.currentTime+0.02, D=1.5+Math.random()*0.9;
 var out=ctx.createGain(); out.gain.value=0.5+0.5*(vol||0.7);
 if(ctx.createStereoPanner){ var pn=ctx.createStereoPanner(); pn.pan.value=-0.7+Math.random()*1.4; out.connect(pn); pn.connect(master); } else out.connect(master);
 var g=ctx.createGain(), peak=0.085*(vol||0.7);
 g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(peak,t+D*0.35); g.gain.exponentialRampToValueAtTime(0.0001,t+D);
 g.connect(out);
 function osc(type,f0,f1,lv){
  var o=ctx.createOscillator(), og=ctx.createGain();
  o.type=type; o.frequency.setValueAtTime(Math.max(1,f0),t); o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+D*0.8);
  og.gain.value=lv; o.connect(og); og.connect(g); o.start(t); o.stop(t+D+0.05);
 }
 osc("sawtooth",base*0.9,base*3.0,0.5);
 osc("square",base*0.45,base*1.5,0.3);
 if(noiseBuf){
  var ns=ctx.createBufferSource(); ns.buffer=noiseBuf; ns.loop=true;
  var nf=ctx.createBiquadFilter(); nf.type="bandpass"; nf.Q.value=1.1;
  nf.frequency.setValueAtTime(500,t); nf.frequency.exponentialRampToValueAtTime(1900,t+D*0.5); nf.frequency.exponentialRampToValueAtTime(700,t+D);
  var ng=ctx.createGain(); ng.gain.value=0.14;
  ns.connect(nf); nf.connect(ng); ng.connect(g); ns.start(t); ns.stop(t+D+0.05);
 }
 return true;
}
var S={
 version:5805,
 unlock:function(){ var c=ensure(); if(c) S.grooveLoad(); return c?c.state:"none"; },
 // menu click: short filtered tick, throttled so mash-clicks stay classy
 click:function(){
  var now=Date.now(); if(now-lastClick<60) return false; lastClick=now;
  return tone("square",1250,900,0.045,0.028)&&noise(0.03,0.015,"highpass",4000,4000,0);
 },
 coin:function(){ return tone("square",1318,1318,0.09,0.05)&&tone("square",1760,1760,0.18,0.05,0.09)&&tone("sine",2637,2637,0.22,0.025,0.09); },
 fanfare:function(){ /* v224 was duplicate unlock: every gesture played arpeggio */
  var ok=tone("square",523,523,0.12,0.055);
  tone("square",659,659,0.12,0.055,0.11); tone("square",784,784,0.14,0.055,0.22);
  tone("square",1046,1046,0.34,0.06,0.34); tone("sine",1568,2093,0.4,0.03,0.34);
  noise(0.5,0.03,"bandpass",2400,4200,0.3,2);
  return ok;
 },
 // burnout screech: pitch climbs with tire heat; sticky chirp in the zone
 burnout:function(heat){
  var h=Math.max(0,Math.min(110,heat||45));
  if(S.trackSurface()==="WET") return S.wetBurnout(h);
  var ok=noise(0.34,0.055,"bandpass",700+h*14,1100+h*18,0,7);
  tone("sawtooth",420+h*7,640+h*9,0.3,0.018);
  return ok;
 },
 sticky:function(){ return tone("sine",1900,2600,0.14,0.05)&&noise(0.12,0.04,"bandpass",3200,2400,0,4); },
 /* v9903 SOUND PASS (Dec 22, 2026) — WET-surface tire voice (GAP-01,
    open since the Dec 16 audit). State input = the day's track surface:
    window.trackToday, set by the same code that rules grip and the
    launch zone (TRACK_TXT) — one state, one truth (Effects Law,
    Mechanical Truth). Wet rubber does not screech: it sprays, sizzles
    on the water film, and the screech survives only drowned, at a
    third of its dry voice. Dry/PREPPED paths are byte-unchanged. */
 trackSurface:function(){
  try{ var t=window.trackToday; return (t==="WET"||t==="PREPPED"||t==="DRY")?t:"DRY"; }catch(e){ return "DRY"; }
 },
 wetBurnout:function(heat){
  var h=Math.max(0,Math.min(110,heat||45));
  var ok=noise(0.38,0.06,"bandpass",500+h*6,850+h*8,0,1.2);
  noise(0.3,0.035,"highpass",3800,5200,0.03);
  tone("sawtooth",300+h*4,430+h*5,0.3,0.008);
  for(var i=0;i<3;i++) noise(0.03,0.026,"bandpass",2300+i*450,1900,0.05+i*0.09,6);
  return ok;
 },
 wetSpin:function(){
  var ok=noise(0.5,0.06,"bandpass",900,1500,0,1.4);
  noise(0.4,0.03,"highpass",3600,4800,0.02);
  return ok;
 },
 smokeOut:function(){ return noise(0.7,0.07,"lowpass",900,300,0,0.7)&&tone("sawtooth",300,120,0.5,0.04); },
 perfectShift:function(streak){
  var s=Math.min(6,streak||1), base=1180*Math.pow(1.059,s-1);
  var ok=tone("sine",base,base*1.335,0.16,0.06);
  tone("sine",base*2,base*2.67,0.12,0.022);
  if(s>=3) tone("square",base*1.5,base*2,0.2,0.03,0.07);
  return ok;
 },
 missedShift:function(kind){
  if(kind==="REDLINE"){ noise(0.28,0.06,"bandpass",900,500,0,3); return tone("sawtooth",520,180,0.3,0.055); }
  noise(0.22,0.05,"bandpass",650,420,0,4);   // gear grind
  return tone("square",240,150,0.24,0.045);
 },
 // photo-finish heartbeat: lub-dub loop until stopped
 heartbeatStart:function(){
  if(heartTimer||muted()) return false;
  var beat=function(){ tone("sine",72,44,0.16,0.30); tone("sine",64,40,0.13,0.20,0.19); };
  beat(); heartTimer=setInterval(beat,720);
  return true;
 },
 heartbeatStop:function(){ if(heartTimer){ clearInterval(heartTimer); heartTimer=0; } },
 win:function(){
  var ok=tone("square",523,523,0.12,0.055);
  tone("square",659,659,0.12,0.055,0.11); tone("square",784,1046,0.32,0.06,0.22);
  noise(1.1,0.045,"bandpass",800,1200,0.15,0.6);   // crowd under the sting
  return ok;
 },
 lose:function(){
  var ok=tone("sine",330,262,0.22,0.06);
  tone("sine",262,185,0.4,0.06,0.2);
  noise(0.8,0.025,"bandpass",600,420,0.1,0.6);
  return ok;
 },
 // crowd swell, intensity 0..1 (close races / splits)
 crowdSwell:function(intensity){
  var i=Math.max(0.15,Math.min(1,intensity||0.5));
  return noise(1.6,0.035+0.075*i,"bandpass",650+350*i,950+400*i,0,0.55);
 },
 // crowd chant: rhythmic clap pulses under a swell (v232)
 crowdChant:function(intensity){
  var i=Math.max(0.2,Math.min(1,intensity||0.7)), ok=false;
  for(var k=0;k<6;k++){ ok=noise(0.09,0.05+0.05*i,"bandpass",1100,1500,k*0.34,2.2)||ok;
   tone("square",392,392,0.1,0.018+0.02*i,k*0.34); }
  noise(2.2,0.03+0.05*i,"bandpass",700,1100,0,0.55);
  return ok;
 },
 // turbo spool whistle: pitch tracks revs, throttled
 turboSpool:function(pct){
  var now=Date.now(); if(now-lastSpool<240) return false; lastSpool=now;
  var p=Math.max(0,Math.min(100,pct||0));
  return tone("sine",900+p*22,1500+p*30,0.26,0.016+0.00025*p)&&
         noise(0.22,0.012,"bandpass",2600+p*30,3400+p*36,0,5);
 },

 // crew sting: 4-beat DJ-energy motif at the rival theme BPM,
 // throttled per crew member so staging repaints never spam it
 crewSting:function(bpm,nick){
  var now=Date.now(), key=String(nick||"crew");
  if(lastSting[key]&&now-lastSting[key]<9000) return false;
  lastSting[key]=now;
  var beat=60/Math.max(80,Math.min(160,bpm||120)), ok=false;
  /* v5781 six distinct crew motifs: own scale+rhythm per rival, original */
  var MOTIF={"VESPER":[220,[1,1.189,1.498,2,1.498]],"COPPER":[165,[1,1,1.335,1.5]],
   "STATIC":[262,[1,1.414,1.189,2,1.414,2.378]],"MARROW":[147,[1,1.189,1,0.891]],
   "JUNIPER":[196,[1,1.26,1.498,1.26,2]],"OCTANE-9":[233,[1,1.5,1.335,2,2.67]]};
  var mo=MOTIF[key]||[196,[1,1.5,2,3]], base=mo[0];
  mo[1].forEach(function(m,i){ ok=tone(i%2?"triangle":"square",base*m,base*m,beat*.42,0.045,i*beat*0.75)||ok;
   noise(0.05,0.03,"highpass",5000,5000,i*beat*0.75); });
  tone("sine",base/2,base/2,beat*1.6,0.09,0);
  return ok;
 },
/* v5781 sound-library expansion toward 180-240 distinct sounds:
    every cue synthesized/original, pitch/filter variants multiply count */
 select:function(){ return tone("square",980,1240,0.06,0.03); },
 back:function(){ return tone("square",760,520,0.07,0.03); },
 confirm:function(){ return tone("square",784,784,0.08,0.04)&&tone("square",1175,1175,0.14,0.04,0.08); },
 deny:function(){ return tone("square",220,185,0.14,0.045)&&tone("square",185,147,0.18,0.04,0.13); },
 countdownTick:function(n){ var f=660+(3-Math.max(0,Math.min(3,n||0)))*110; return tone("square",f,f,0.07,0.04); },
 continueTick:function(){ return tone("sine",1046,1046,0.06,0.035); },
 letterTick:function(){ return tone("square",1320,1320,0.04,0.028); },
 initialsSave:function(){ var ok=tone("square",659,659,0.1,0.045); tone("square",880,880,0.1,0.045,0.1); tone("square",1318,1568,0.26,0.05,0.2); return ok; },
 trophy:function(){ var ok=tone("triangle",523,523,0.16,0.06); [659,784,1046,1318].forEach(function(f,i){tone("triangle",f,f,0.22,0.055,0.14*(i+1));}); noise(0.9,0.04,"bandpass",1600,2600,0.4,1.2); return ok; },
 record:function(){ var ok=tone("sine",880,1760,0.34,0.05); tone("square",1318,2093,0.3,0.035,0.12); return ok; },
 closeFinish:function(){ return noise(1.3,0.09,"bandpass",900,1500,0,0.6)&&tone("sine",98,65,0.3,0.22,0.1); },
 doorToDoor:function(){ var ok=noise(1.8,0.08,"bandpass",750,1250,0,0.55); for(var k=0;k<4;k++)noise(0.08,0.05,"bandpass",1300,1700,0.2+k*0.34,2); return ok; },
 splitCall:function(){ return tone("square",1175,1175,0.06,0.03)&&tone("square",1568,1568,0.09,0.03,0.07); },
 launchPerfect:function(){ var ok=tone("sine",784,1568,0.22,0.055); noise(0.5,0.06,"bandpass",900,1800,0,1); tone("square",1568,2093,0.18,0.035,0.1); return ok; },
 launchSleepy:function(){ return tone("sine",392,330,0.3,0.045)&&noise(0.5,0.03,"bandpass",500,700,0.1,0.7); },
 foul:function(){ var ok=tone("sawtooth",196,98,0.5,0.07); tone("square",147,98,0.5,0.05,0.05); noise(0.7,0.04,"bandpass",600,400,0.1,0.6); return ok; },
 burnoutPerfect:function(){ return tone("sine",1568,2093,0.16,0.05)&&noise(0.3,0.045,"bandpass",2800,3600,0,3); },
 nitrousPerfect:function(){ var ok=noise(0.6,0.09,"highpass",2600,5200,0,1); tone("sine",1175,2349,0.4,0.04); return ok; },
 nitrousRough:function(){ var ok=tone("sawtooth",220,90,0.16,0.05); tone("sawtooth",180,80,0.14,0.045,0.17); noise(0.3,0.04,"lowpass",700,300,0,0.8); return ok; },
 orbitalFlyby:function(){ var ok=noise(1.1,0.05,"bandpass",500,2400,0,2.4); tone("sine",392,1175,1.0,0.025); return ok; },
 orbitalCatch:function(){ var ok=tone("sine",523,1046,0.4,0.05); [784,1046,1568,2093].forEach(function(f,i){tone("square",f,f,0.2,0.045,0.16+i*0.13);}); noise(1.2,0.05,"bandpass",1200,2400,0.3,1); return ok; },
 barrelRoll:function(){ var ok=tone("sine",440,1320,0.55,0.045); tone("sine",660,1760,0.55,0.03,0.08); noise(0.7,0.05,"bandpass",800,2200,0,1.6); return ok; },
 thruster:function(){ var ok=noise(0.8,0.1,"lowpass",400,1600,0,0.8); tone("sawtooth",65,196,0.7,0.06); return ok; },
 /* v9939: the Orbital Roadster's cold-gas thruster — a high-pressure
    pneumatic hiss (shaped white noise, sharp high-pass + a resonant
    sweep), fired as an EVENT by attract.js on the roll's jet-bite and
    jet-arrest frames. Never a loop; attract only — race physics has
    no thruster event. */
 coldGasHiss:function(){ var a=noise(0.34,0.13,"highpass",3000,4300,0,0.7); var b=noise(0.30,0.10,"bandpass",5400,2300,0.02,6); return a||b; },
 stageUp:function(){ var ok=tone("square",587,587,0.1,0.045); tone("square",880,880,0.1,0.045,0.1); tone("square",1175,1175,0.22,0.05,0.2); return ok; },
 bracketWin:function(){ var ok=tone("square",659,659,0.12,0.05); [880,1046,1318].forEach(function(f,i){tone("square",f,f,0.18,0.05,0.12*(i+1));}); noise(1.4,0.06,"bandpass",800,1400,0.2,0.6); return ok; },
 bracketLose:function(){ var ok=tone("sine",440,349,0.24,0.055); tone("sine",349,262,0.42,0.055,0.22); return ok; },
 dailyDrop:function(){ var ok=tone("sine",1046,1568,0.24,0.045); tone("square",1568,2093,0.2,0.03,0.14); return ok; },
 garageCollect:function(){ var ok=tone("square",784,784,0.09,0.045); tone("square",1046,1046,0.09,0.045,0.09); tone("sine",1568,1568,0.24,0.04,0.18); return ok; },
 shopBuy:function(){ return tone("square",1318,1318,0.07,0.045)&&tone("square",1760,1760,0.16,0.045,0.07)&&noise(0.2,0.02,"highpass",6000,6000,0.05); },
 errorBuzz:function(){ return tone("square",160,160,0.12,0.05)&&tone("square",160,160,0.12,0.05,0.16); },
 treeAmber:function(){ return tone("sine",440,440,0.09,0.09); },
 treeGreen:function(){ return tone("sine",880,880,0.16,0.11)&&tone("sine",1760,1760,0.12,0.03); },
 treeRed:function(){ return tone("sawtooth",220,110,0.4,0.07); },
 shiftGood:function(){ return tone("sine",1046,1397,0.12,0.045); },
 shiftEarly:function(){ return tone("square",587,494,0.14,0.04); },
 shiftLate:function(){ return noise(0.18,0.05,"bandpass",800,500,0,3)&&tone("sawtooth",440,220,0.18,0.04); },
 wheelspin:function(){ if(S.trackSurface()==="WET") return S.wetSpin(); return noise(0.55,0.065,"bandpass",1400,2200,0,5); },
 bogged:function(){ return tone("sawtooth",180,90,0.45,0.055)&&noise(0.4,0.03,"lowpass",500,250,0,0.8); },
 photoFinish:function(){ var ok=tone("sine",72,44,0.16,0.3); tone("sine",64,40,0.13,0.2,0.19); noise(1.0,0.07,"bandpass",850,1400,0.35,0.6); return ok; },
 crowdOoh:function(){ return noise(0.9,0.055,"bandpass",700,520,0,0.7); },
 crowdGasp:function(){ return noise(0.35,0.06,"bandpass",1100,700,0,1.1); },
 /* v9903 SOUND PASS — per-machine timbre seed (GAP-06, the Gran Turismo
    gap): a deterministic FNV-1a hash of the car's own id picks small
    timbre perturbations — base detune 0.970–1.030, sub-partial balance
    0.85–1.15, noise-band center 0.88–1.12. The seed perturbs TIMBRE
    only: family and hp (the state inputs) are never touched, so
    Mechanical Truth holds — siblings differ the way real siblings do,
    by build, not by song. No seedKey = the family's plain voice. */
 seedOf:function(key){
  if(!key) return null;
  var h=2166136261, s=String(key);
  for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); }
  h>>>=0;
  return {det:0.97+((h%1000)/1000)*0.06, part:0.85+(((h>>>10)%1000)/1000)*0.30, band:0.88+(((h>>>20)%1000)/1000)*0.24};
 },
 /* machine signature by engine family: 21 families cover all 96 machines,
    hp pitches the rev so each machine still sounds like itself */
 machineSig:function(family,hp,seedKey){
  var F={"i4":[110,4],"flat4":[98,4],"i5":[104,5],"i6":[92,6],"flat6":[87,6],
   "v6":[82,6],"v8":[65,8],"v10":[73,10],"v12":[78,12],"w12":[59,12],"rotary":[147,6],
   "monster":[49,8],"orbital":[55,12],"fan":[392,0],"jet":[196,0],"rocket":[98,0],
   "maglev":[55,0],"topfuel":[41,8],"bike":[165,4],"kart":[220,1],"rig":[44,8],"formula":[123,6]};
  var f=F[family]||F.v8, base=f[0]*(1+Math.min(1200,hp||400)/6000), ok=false;
  var seed=S.seedOf(seedKey); if(seed) base*=seed.det;
  var sPart=seed?seed.part:1, sBand=seed?seed.band:1;
  if(f[1]===0){ /* v9843 thrust/fan voices: a jet, a fan pod, a rocket and a
     maglev have no firing order — turbine whine + thrust noise, never the
     saw/square firing stack (same law the EV voice set in v9842) */
   if(family==="fan"){ ok=tone("sine",base,base*2.6,0.6,0.045)||ok;
    tone("sine",base*2.02,base*5.3,0.6,0.02,0.02);
    noise(0.55,0.05,"bandpass",900,2600,0.02,1.1); return ok; }
   if(family==="jet"){ ok=noise(0.65,0.075,"bandpass",500,3400,0,0.8)||ok;
    tone("sine",base,base*3.4,0.6,0.028,0.03);
    noise(0.5,0.03,"lowpass",300,300,0.05); return ok; }
   if(family==="rocket"){ ok=noise(0.7,0.09,"lowpass",900,2400,0,0.7)||ok;
    noise(0.6,0.05,"bandpass",300,900,0.03,0.8);
    tone("sine",base*0.5,base*0.9,0.6,0.03,0.02); return ok; }
   /* maglev: rail hum + air rush */
   ok=tone("sine",base,base*1.5,0.6,0.05)||ok;
   tone("sine",base*3,base*4.6,0.6,0.016,0.03);
   noise(0.55,0.028,"highpass",2400,5200,0.02); return ok;
  }
  if(family==="orbital"){ /* FEMTO-Q-3D SOUND: whine stack — an EV has no
     firing order, so no saw/square stack may sound for this family */
   var wb=base*2;
   ok=tone("sine",wb,wb*6,0.55,0.05)||ok;
   tone("sine",wb*1.006,wb*6.04,0.55,0.03,0.02);
   tone("sine",base,base*2,0.55,0.035,0.02);
   noise(0.5,0.02,"highpass",6000,6000,0.05);
   return ok;
  }
  ok=tone("sawtooth",base,base*3.2,0.55,0.05)||ok;
  tone("square",base/2,base*1.6,0.55,0.035*sPart,0.02);
  tone("sine",base*f[1]/2,base*f[1]*1.6,0.5,0.018,0.04);
  noise(0.5,0.025,"bandpass",700*sBand,2400*sBand,0.05,1.4);
  return ok;
 },

 /* v5805 audio expansion: crew variants, family layers, announcer
    margin/streak calls, Orbital stage cues. All original synthesis,
    owned by Queston Safety Systems LLC. No samples, no copied sounds. */
 crewVariant:function(bpm,nick,kind){
  var now=Date.now(), key=String(nick||"crew")+":"+(kind||"intro");
  if(lastSting[key]&&now-lastSting[key]<9000) return false;
  lastSting[key]=now;
  var beat=60/Math.max(80,Math.min(160,bpm||120)), ok=false;
  var MOTIF={"VESPER":[220,[1,1.189,1.498,2,1.498]],"COPPER":[165,[1,1,1.335,1.5]],
   "STATIC":[262,[1,1.414,1.189,2,1.414,2.378]],"MARROW":[147,[1,1.189,1,0.891]],
   "JUNIPER":[196,[1,1.26,1.498,1.26,2]],"OCTANE-9":[233,[1,1.5,1.335,2,2.67]]};
  var mo=MOTIF[String(nick||"")]||[196,[1,1.5,2,3]], base=mo[0], notes=mo[1].slice();
  if(kind==="win") notes=notes.concat([2,2.67,4]);
  else if(kind==="lose") notes=notes.slice().reverse().map(function(m){return m*0.891;});
  else if(kind==="taunt") notes=[notes[0],notes[0],notes[notes.length-1],notes[0]*1.189];
  var gap=kind==="taunt"?beat*0.5:beat*0.75;
  notes.forEach(function(m,i){ ok=tone(kind==="lose"?"sine":(i%2?"triangle":"square"),
    base*m,base*m,gap*0.62,kind==="win"?0.055:0.045,i*gap)||ok;
   if(kind!=="lose") noise(0.04,0.025,"highpass",5200,5200,i*gap); });
  tone("sine",base/2,kind==="lose"?base/2.67:base/2,beat*1.8,0.085,0);
  if(kind==="win") noise(1.0,0.04,"bandpass",900,1500,notes.length*gap*0.6,0.6);
  return ok;
 },
 familyOf:function(engine,monster,thruster,cls){
  if(thruster) return "orbital";
  /* v9843 PASS 6 (signature sound, marketing/signature-car-style.md §2.6):
     a monster sounds like its fiction, not one shared 49Hz stack. The
     physics class picks the voice; jet/rocket classes are pure thrust
     (firing stack only as a low rumble bed under the roar). cls arrives
     as the car's raw cls field OR its bike flag (callers pass
     car.cls||(car.bike?"bike":undefined), mirroring physics clsOf). */
  if(monster){
   var k=String(cls||""), e2=String(engine||"").toLowerCase();
   if(/^jet \+/.test(e2)) return "jet"; /* v9843 residual: jetkart is a jet, not a piston kart */
   if(/^electric record kart/.test(e2)) return "orbital"; /* v9843 residual: voltkart runs the EV voice */
   if(k==="hover") return "fan";
   if(k==="boat") return "jet";
   if(k==="rocket"||k==="chariot") return "rocket";
   if(k==="train") return /maglev/.test(e2)?"maglev":"rig"; /* v9843 residual: railneedle is diesel-electric (rig), maglevneedle stays maglev */
   if(k==="topfuel") return "topfuel";
   if(k==="bike") return "bike";
   if(k==="kart"||k==="absurd") return "kart";
   if(k==="rig"||k==="truck") return "rig";
   if(k==="formula") return "formula";
   return "monster";
  }
  var e=String(engine||"").toLowerCase();
  if(/rotary|rotor/.test(e)) return "rotary";
  if(/w12/.test(e)) return "w12";
  if(/flat[- ]?6/.test(e)) return "flat6";
  if(/flat[- ]?4/.test(e)) return "flat4";
  if(/\bi6\b|inline[- ]?6/.test(e)) return "i6";
  if(/\bi5\b|inline[- ]?5/.test(e)) return "i5";
  if(/\bi4\b|inline[- ]?4|2\.0l.*4|four/.test(e)) return "i4";
  if(/v12/.test(e)) return "v12";
  if(/v10/.test(e)) return "v10";
  if(/v8/.test(e)) return "v8";
  if(/v6/.test(e)) return "v6";
  return "v8";
 },
 /* per-family idle/launch/nitro layers: 21 families x 3 = 63 sounds,
    hp pitches each machine inside its family voice */
 familyLayer:function(family,hp,layer,seedKey){
  var F={"i4":[110,4],"flat4":[98,4],"i5":[104,5],"i6":[92,6],"flat6":[87,6],
   "v6":[82,6],"v8":[65,8],"v10":[73,10],"v12":[78,12],"w12":[59,12],"rotary":[147,6],
   "monster":[49,8],"orbital":[55,12],"fan":[392,0],"jet":[196,0],"rocket":[98,0],
   "maglev":[55,0],"topfuel":[41,8],"bike":[165,4],"kart":[220,1],"rig":[44,8],"formula":[123,6]};
  var f=F[family]||F.v8, base=f[0]*(1+Math.min(1600,hp||400)/7000), ok=false;
  var seed=S.seedOf(seedKey); if(seed) base*=seed.det; /* v9903: the live layers carry the same per-machine seed as machineSig (orbital keeps its authored voiceOf profile) */
  if(f[1]===0){ /* v9843 thrust/fan family layers (idle/launch/nitro) */
   if(family==="fan"){
    if(layer==="idle"){ ok=tone("sine",base,base*1.04,0.7,0.04)||ok;
     tone("sine",base*2.02,base*2.1,0.7,0.016,0.03); noise(0.6,0.02,"bandpass",800,1100,0,1.0); }
    else if(layer==="launch"){ ok=tone("sine",base,base*2.8,0.6,0.05)||ok;
     tone("sine",base*2.02,base*5.6,0.6,0.022,0.02); noise(0.55,0.055,"bandpass",900,2800,0.02,1.1); }
    else{ ok=noise(0.65,0.08,"bandpass",1400,4200,0,1)||ok; tone("sine",base*2,base*3.4,0.55,0.03); }
    return ok; }
   if(family==="jet"){
    if(layer==="idle"){ ok=noise(0.7,0.035,"bandpass",420,700,0,0.8)||ok; tone("sine",base,base*1.1,0.7,0.02,0.03); }
    else if(layer==="launch"){ ok=noise(0.65,0.08,"bandpass",500,3600,0,0.8)||ok; tone("sine",base,base*3.6,0.6,0.03,0.02); }
    else{ ok=noise(0.8,0.10,"bandpass",700,4600,0,0.8)||ok; noise(0.6,0.05,"lowpass",400,400,0.05); }
    return ok; }
   if(family==="rocket"){
    if(layer==="idle"){ ok=noise(0.7,0.03,"lowpass",500,700,0,0.7)||ok; tone("sine",base*0.5,base*0.55,0.7,0.025,0.02); }
    else if(layer==="launch"){ ok=noise(0.7,0.095,"lowpass",800,2600,0,0.7)||ok; noise(0.6,0.05,"bandpass",280,900,0.02,0.8); }
    else{ ok=noise(0.85,0.11,"lowpass",1000,3200,0,0.7)||ok; tone("sine",base*0.5,base*0.8,0.6,0.035); }
    return ok; }
   /* maglev layers */
   if(layer==="idle"){ ok=tone("sine",base,base,0.7,0.045)||ok; tone("sine",base*3,base*3,0.7,0.014,0.03); }
   else if(layer==="launch"){ ok=tone("sine",base,base*1.6,0.6,0.05)||ok; noise(0.55,0.03,"highpass",2200,4800,0.02); }
   else{ ok=tone("sine",base*1.5,base*2.4,0.55,0.04)||ok; noise(0.6,0.05,"highpass",3000,6400,0); }
   return ok; }
  if(family==="orbital"){ /* FEMTO-Q-3D SOUND: the ev-thruster voice —
     dual-motor whine (detuned pair), cold-gas thruster. Params: VOICES. */
   var V=S.voiceOf({thruster:true,hp:hp});
   if(layer==="idle"){ /* staged hum + perimeter-jet standby hiss */
    ok=tone("sine",V.subBase,V.subBase,0.7,0.05)||ok;
    tone("sine",V.whineBase,V.whineBase*1.05,0.7,0.028,0.03);
    tone("sine",V.whineBase*V.detune,V.whineBase*V.detune*1.05,0.7,0.02,0.05);
    noise(0.6,0.006,"highpass",6000,6000,0);
   }else if(layer==="launch"){ /* whine rip + tire chirp */
    ok=tone("sine",V.whineBase,V.whineBase*11.4,0.6,0.05)||ok;
    tone("sine",V.whineBase*V.detune,V.whineBase*11.5,0.6,0.03,0.02);
    tone("sine",V.subBase,V.whineBase,0.6,0.04);
    noise(0.35,0.05,"bandpass",1150,1750,0.02,5);
   }else{ /* thruster burst (the red button): cold gas, not nitrous */
    ok=noise(0.5,0.10,"lowpass",V.thrusterLP[0],V.thrusterLP[1],0,0.8)||ok;
    noise(0.9,0.085,"lowpass",V.thrusterLP[1],V.thrusterLP[2],0.45,0.8);
    tone("sine",V.thrusterHz,V.thrusterHz*0.85,V.thrusterDur*0.85,0.09);
    tone("sine",V.whineTop*0.9,V.whineTop,V.thrusterDur*0.8,0.028,0.03);
   }
   return ok;
  }
  if(layer==="idle"){
   ok=tone("sawtooth",base,base*1.06,0.7,0.045)||ok;
   tone("square",base/2,base/2,0.7,0.03,0.03);
   tone("sine",base*f[1]/2,base*f[1]/2*1.05,0.6,0.014,0.05);
   noise(0.6,0.016,"lowpass",500,700,0,0.8);
  }else if(layer==="launch"){
   ok=tone("sawtooth",base,base*3.6,0.6,0.055)||ok;
   tone("square",base/2,base*1.8,0.6,0.038,0.02);
   noise(0.55,0.05,"bandpass",600,1900,0.02,1.2);
   tone("sine",base*f[1]/2,base*f[1]*1.8,0.5,0.02,0.04);
  }else{ /* nitro */
   ok=noise(0.65,0.085,"highpass",2400,5600,0,1)||ok;
   tone("sawtooth",base*2.2,base*4.4,0.55,0.04);
   tone("sine",base*f[1],base*f[1]*2.2,0.5,0.022,0.03);
   tone("sine",1175,2349,0.38,0.028,0.02);
  }
  return ok;
 },
 /* FEMTO-Q-3D SOUND pillar (Dec 17, 2026): per-car signature voices +
    spatial placement — owner law: "Car gets its own spacial sound."
    voiceOf() returns a car's voice profile (authored for roadster2,
    derived for the rest of the roster); spatialFor() is the pure race
    spatial model — no nodes, just numbers for the race wiring.
    Full record: art/3d/femto-q-3d-tesla/sound/ROADSTER2-VOICE-SPEC.md */
 VOICES:{
  roadster2:{kind:"ev-thruster",whineBase:110,subBase:55,detune:1.006,
   partials:[[1,0.5],[1.006,0.3],[2,0.22],[3,0.1],[0.5,0.25]],
   whineTop:3350,shiftDip:0.74,gears:2,shimmerHz:8200,shimmerGain:0.015,
   thrusterLP:[500,2600,900],thrusterDur:1.4,thrusterHz:48}
 },
 voiceOf:function(car){
  var id=(car&&car.id)||"";
  if(id&&S.VOICES[id]){ var v={id:id}, k; for(k in S.VOICES[id]) v[k]=S.VOICES[id][k]; return v; }
  var fam=S.familyOf(car&&car.engine,car&&car.monster,car&&car.thruster,car&&(car.cls||(car.bike?"bike":undefined))), hp=(car&&car.hp)||400;
  if(fam==="orbital") return {id:id,kind:"ev-thruster",whineBase:110,subBase:55,detune:1.006,
   partials:[[1,0.5],[1.006,0.3],[2,0.22],[3,0.1],[0.5,0.25]],
   whineTop:Math.round(2400+hp*0.7),shiftDip:0.74,gears:2,shimmerHz:8200,shimmerGain:0.015,
   thrusterLP:[500,2600,900],thrusterDur:1.4,thrusterHz:48};
  return {id:id,kind:"ice",family:fam,hp:hp};
 },
 /* race spatial model: listener rides the camera on the player car;
    gapM = rival longitudinal gap (m, + = rival ahead), relVel = rate of
    change of the signed gap (m/s). Equal-power pan, distance gain,
    air-absorption LP, doppler factor for the rival's tonal track. */
 spatialFor:function(gapM,relVel){
  var g=gapM||0, d=Math.abs(g);
  var pan=Math.tanh(g/28)*0.8;
  var gain=1/(1+d/30);
  var lp=Math.max(900,Math.min(16000,16000*Math.exp(-d/160)));
  var away=(g<0?-1:1)*(relVel||0);
  var dop=Math.max(0.7,Math.min(1.4,343/(343+away)));
  var ang=(pan+1)*Math.PI/4;
  return {pan:pan,gain:gain,gainL:gain*Math.cos(ang),gainR:gain*Math.sin(ang),lp:lp,doppler:dop};
 },
 /* credits parade flyby roar: the family voice stretched across a
    full pass. The rev climbs as the car approaches, the gain swells
    to a peak as it crosses center, the pitch falls away as it
    leaves (doppler shade), and a stereo pan tracks the car left ->
    right the whole way. Loudness is hp-scaled on a log curve: Top
    Fuel thunders; the 40 hp Stool Racer putters past at a whisper,
    pitched up thin like the tiny engine it is. Rides the shared
    sfx context, so the Sound toggle (muted()) gates it exactly
    like every other cue. No samples — same synth stack as
    familyLayer/machineSig. */
 paradeRoar:function(family,hp,dur,vol){
  var c=ensure(); if(!c) return false;
  var F={"i4":[110,4],"flat4":[98,4],"i5":[104,5],"i6":[92,6],"flat6":[87,6],
   "v6":[82,6],"v8":[65,8],"v10":[73,10],"v12":[78,12],"w12":[59,12],"rotary":[147,6],
   "monster":[49,8],"orbital":[55,12],"fan":[392,0],"jet":[196,0],"rocket":[98,0],
   "maglev":[55,0],"topfuel":[41,8],"bike":[165,4],"kart":[220,1],"rig":[44,8],"formula":[123,6]};
  var f=F[family]||F.v8;
  var h=Math.max(20,hp||400);
  var base=f[0]*(1+Math.min(1600,h)/7000);
  if(h<120) base*=2.3; /* tiny engines rev high and thin */
  var D=Math.max(1.2,dur||3.4), t=c.currentTime+0.03;
  var peak=0.07+0.27*(Math.log(h)-Math.log(40))/(Math.log(11200)-Math.log(40));
  peak=Math.max(0.05,Math.min(0.36,peak))*(vol||1);
  var out=c.createGain();
  if(c.createStereoPanner){
   var pn=c.createStereoPanner();
   pn.pan.setValueAtTime(-0.92,t);
   pn.pan.linearRampToValueAtTime(0.92,t+D);
   out.connect(pn); pn.connect(master);
  } else out.connect(master);
  var g=c.createGain();
  var N=25, curve=new Float32Array(N);
  for(var i=0;i<N;i++){ var x=i/(N-1); curve[i]=0.0001+peak*Math.pow(Math.sin(Math.PI*Math.pow(x,0.92)),1.35); }
  g.gain.setValueCurveAtTime(curve,t,D);
  g.connect(out);
  function osc(type,f0,fMid,f1,lv,dl){
   var o=c.createOscillator(), og=c.createGain(), tt=t+(dl||0);
   o.type=type;
   o.frequency.setValueAtTime(Math.max(1,f0),tt);
   o.frequency.exponentialRampToValueAtTime(Math.max(1,fMid),t+D*0.52);
   o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+D);
   og.gain.value=lv;
   o.connect(og); og.connect(g);
   o.start(tt); o.stop(t+D+0.05);
  }
  osc("sawtooth",base*0.85,base*3.4,base*2.1,0.5,0);
  osc("square",base*0.42,base*1.7,base*1.05,0.3,0.02);
  osc("sine",base*f[1]*0.5,base*f[1]*1.7,base*f[1]*1.05,0.13,0.04);
  if(!noiseBuf){
   noiseBuf=c.createBuffer(1,c.sampleRate,c.sampleRate);
   var nd=noiseBuf.getChannelData(0);
   for(var ni=0;ni<nd.length;ni++) nd[ni]=Math.random()*2-1;
  }
  var ns=c.createBufferSource(); ns.buffer=noiseBuf; ns.loop=true;
  var nf=c.createBiquadFilter(); nf.type="bandpass"; nf.Q.value=1.1;
  nf.frequency.setValueAtTime(600,t);
  nf.frequency.exponentialRampToValueAtTime(2500,t+D*0.52);
  nf.frequency.exponentialRampToValueAtTime(900,t+D);
  var ng=c.createGain(); ng.gain.value=0.16;
  ns.connect(nf); nf.connect(ng); ng.connect(g);
  ns.start(t); ns.stop(t+D+0.05);
  return true;
 },
 /* strip-at-night ENGINE BED (owner Dec 18, 2026 01:32 MST —
    "maybe car noise through the beginning?"): a low, living bed
    under the credits roll from its first second — three engines
    idling in the dark at mismatched lope rates, exhaust hush
    through a lowpass, and a far-off rev every few seconds from
    somewhere down the pits. Same synth stack, no samples, no
    audio files; rides the shared context, so the Sound toggle
    gates it like every other cue. Level is a 0..1 trim: full
    under the roll, eased down under the finale. */
 stripBedStart:function(level){
  var c=ensure(); if(!c) return false;
  if(bed){ S.stripBedLevel(level); return true; }
  var t=c.currentTime;
  var g=c.createGain(); g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002,0.055*(level==null?1:level)),t+1.6);
  g.connect(master);
  if(!noiseBuf){
   noiseBuf=c.createBuffer(1,c.sampleRate,c.sampleRate);
   var nd=noiseBuf.getChannelData(0);
   for(var ni=0;ni<nd.length;ni++) nd[ni]=Math.random()*2-1;
  }
  var nodes=[];
  var voices=[[65,0.50,0.9],[92,0.30,1.27],[49,0.62,0.71]];
  voices.forEach(function(v){
   var base=v[0];
   var flt=c.createBiquadFilter(); flt.type="lowpass"; flt.frequency.value=320; flt.Q.value=0.6;
   var og=c.createGain(); og.gain.value=v[1];
   var o1=c.createOscillator(); o1.type="sawtooth"; o1.frequency.value=base;
   var o2=c.createOscillator(); o2.type="square"; o2.frequency.value=base/2;
   var og2=c.createGain(); og2.gain.value=0.6;
   var lfo=c.createOscillator(); lfo.frequency.value=v[2];
   var lg=c.createGain(); lg.gain.value=v[1]*0.38;
   lfo.connect(lg); lg.connect(og.gain);
   var lfo2=c.createOscillator(); lfo2.frequency.value=v[2]*0.37+0.05;
   var lg2=c.createGain(); lg2.gain.value=base*0.03;
   lfo2.connect(lg2); lg2.connect(o1.frequency);
   o1.connect(flt); o2.connect(og2); og2.connect(flt); flt.connect(og); og.connect(g);
   o1.start(t); o2.start(t); lfo.start(t); lfo2.start(t);
   nodes.push(o1,o2,lfo,lfo2);
  });
  var ns=c.createBufferSource(); ns.buffer=noiseBuf; ns.loop=true;
  var nf=c.createBiquadFilter(); nf.type="lowpass"; nf.frequency.value=220;
  var ng=c.createGain(); ng.gain.value=0.16;
  ns.connect(nf); nf.connect(ng); ng.connect(g); ns.start(t); nodes.push(ns);
  bed={gain:g,nodes:nodes,timer:0};
  var rev=function(){
   if(!bed) return;
   bed.timer=setTimeout(rev,3800+Math.random()*4200);
   var FAM=["v8","i6","v10","monster","rotary"];
   bedRev(FAM[Math.floor(Math.random()*FAM.length)],0.5+Math.random()*0.5);
  };
  bed.timer=setTimeout(rev,2600+Math.random()*2000);
  return true;
 },
 stripBedLevel:function(level){
  if(!bed||!ctx) return false;
  bed.gain.gain.cancelScheduledValues(ctx.currentTime);
  bed.gain.gain.setTargetAtTime(Math.max(0.0002,0.055*(level==null?1:level)),ctx.currentTime,0.7);
  return true;
 },
 stripBedStop:function(){
  if(!bed) return false;
  var b=bed; bed=null;
  if(b.timer) clearTimeout(b.timer);
  if(ctx){ var t=ctx.currentTime; b.gain.gain.cancelScheduledValues(t); b.gain.gain.setTargetAtTime(0.0001,t,0.25); }
  setTimeout(function(){ b.nodes.forEach(function(n){ try{ n.stop(); }catch(e){} }); try{ b.gain.disconnect(); }catch(e){} },900);
  return true;
 },
 stripBedState:function(){ return {on:!!bed}; },
 /* announcer margin calls: photo/close/clear/blowout, pitch by margin */
 marginCall:function(mov,win){
  var m=Math.abs(mov||0), ok=false, lift=win?1:0.891;
  if(m<0.05){ ok=tone("square",1568*lift,1568*lift,0.09,0.05)||ok;
   tone("square",1568*lift,1568*lift,0.09,0.05,0.13);
   tone("square",2093*lift,2093*lift,0.24,0.055,0.26);
   noise(1.2,0.08,"bandpass",900,1500,0.1,0.6);
  }else if(m<0.3){ ok=tone("square",1175*lift,1318*lift,0.12,0.05)||ok;
   tone("square",1568*lift,1568*lift,0.2,0.05,0.14);
   noise(0.9,0.06,"bandpass",800,1300,0.05,0.6);
  }else if(m<1){ ok=tone("triangle",880*lift,1046*lift,0.16,0.05)||ok;
   tone("triangle",1318*lift,1318*lift,0.22,0.045,0.16);
  }else{ ok=tone("sawtooth",392*lift,784*lift,0.3,0.05)||ok;
   tone("square",1046*lift,1568*lift,0.3,0.045,0.18);
   noise(1.1,0.05,"bandpass",700,1200,0.1,0.6); }
  return ok;
 },
 /* v9864 CONSEQUENCES: the failure sting (engine = dying rev + steam
    hiss; tire = the bang + the flap) and the guard-wall scrape tick —
    synthesized in the house tone language, called only from the real
    events, never looped */
 failureCall:function(kind){
  var ok=false;
  if(kind==="tire"){ ok=noise(0.5,0.16,"lowpass",900,240,0,0.7)||ok;
   tone("sawtooth",220,55,0.7,0.07,0.05);
   noise(1.1,0.07,"bandpass",500,300,0.3,0.8);
  }else{ ok=tone("sawtooth",392,49,1.1,0.08)||ok;
   tone("square",196,36,1.2,0.06,0.06);
   noise(1.4,0.10,"highpass",2400,3600,0.1,0.6);
   noise(1.6,0.05,"bandpass",700,420,0.4,0.7); }
  return ok;
 },
 scrapeHit:function(k){
  return noise(0.22,0.05+0.09*Math.max(0,Math.min(1,k||0)),"bandpass",2600,1500,0,1.4);
 },
 /* ===== v9866 THE SOUNDS PASS — the furniture speaks, factor-first.
    Params come from tracksfx.js (SpoolTrackSfx); these are only the
    synthesis hands. Silence is the default: every method returns
    false and makes no sound when its factor says nothing happened. */
 coneKnock:function(mph){
  var M=TSX(); if(!M) return false;
  var p=M.knock(mph); if(!p) return false;              /* no strike -> no sound */
  var ok=trkTone("sine",p.bodyHz,p.bodyHz*0.52,p.bodyDur,p.bodyPeak,0);
  trkTone("triangle",p.bodyHz*1.5,p.bodyHz*0.8,p.bodyDur*0.7,p.bodyPeak*0.45,0);
  trkNoise(0.03,p.clickPeak,"highpass",p.clickHz,p.clickHz,0,0.7);
  if(p.crackle>0){ /* hard hit: the plastic body stresses in ticks */
   trkNoise(0.02,0.05*p.crackle+0.02,"bandpass",3200,2400,0.035,2);
   trkNoise(0.025,0.04*p.crackle+0.015,"bandpass",2700,1900,0.07,2);
  }
  trkLast.knocks++; trkLast.lastKnockMph=p.mph;
  return ok;
 },
 scrapeSet:function(sev,mph){
  var M=TSX(); if(!M) return false;
  var p=M.scrape(sev,mph);
  trkLast.scrapeGain=p.gain; trkLast.scrapeHz=p.hz;
  if(p.gain<=0){ if(scrapeV){ try{ scrapeV.g.gain.setTargetAtTime(0,ctx.currentTime,0.045); }catch(e){} if(!scrapeIdleAt) scrapeIdleAt=performance.now(); } return true; }
  scrapeStart(); if(!scrapeV||!ctx) return false;
  scrapeIdleAt=0;
  try{
   scrapeV.g.gain.setTargetAtTime(p.gain,ctx.currentTime,0.05);
   scrapeV.f.frequency.setTargetAtTime(p.hz,ctx.currentTime,0.06);
   scrapeV.f.Q.setTargetAtTime(p.q,ctx.currentTime,0.08);
  }catch(e){ return false; }
  return true;
 },
 humSet:function(beam){
  var M=TSX(); if(!M) return false;
  var p=M.hum(beam);
  trkLast.hum=p.level; humLastSet=performance.now();
  if(p.level<=0.0004){ if(humV) humStop(); return true; }
  humStart(p.partials); if(!humV||!ctx) return false;
  try{ humV.g.gain.setTargetAtTime(p.level,ctx.currentTime,0.3); }catch(e){ return false; }
  return true;
 },
 markerRattle:function(mph){
  var M=TSX(); if(!M) return false;
  var p=M.rattle(mph); if(!p) return false;            /* too slow -> no pressure wave */
  var ok=false;
  for(var i=0;i<3;i++) /* the board shudders in its frame: three loose hits */
   ok=trkNoise(p.dur/3,p.peak*(1-i*0.28),"bandpass",p.hz,p.hz*0.9,i*(p.dur/3.2),3.5)||ok;
  trkTone("sine",p.hz*0.5,p.hz*0.42,p.dur,p.peak*0.5,0);
  trkLast.rattles++;
  return ok;
 },
 boardClick:function(){
  var M=TSX(); if(!M) return false;
  var p=M.relay(true); if(!p) return false;
  var ok=trkNoise(p.dur,p.peak,"highpass",p.hz,p.hz,0,0.8);
  trkNoise(p.dur*0.7,p.peak*0.55,"highpass",p.hz*0.8,p.hz*0.8,0.055,0.8); /* the contact settles */
  trkLast.clicks++;
  return ok;
 },
 bottomHit:function(k){
  var kk=Math.max(0.3,Math.min(1,k||0.5));
  /* v9867: the chassis meets the strip — a low steel clang whose
     body falls as severity rises, an underbody rasp, and the thud
     under both. Factor-first like every voice on this bus: k IS
     the strike severity the producer measured off the pitch
     spring, so a soft kiss (0.3) ticks and a slam (1.0) rings.
     Player only — the caller gates it; the rival's strike is
     seen, not heard (house pattern). */
  var ok=trkTone("square",148,74,0.16+0.10*kk,0.05+0.075*kk,0);
  trkTone("sine",392,196,0.07,0.03*kk,0.005);
  trkNoise(0.13+0.09*kk,0.05+0.06*kk,"bandpass",2100,900,0,1.3);
  trkNoise(0.20,0.028*kk,"lowpass",300,180,0.01,0.7);
  trkLast.bottoms=(trkLast.bottoms||0)+1; trkLast.lastBottomK=kk;
  return ok;
 },
 trackState:function(){
  return {bus:!!trkBus,duck:trkDuck,scrapeLive:!!scrapeV,humLive:!!humV,
   humLevel:+trkLast.hum.toFixed(4),scrapeGain:+trkLast.scrapeGain.toFixed(3),
   knocks:trkLast.knocks,lastKnockMph:trkLast.lastKnockMph,
   rattles:trkLast.rattles,clicks:trkLast.clicks,
   bottoms:trkLast.bottoms||0,lastBottomK:trkLast.lastBottomK||0,version:9867};
 },
 /* announcer streak call: rising steps per win, milestone flourish */
 streakCall:function(n){
  var s=Math.max(2,Math.min(10,n||2)), ok=false;
  for(var i=0;i<Math.min(s,6);i++)
   ok=tone("square",659*Math.pow(1.122,i),659*Math.pow(1.122,i),0.11,0.045,i*0.11)||ok;
  if(s>=3) noise(1.0,0.055,"bandpass",850,1400,0.2,0.6);
  if(s===3||s===5||s===8){ tone("sine",1568,2093,0.3,0.04,0.7);
   tone("square",2093,2637,0.26,0.035,0.82); }
  return ok;
 },
 /* Orbital stage cues: 1 flyby warning, 2 chord lock, 3 perfect run */
 orbitalStage:function(stage){
  var ok=false;
  if(stage===1){ ok=tone("sine",1046,1046,0.1,0.04)||ok;
   tone("sine",1046,1046,0.1,0.04,0.18);
   noise(0.9,0.04,"bandpass",600,2200,0.1,2);
  }else if(stage===2){ ok=tone("sine",784,1568,0.35,0.05)||ok;
   [1046,1318,1568].forEach(function(f,i){tone("square",f,f,0.18,0.045,0.14+i*0.12);});
   noise(1.0,0.05,"bandpass",1100,2300,0.2,1);
  }else{ ok=tone("square",523,523,0.14,0.055)||ok;
   [659,784,1046,1318,1568,2093].forEach(function(f,i){tone("square",f,f,0.22,0.055,0.15*(i+1));});
   tone("sine",1046,2093,0.9,0.035,0.2);
   noise(1.6,0.06,"bandpass",900,1800,0.4,0.7); }
  return ok;
 },
 orbitalReveal:function(){ var ok=tone("sine",392,1175,0.8,0.04);
  tone("triangle",784,1568,0.7,0.035,0.15);
  noise(1.1,0.045,"bandpass",700,2400,0.1,1.4); return ok; },
 gearTone:function(gear){ var g=Math.max(1,Math.min(8,gear||1));
  return tone("sine",880*Math.pow(1.059,g-1),1175*Math.pow(1.059,g-1),0.1,0.035); },
 /* v9903 SOUND PASS — KING'S VICTORY GROOVE, wired (the Form 13 orphan
    is closed): the groove file sat referenced by no code since before
    v9868. It now has exactly one job — the Drag King crowned sting,
    fired from the settle's crowned branch in index.html. Stereo
    re-render at the music standard: audio/music/kings-victory-groove.mp3
    (bank master marketing/sound-bank-2026-12-22/kings-victory-groove-stereo.wav);
    the original art/kings-victory-groove.wav stays banked untouched.
    Playback rides the sfx master, so the Sound toggle and the night
    law govern it like every other cue. Decoded on unlock so the crown
    moment never waits on the network; a cold cache is an honest miss. */
 grooveBuf:null, grooveLoading:false,
 grooveLoad:function(){
  if(S.grooveBuf||S.grooveLoading) return;
  S.grooveLoading=true;
  try{
   var dc=new OfflineAudioContext(1,44100,44100);
   fetch("audio/music/kings-victory-groove.mp3").then(function(r){ if(!r.ok) throw new Error("http "+r.status); return r.arrayBuffer(); })
   .then(function(ab){ return dc.decodeAudioData(ab); })
   .then(function(buf){ S.grooveBuf=buf; S.grooveLoading=false; })
   .catch(function(){ S.grooveLoading=false; });
  }catch(e){ S.grooveLoading=false; }
 },
 kingsGroove:function(){
  var c=ensure(); if(!c) return false;
  if(!S.grooveBuf){ S.grooveLoad(); return false; }
  try{
   var src=c.createBufferSource(); src.buffer=S.grooveBuf;
   var g=c.createGain(); g.gain.value=0.9;
   src.connect(g); g.connect(master);
   src.start(c.currentTime+0.02);
   return true;
  }catch(e){ return false; }
 },
 catalog:function(){ return {core:52,crewMotifs:6,crewVariants:18,
  machineFamilies:21,familyLayers:63,announcerCrowdResult:22,orbital:9,
  musicBeds:12,attractCues:7,gearTones:8,wetTire:2,kingGroove:1,
  note:"v9903 sound pass: +WET tire voice (2), +King's Victory Groove wired, per-machine timbre seeds on machineSig/familyLayer; ~163 distinct cue types, 220+ audible with variants"}; },
 /* ENGINE REV bus (freeze-gate Phase 3, lane spool-lane-enginerev): the
    showroom rev in enginerev.js rides THIS engine's context + master, so
    the mute law, the night law and the compressor govern it exactly like
    every other cue — it never opens a second context. ensure() returns
    null while muted, so a muted rev is a silent no-op. */
 revBus:function(){ var c=ensure(); if(!c||!master) return null; return {ctx:c, master:master}; },
 state:function(){ return {muted:muted(),ctxState:ctx?ctx.state:"none",heartbeat:!!heartTimer,version:5805}; }
};
// Menu clicks: every button except the race controls (they have their own
// engine/shift/nitrous voices) gets the tick. Capture phase, passive.
document.addEventListener("click",function(e){
 var t=e.target;
 while(t&&t.tagName!=="BUTTON") t=t.parentElement;
 if(!t) return;
 if(t.id==="drag-btn"||t.id==="nos-btn"||t.id==="mute-btn"||t.id==="music-btn") return;
 S.click();
},true);
// v186 backup unlock if music.js ever fails to load: capture phase,
// before attract overlay stopPropagation.
["pointerdown","keydown"].forEach(function(ev){
 document.addEventListener(ev,function(){ S.unlock(); },{passive:true,capture:true});
});
window.__spoolSfx=S;
})();
