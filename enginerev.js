/* SPOOL CLUB — SHOWROOM ENGINE REV (freeze-gate Phase 3, queue item 2;
   built in lane spool-lane-enginerev, Dec 30, 2026 — NOT shipped).
   Tap REV on a showroom card and the car revs: an exhaust bark + torque
   rock + exhaust puff, PARAMETER-DRIVEN (owner operating plan, Jan 2027):
   the sound is synthesized per car from that car's OWN declared spec —
   never a fixed loop, never a shared sample, never an audio file.

   HOW A SPEC IS DERIVED (honesty law — read before touching):
   - The game data carries NO redline or cylinder fields. What every car
     DOES declare is its engine string ("5.7L twin-turbo V8", "1216cc
     inline-4, twin turbos", "Dual motors + cold-gas thrusters") plus hp.
   - Configuration (cylinders / rotors / electric drive) is PARSED from
     that string — the same precedent the shipped game already uses
     (index.html engArchetype(), sfx.js familyOf()).
   - Redline / idle / rise-time are SYNTHESIS CONSTANTS of this sound
     engine, keyed ONLY on the parsed configuration class (published in
     ENGINE-REV-RECORD.md). They are not the car's real-world figures
     and are never presented as such — the same status as sfx.js
     machineSig()'s per-family base-frequency table.
   - A car whose string declares NO piston configuration and NO electric
     drive (jet / rocket / turbine / fan machines) has no spec to rev
     from: specFor() returns null and the car is named unrevvable-by-data
     in the record. Its specs are never guessed.

   EFFECTS LAW (owner, Dec 19, 2026): the rev is DRIVEN, never looped.
   One press = one gesture: RPM rises and falls with the blip envelope
   and every oscillator, filter, rock and puff reads that same envelope.
   When the gesture ends the voice is silent and every node is released.

   APPROXIMATION LABELS (honest, per the build brief): a firing-stack of
   saw + sub-square + harmonic through a soft clipper APPROXIMATES an
   exhaust note; the cross-plane lope is an amplitude LFO at half the
   firing rate; the rotary is a higher, thinner stack with no lope;
   the EV whine is a sine/saw blend tracking motor speed with no exhaust
   component at all. None of it is a recording of anything. */
