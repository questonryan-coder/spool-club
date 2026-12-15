// v131 physics v2 + sound pack + true scale diag.
// Balance law: quarter ET within 1% of legacy for EVERY machine, spec
// 0-60 reproduced, kings unchanged. Deterministic fixed-step.
const fs=require('fs'),vm=require('vm');
let fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+' '+m);if(!c)fail++};
const P=require('../physics.js');
eval(fs.readFileSync('cars.js','utf8').replace('const CARS','global.CARS').replace('const MONSTERS','global.MONSTERS'));
const html=fs.readFileSync('index.html','utf8'),att=fs.readFileSync('attract.js','utf8'),
      sw=fs.readFileSync('sw.js','utf8'),sfx=fs.readFileSync('sfx.js','utf8');
ok(html.includes('<script src="physics.js"></script>')&&html.includes('<script src="sfx.js"></script>'),'index wires physics+sfx');
ok(sw.includes('spoolclub-v131')&&sw.includes("'./physics.js'")&&sw.includes("'./sfx.js'"),'SW v131 shell+fresh');
ok(html.includes('phys:PHYS.PHYS_VERSION'),'leaderboard submissions tag phys:2');
ok(html.includes('PHYS.STEP'),'fixed-step race loop');
ok(att.includes('__spoolPhys')&&att.includes('scaleOf'),'attract physics+scale');
ok(!/localStorage\.setItem|spoolclub_(coins|garage|drag|bestet)/.test(sfx),'sfx writes no save keys');
ok(sfx.includes('spoolclub_muted'),'sfx respects global mute');

const all=[...CARS,...MONSTERS];
let worstQ=0,worstZ=0,rows=[];
for(const c of all){
  const m=P.machine(c.zero,c.top,c);
  const q=P.simTo(m.A0,c.top,1,402.34,0,m.prof).t;
  const legacy=P.legacyET(c.zero,c.top,402.34);
  worstQ=Math.max(worstQ,Math.abs(q-legacy)/legacy);
  if(c.top*0.44704>=26.8){
    let v=0,t=0;const cap=c.top*0.44704;
    while(t<14&&v<26.8){v+=P.accelAt(m.A0,v,m.prof,cap,{tL:t})*P.STEP;if(v>cap)v=cap;t+=P.STEP;}
    worstZ=Math.max(worstZ,Math.abs(t-c.zero));
  }
  rows.push({id:c.id,q,real:CARS.includes(c)});
}
ok(worstQ<0.01,'quarter ET drift vs v130 <1% roster-wide (worst '+(worstQ*100).toFixed(3)+'%)');
ok(worstZ<0.02,'spec 0-60 reproduced (worst err '+worstZ.toFixed(3)+'s)');
rows.sort((a,b)=>a.q-b.q);
ok(rows[0].id.startsWith('nitro')&&rows[1].id.startsWith('nitro'),'Top Fuel pair still quarter kings: '+rows[0].id+' '+rows[0].q.toFixed(2));
ok(rows[2].id==='jeskov4e','Jesko V4-E next, only Top Fuel beats it: '+rows[2].q.toFixed(2));
const real=rows.filter(r=>r.real);
ok(real[0].id==='zr1'&&Math.abs(real[2].q-real[3].q)<0.01&&[real[2].id,real[3].id].includes('jesko'),'real-car order preserved (ZR1 king, Jesko/Venom dead tie as legacy)');
// determinism: same inputs, same ET, any step subdivision
const jc=all.find(c=>c.id==='jeskov4e'),jm=P.machine(jc.zero,jc.top,jc);
function run(h){let v=0,x=0,t=0;const cap=jc.top*0.44704;
  while(x<402.34&&t<30){v+=P.accelAt(jm.A0,v,jm.prof,cap,{tL:t})*h;if(v>cap)v=cap;x+=v*h;t+=h;}return t;}
