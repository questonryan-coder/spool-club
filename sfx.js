// Spool Club v186 — full synthesized sound pack. 100% original WebAudio,
// no samples. Autoplay-compliant: context is created/resumed only inside
// calls that originate from user interaction or an already-unlocked race.
// Respects the global mute (spoolclub_muted) on every cue. Writes nothing.
(function(){
"use strict";
var ctx=null, master=null, noiseBuf=null, heartTimer=0, lastClick=0, lastSpool=0, lastSting={};
function muted(){ try{ return !!JSON.parse(localStorage.getItem("spoolclub_muted")||"false"); }catch(e){ return false; } }
function ensure(){
 if(muted()) return null;
 if(!ctx){
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!AC) return null;
  try{
   ctx=new AC();
   master=ctx.createGain(); master.gain.value=1.28 /* v227 arcade loud, compressor guards clipping */;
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
var S={
 version:233,
 unlock:function(){ var c=ensure(); return c?c.state:"none"; },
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
  var ok=noise(0.34,0.055,"bandpass",700+h*14,1100+h*18,0,7);
  tone("sawtooth",420+h*7,640+h*9,0.3,0.018);
  return ok;
 },
 sticky:function(){ return tone("sine",1900,2600,0.14,0.05)&&noise(0.12,0.04,"bandpass",3200,2400,0,4); },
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
  var beat=60/Math.max(80,Math.min(160,bpm||120)), base=196+((bpm||120)%5)*22, ok=false;
  [1,1.5,2,3].forEach(function(m,i){ ok=tone("square",base*m,base*m,beat*.42,0.045,i*beat)||ok;
   noise(0.05,0.03,"highpass",5000,5000,i*beat); });
  tone("sine",base/2,base/2,beat*1.6,0.09,0);
  return ok;
 },
 state:function(){ return {muted:muted(),ctxState:ctx?ctx.state:"none",heartbeat:!!heartTimer,version:233}; }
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