(function(){
"use strict";

/* ================= spec parsing (the car's own declared data) ================= */
function parseEngine(str){
  var e=String(str||"").toLowerCase();
  var disp=null, m=e.match(/(\d+(?:\.\d+)?)\s*l\b/);
  if(m) disp=parseFloat(m[1]);
  else { m=e.match(/(\d{3,4})\s*cc/); if(m) disp=parseInt(m[1],10)/1000; }
  var rotary=/rotary|wankel|rotor/.test(e), rotors=null;
  if(rotary) rotors=/3[ -]?rotor/.test(e)?3:2; /* "twin-rotor"/unmarked rotary = 2 in this fleet */
  var cyl=null, config=null;
  if(!rotary){
    if(/w12/.test(e)){cyl=12;config="W12";}
    else if(/v12|flat[- ]?12/.test(e)){cyl=12;config="V12";}
    else if(/v10/.test(e)){cyl=10;config="V10";}
    else if(/v8/.test(e)){cyl=8;config="V8";}
    else if(/flat[- ]?6|boxer 6/.test(e)){cyl=6;config="flat-6";}
    else if(/v6/.test(e)){cyl=6;config="V6";}
    else if(/\bi6\b|inline[- ]?6|straight[- ]?6/.test(e)){cyl=6;config="I6";}
    else if(/\bi5\b|inline[- ]?5|v5/.test(e)){cyl=5;config="I5";}
    else if(/flat[- ]?4|boxer/.test(e)){cyl=4;config="flat-4";}
    else if(/v4/.test(e)){cyl=4;config="V4";}
    else if(/\bi4\b|inline[- ]?4/.test(e)){cyl=4;config="I4";}
    else if(/flat[- ]?twin/.test(e)){cyl=2;config="flat-twin";}
    else if(/\bsingle\b/.test(e)){cyl=1;config="single";}
  }
  var electric=/electric|hybrid|motor|maglev|axial-flux/.test(e);
  return {disp:disp,rotary:rotary,rotors:rotors,cyl:cyl,config:config,
    turbo:/turbo/.test(e), blown:/supercharg|blower/.test(e),
    electric:electric, hybrid:electric&&!!(cyl||rotary)};
}
/* Synthesis-constant tables, keyed on parsed configuration + vehicle class. */
var REDLINE={ "V8":7000,"V8-deep":5500,"V6":7200,"I6":7200,"I6-bike":10500,"flat-6":7900,
  "V10":8500,"V12":8200,"W12":6800,"I5":7000,"I4":7200,"I4-bike":14400,
  "V4-bike":13000,"flat-4":7200,"flat-twin-bike":9500,"single-kart":15000,"rotary":9200 };
var IDLE={ "V8":800,"V8-deep":720,"V6":850,"I6":850,"I6-bike":1100,"flat-6":900,
  "V10":900,"V12":900,"W12":750,"I5":850,"I4":900,"I4-bike":1200,
  "V4-bike":1200,"flat-4":850,"flat-twin-bike":1050,"single-kart":1400,"rotary":1000 };
var RISE={ "V8":0.46,"V8-deep":0.62,"V6":0.42,"I6":0.42,"I6-bike":0.30,"flat-6":0.38,
  "V10":0.36,"V12":0.38,"W12":0.50,"I5":0.42,"I4":0.36,"I4-bike":0.27,
  "V4-bike":0.27,"flat-4":0.40,"flat-twin-bike":0.30,"single-kart":0.24,"rotary":0.30 };
function classKey(car,p){
  var cls=car.cls||(car.bike?"bike":(car.kart?"kart":"car"));
  if(p.rotary) return "rotary";
  if(car.bike){ if(p.config==="I4")return "I4-bike"; if(p.config==="I6")return "I6-bike";
    if(p.config==="V4")return "V4-bike"; if(p.config==="flat-twin")return "flat-twin-bike"; }
  if(cls==="kart"&&p.config==="single") return "single-kart";
  if(p.config==="V8"&&(car.monster||cls==="rig"||cls==="truck"||cls==="topfuel"||cls==="train")) return "V8-deep";
  return p.config;
}
function evPeak(car,p){
  if(car.thruster) return 620;                 /* roadster2: dual motors + thrusters */
  if(car.cls==="kart"||car.kart) return 480;    /* voltkart class */
  if(p.hybrid) return 700;                     /* declared hybrid drive (the V4-E class) */
  return 560;                                  /* plasma / maglev / pure-electric concepts */
}
function specFor(car){
  if(!car||!car.engine) return null;
  var p=parseEngine(car.engine);
  if((p.electric&&!p.cyl&&!p.rotary)||car.thruster)
    return {kind:"ev",id:car.id,peakHz:evPeak(car,p),rise:0.34,disp:p.disp,
            why:"electric drive declared, no piston configuration"};
  if(p.hybrid)
    return {kind:"ev",id:car.id,peakHz:evPeak(car,p),rise:0.34,disp:p.disp,
            why:"hybrid drive declared (piston + electric)"};
  if(!p.cyl&&!p.rotary) return null; /* no configuration declared: unrevvable-by-data */
  var key=classKey(car,p);
  if(!(key in REDLINE)) return null;
  return {kind:"ice",id:car.id,key:key,config:p.rotary?"rotary":p.config,
    cyl:p.rotary?0:p.cyl,rotors:p.rotors||0,disp:p.disp,turbo:p.turbo,blown:p.blown,
    redline:REDLINE[key],idle:IDLE[key],rise:RISE[key],
    firePerRev:p.rotary?p.rotors:p.cyl/2};
}

/* ================= the gesture: one press, one driven envelope =================
   Keypoints are [timeSeconds, rpmFractionOfRedline]. Blip 1 rises to 0.97,
   kisses the limiter (two dips), falls to idle; blip 2 is the driver's
   second stab, to 0.78; then rest. Nothing sustains, nothing loops. */
function envelope(spec){
  var R=spec.rise, idleF=spec.kind==="ev"?0:(spec.idle/spec.redline), t=[], f=[];
  function P(dt,fr){ t.push((t.length?t[t.length-1]:0)+dt); f.push(fr); }
  if(spec.kind==="ev"){
    P(0,0); P(0.22,0); P(R,1.0); P(0.10,1.0); P(R*0.85,0); P(0.14,0);
    P(R*0.6,0.8); P(R*0.55,0); P(0.26,0);
  } else {
    P(0,idleF); P(0.30,idleF); P(R,0.97);
    P(0.07,0.90); P(0.07,0.965); P(0.07,0.905); P(0.07,0.95); /* limiter kiss */
    P(R*0.95,idleF); P(0.16,idleF);
    P(R*0.65,0.78); P(R*0.55,idleF); P(0.30,idleF);
  }
  return {t:t,f:f,dur:t[t.length-1]};
}
function fracAt(env,x){
  var t=env.t,f=env.f;
  if(x<=t[0]) return f[0];
  for(var i=1;i<t.length;i++){ if(x<=t[i]){ var u=(x-t[i-1])/(t[i]-t[i-1]); return f[i-1]+(f[i]-f[i-1])*u; } }
  return f[f.length-1];
}
/* load (throttle) follows the gesture: full on the rise, cut at the
   limiter, trailing on the fall — the exhaust and the rock read this. */
function loadAt(env,x){
  var f=fracAt(env,x), fp=fracAt(env,Math.max(0,x-0.045));
  var d=(f-fp)/0.045; /* fraction per second */
  var l=0.30+0.55*f+0.55*Math.max(0,d)/3.2-0.35*Math.max(0,-d)/2.6;
  return Math.max(0.06,Math.min(1,l));
}
function curve(env,fn,dur){
  var n=Math.max(16,Math.round(dur*100)), out=new Float32Array(n);
  for(var i=0;i<n;i++) out[i]=fn(env.dur*i/(n-1));
  return out;
}

/* ================= the synth core (any BaseAudioContext) =================
   buildGraph(ctx, dest, spec) -> voice. Every created node is registered
   in voice.nodes; every source carries a stop time <= dur+0.1; teardown()
   disconnects everything and is idempotent. The same builder serves the
   live showroom (sfx ctx + master) and the offline measurement harness. */
var liveNodes=0, totalPlays=0;
function buildGraph(ctx,dest,spec){
  var env=envelope(spec), dur=env.dur, nodes=[];
  function reg(n){ nodes.push(n); liveNodes++; return n; }
  function osc(type){ return reg(ctx.createOscillator()); }
  function gn(v){ var g=reg(ctx.createGain()); g.gain.value=v; return g; }
  var voiceGain=gn(0); voiceGain.connect(dest);
  var t0=ctx.currentTime+0.03;
  var noiseBuf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
  var nd=noiseBuf.getChannelData(0); for(var i=0;i<nd.length;i++) nd[i]=Math.random()*2-1;
  function noiseSrc(){ var s=reg(ctx.createBufferSource()); s.buffer=noiseBuf; s.loop=true; return s; }
  var sources=[];
  function fire(o,g){ o.connect(g); g.connect(voiceGain); sources.push(o); }
  if(spec.kind==="ev"){
    var fHz=function(x){ return 55+(spec.peakHz-55)*fracAt(env,x); };
    var o1=osc("sine"), g1=gn(0.30); o1.frequency.setValueCurveAtTime(curve(env,fHz,dur),t0,dur); fire(o1,g1);
    var o2=osc("sawtooth"), g2=gn(0.055); o2.frequency.setValueCurveAtTime(curve(env,function(x){return fHz(x)*1.004;},dur),t0,dur); fire(o2,g2);
    var o3=osc("sine"), g3=gn(0.10); o3.frequency.setValueCurveAtTime(curve(env,function(x){return fHz(x)*2.01;},dur),t0,dur); fire(o3,g3);
    var ns=noiseSrc(), hp=reg(ctx.createBiquadFilter()); hp.type="highpass"; hp.frequency.value=3200;
    var ng=gn(0); ng.gain.setValueCurveAtTime(curve(env,function(x){return 0.004+0.014*fracAt(env,x);},dur),t0,dur);
    ns.connect(hp); hp.connect(ng); ng.connect(voiceGain); sources.push(ns);
    voiceGain.gain.setValueCurveAtTime(curve(env,function(x){return 0.62*loadAt(env,x);},dur),t0,dur);
  } else {
    /* The envelope fraction IS rpm/redline (idle sits at idle/redline on
       the same line), so firing frequency = frac*redline/60*firesPerRev:
       idle firing rate at the idle keypoints, redline/60*firesPerRev at
       the top of the blip. This is the relation the harness verifies. */
    var fFire=function(x){ return fracAt(env,x)*spec.redline/60*spec.firePerRev; };
    var shaper=reg(ctx.createWaveShaper());
    var cN=256, cArr=new Float32Array(cN);
    for(var j=0;j<cN;j++){ var xx=j/(cN-1)*2-1; cArr[j]=(1+3)*xx/(1+3*Math.abs(xx)); }
    shaper.curve=cArr; shaper.oversample="2x"; shaper.connect(voiceGain);
    function fireTo(o,g){ o.connect(g); g.connect(shaper); sources.push(o); }
    var deep=spec.key==="V8-deep", rot=spec.key==="rotary";
    var s1=osc("sawtooth"), sg1=gn(rot?0.34:0.40);
    s1.frequency.setValueCurveAtTime(curve(env,fFire,dur),t0,dur); fireTo(s1,sg1);
    /* the sub-octave stays UNDER the fundamental (<= 1/3 of its gain):
       it is crank weight, not the pitch — if it ever outweighed the saw,
       the voice (and any honest measurement of it) would read an octave
       low. The lope LFO below carries the V8's unevenness instead. */
    var s2=osc("square"), sg2=gn(deep?0.13:(rot?0.06:0.09));
    s2.frequency.setValueCurveAtTime(curve(env,function(x){return fFire(x)/2;},dur),t0,dur); fireTo(s2,sg2);
    var s3=osc("sawtooth"), sg3=gn(rot?0.10:0.10);
    s3.frequency.setValueCurveAtTime(curve(env,function(x){return fFire(x)*2;},dur),t0,dur); fireTo(s3,sg3);
    if(spec.cyl===8){ /* cross-plane lope: AM at half the firing rate, V8 only */
      var lfo=osc("sine"), lg=gn(0); lfo.frequency.setValueCurveAtTime(curve(env,function(x){return fFire(x)/2;},dur),t0,dur);
      lg.gain.setValueCurveAtTime(curve(env,function(x){return 0.16*loadAt(env,x);},dur),t0,dur);
      lfo.connect(lg); lg.connect(sg1.gain); sources.push(lfo);
    }
    var ex=noiseSrc(), bp=reg(ctx.createBiquadFilter()); bp.type="bandpass"; bp.Q.value=0.9;
    bp.frequency.setValueCurveAtTime(curve(env,function(x){return 240+2300*fracAt(env,x);},dur),t0,dur);
    var eg=gn(0); eg.gain.setValueCurveAtTime(curve(env,function(x){return (deep?0.30:0.20)*loadAt(env,x);},dur),t0,dur);
    ex.connect(bp); bp.connect(eg); eg.connect(voiceGain); sources.push(ex);
    if(spec.turbo){ /* spool whistle: boost lags the gesture, per the house turbo law */
      var w=osc("sine"), wg=gn(0);
      w.frequency.setValueCurveAtTime(curve(env,function(x){return 480+3500*Math.pow(fracAt(env,Math.max(0,x-0.12)),1.6);},dur),t0,dur);
      wg.gain.setValueCurveAtTime(curve(env,function(x){return 0.035*Math.pow(fracAt(env,Math.max(0,x-0.12)),2);},dur),t0,dur);
      w.connect(wg); wg.connect(voiceGain); sources.push(w);
    }
    if(deep||rot){ /* limiter pops: events on the envelope's own dips, never a loop */
      var dipT=[]; for(var k2=1;k2<env.f.length-1;k2++){ if(env.f[k2]<env.f[k2-1]&&env.f[k2]<env.f[k2+1]&&env.f[k2]>0.85) dipT.push(env.t[k2]); }
      dipT.forEach(function(dt){
        var ps=noiseSrc(), pf=reg(ctx.createBiquadFilter()); pf.type="lowpass"; pf.frequency.value=850;
        var pg=gn(0); pg.gain.setValueAtTime(0.0001,t0+dt);
        pg.gain.exponentialRampToValueAtTime(0.5,t0+dt+0.012);
        pg.gain.exponentialRampToValueAtTime(0.0001,t0+dt+0.09);
        ps.connect(pf); pf.connect(pg); pg.connect(voiceGain);
        ps.start(t0+dt); ps.stop(t0+dt+0.12); ps._revStarted=true; sources.push(ps);
      });
    }
    voiceGain.gain.setValueCurveAtTime(curve(env,function(x){return 0.60*loadAt(env,x);},dur),t0,dur);
  }
  sources.forEach(function(s){ if(s._revStarted) return; try{ s.start(t0); s.stop(t0+dur+0.08); }catch(e){} });
  var torn=false;
  return { spec:spec, env:env, dur:dur, t0:t0, nodes:nodes, voiceGain:voiceGain,
    fracAt:function(x){ return fracAt(env,x); },
    loadAt:function(x){ return loadAt(env,x); },
    teardown:function(){
      if(torn) return; torn=true;
      sources.forEach(function(s){ try{ s.stop(); }catch(e){} });
      nodes.forEach(function(n){ try{ n.disconnect(); }catch(e){} liveNodes--; });
    } };
}

/* ================= live voice manager (showroom) =================
   Rides the sfx engine's own context + master via S.revBus() — the rev
   never opens a second context, and sfx's mute/night law governs it like
   every other cue (revBus() returns null while muted). One voice at a
   time: a new press, a car change, or leaving the showroom stops the
   current voice cleanly. */
var live=null;
function stop(){
  if(!live) return;
  var L=live; live=null;
  if(L.raf) cancelAnimationFrame(L.raf);
  try{ var t=L.bus.ctx.currentTime; L.voice.voiceGain.gain.cancelScheduledValues(t);
    L.voice.voiceGain.gain.setTargetAtTime(0,t,0.03); }catch(e){}
  setTimeout(function(){ L.voice.teardown(); if(L.hooks&&L.hooks.onEnd)L.hooks.onEnd(true); },140);
}
function play(car,hooks){
  var spec=specFor(car);
  if(!spec) return {ok:false,reason:"no-spec"};
  var S=window.__spoolSfx, bus=S&&S.revBus?S.revBus():null;
  if(!bus) return {ok:false,reason:"muted-or-no-audio"};
  stop();
  var voice=buildGraph(bus.ctx,bus.master,spec);
  totalPlays++;
  var L={bus:bus,voice:voice,carId:car.id,hooks:hooks||{},raf:0};
  live=L;
  var step=function(){
    if(live!==L) return;
    var x=bus.ctx.currentTime-voice.t0;
    if(x>=voice.dur+0.05){ live=null; voice.teardown(); if(L.hooks.onEnd)L.hooks.onEnd(false); return; }
    if(L.hooks.onFrac) L.hooks.onFrac(voice.fracAt(Math.max(0,x)),voice.loadAt(Math.max(0,x)));
    L.raf=requestAnimationFrame(step);
  };
  L.raf=requestAnimationFrame(step);
  return {ok:true,spec:spec,dur:voice.dur};
}
window.__spoolRev={ specFor:specFor, parseEngine:parseEngine, buildGraph:buildGraph,
  durationFor:function(spec){ return envelope(spec).dur; },
  play:play, stop:stop, active:function(){ return !!live; },
  debug:function(){ return {liveNodes:liveNodes,totalPlays:totalPlays,active:!!live,
    tables:{REDLINE:REDLINE,IDLE:IDLE,RISE:RISE}}; } };
})();
