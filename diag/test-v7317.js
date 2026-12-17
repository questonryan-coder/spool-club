// v7317 tire physics: Pacejka slip peak, heat window, load transfer,
// wrinkle, and whole-roster calibration preservation (0-60 + ET anchors).
const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const P=require('../physics.js');
// Pacejka shape: peak at slight slip, falls into spin
ok(Math.abs(P.tireMu(0.12)-1)<0.01,'mu peaks ~1.00 at 12% slip');
ok(P.tireMu(0.05)<P.tireMu(0.12),'mu climbs to peak');
ok(P.tireMu(0.3)<P.tireMu(0.12)&&P.tireMu(1)<P.tireMu(0.3),'mu falls past peak into spin');
ok(P.tireMu(1)>0.75&&P.tireMu(1)<0.9,'full spin mu ~0.84, not zero');
// heat window
ok(P.heatFactor(0.76)===1&&P.heatFactor(0.65)===1&&P.heatFactor(0.88)===1,'optimal heat = 1.00 exact');
ok(P.heatFactor(0)<1&&P.heatFactor(1.05)<1,'cold and overheated both lose grip');
ok(P.heatFactor(undefined)===1,'default heat optimal (solver untouched)');
// tire state: demand past cap spins up, grip cap drops below hard cap
const supra={id:'supra',hp:320,wt:1565,top:155,engine:'turbo'};
const prof=P.machineProfile(supra);
const easy=P.tireState(supra,prof,5,6,0.76), hard=P.tireState(supra,prof,5,40,0.76);
ok(easy.slip<0.12&&hard.slip>0.3,'slip grows past peak under excess demand');
ok(hard.gripCap<hard.cap,'overpowered tire loses grip below hard cap');
ok(hard.transfer>easy.transfer&&hard.rearLoad>0.5,'load transfers rear under launch');
ok(hard.frontLoad<hard.rearLoad,'front unloads');
ok(hard.wrinkle>0&&hard.wrinkle<=1,'sidewall wrinkle present, bounded');
const awd=P.tireState({id:'r35',hp:565,wt:1765,top:196,awd:true},P.machineProfile({id:'r35',hp:565,awd:true}),5,25,0.76);
ok(awd.drivenLoad===1,'AWD driven load = all four corners');
// whole roster calibration: ET anchor preserved under tire model
const src=fs.readFileSync('cars.js','utf8');
const cars=eval(src.replace('const CARS','var CARS')+';CARS');
let worst=0,checked=0;
for(const c of cars){ if(!c.zero||!c.top)continue;
  const m=P.machine(c.zero,c.top,c); checked++;
  const err=Math.abs(m.et-m.target)/m.target; if(err>worst)worst=err; }
ok(checked>=50,'roster checked: '+checked);
ok(worst<0.01,'quarter ET anchor within 1% whole roster, worst '+(worst*100).toFixed(2)+'%');
// wiring
const i=fs.readFileSync('index.html','utf8'),w=fs.readFileSync('wheels.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(i.includes('heat01:(rc===P?burnHeat/100:0.74)'),'burnout heat feeds tire model');
ok(i.includes('tire:_tire'),'tire state reaches wheel renderer');
ok(i.includes('transfer*4.5'),'pitch from real load transfer');
ok(w.includes('v*(1+slipRatio)/rM'),'wheel surface speed = ground x (1+slip)');
ok(w.includes('wrinkle grows contact patch'),'wrinkle visual wired');
ok(i.includes('physics.js?v=7317')&&i.includes('wheels.js?v=7317'),'version bumps');
ok(sw.includes('spoolclub-v7317')&&sw.includes('physics.js?v=7317'),'sw cache+shell');
console.log(`test-v7317 ${n-f}/${n} roster=${checked} worstET=${(worst*100).toFixed(2)}%`);
process.exit(f?1:0);