ok(Math.abs(run(P.STEP)-run(P.STEP))===0,'deterministic repeat');
ok(Math.abs(run(1/60)-run(P.STEP))<0.02,'frame-rate independence 60Hz vs 240Hz');
// physics features actually bite
const car=P.CLASS.car;
ok(P.accelAt(60,0,car,100,{tL:5})<=car.trac+0.01,'traction cap binds launch');
ok(P.accelAt(20,80,P.CLASS.rig,100,{tL:5})<P.accelAt(20,80,P.CLASS.rocket,200,{tL:5}),'aero drag: rig < rocket at speed');
const boat=P.CLASS.boat;
ok(P.accelAt(20,5,boat,100,{tL:0})<P.accelAt(20,5,boat,100,{tL:3}),'boat launch ramp (planing)');
ok(P.boostFactor(1.35,2.6,2.6,3.5,car)===1&&P.boostFactor(1.35,3.0,2.6,3.5,car)>1.3,'nitrous ramps in, no square wave');
ok(P.powerband(10,100,car,0,7)!==P.powerband(60,100,car,4,7),'powerband varies through gears');
// true relative scale
const sc=id=>P.scaleOf(all.find(c=>c.id===id));
ok(sc('maglevneedle').disp>1.8&&sc('superkart').disp<0.7,'train huge, kart tiny');
ok(sc('jesko').disp>0.98&&sc('jesko').disp<1.05,'car = 1.0 reference');
ok(sc('nitromonster').disp>1.4&&sc('bandit1216').disp<0.75,'top fuel long, bike small');
ok(sc('crushking').tall&&sc('stackrig').tall&&!sc('jesko').tall,'tall class: truck/rig yes, car no');
ok(sc('ackattack').len>sc('bandit1216').len,'streamliner longer than bike (real dims)');

// sfx behavior with mocked WebAudio
function harness(store){
  const oscs=[],listeners={};
  class Param{constructor(v){this.value=v||0;}setValueAtTime(){}exponentialRampToValueAtTime(){}setTargetAtTime(){}cancelScheduledValues(){}}
  class AC{constructor(){this.currentTime=5;this.sampleRate=44100;this.state='suspended';this.destination={};}
    resume(){this.state='running';return Promise.resolve();}
    createGain(){return{gain:new Param(1),connect(){}};}
    createOscillator(){const o={type:'',frequency:new Param(440),connect(){},start(){},stop(){}};oscs.push(o);return o;}
    createBiquadFilter(){return{type:'',frequency:new Param(1000),Q:new Param(1),connect(){}};}
    createDynamicsCompressor(){return{threshold:new Param(0),ratio:new Param(1),attack:new Param(0),release:new Param(0),connect(){}};}
    createBuffer(c,len){return{getChannelData:()=>new Float32Array(len)};}
    createBufferSource(){const s={buffer:null,loop:false,connect(){},start(){},stop(){}};oscs.push(s);return s;}}
  const sandbox={console,setInterval:()=>7,clearInterval:()=>{},setTimeout:(f)=>0,
    localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=v;}},
    document:{addEventListener:(ev,f)=>{listeners[ev]=f;}},
    AudioContext:AC,Date};
  sandbox.window=sandbox;
  vm.createContext(sandbox);vm.runInContext(sfx,sandbox);
  return {S:sandbox.__spoolSfx,oscs,listeners};
}
let h=harness({});
ok(h.S.click()&&h.oscs.length>0,'menu click sounds');
const n0=h.oscs.length;h.S.coin();h.S.unlock();h.S.burnout(80);h.S.sticky();h.S.smokeOut();
h.S.perfectShift(3);h.S.missedShift('REDLINE');h.S.win();h.S.lose();h.S.crowdSwell(1);h.S.turboSpool(90);
ok(h.oscs.length>n0+15,'full pack voices fire ('+(h.oscs.length-n0)+' nodes)');
ok(h.S.heartbeatStart()&&h.S.state().heartbeat,'heartbeat starts');h.S.heartbeatStop();
ok(!h.S.state().heartbeat,'heartbeat stops');
let hm=harness({spoolclub_muted:'true'});
ok(hm.S.coin()===false&&hm.oscs.length===0,'muted: silence, no context');
// wiring present in index
for(const k of ['burnout(burnHeat)','sticky()','perfectShift(shiftStreak)','missedShift(','heartbeatStart','crowdSwell(','turboSpool(needle)','__spoolSfx.unlock','__spoolSfx.win','__spoolSfx.lose'])
  ok(html.includes(k),'wired: '+k);
console.log(fail?'FAILURES '+fail:'ALL PASS');process.exit(fail?1:0);
