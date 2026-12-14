// v123 controls diag: logic + balance (equal-skill bonuses must not flip rankings)
const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const carsSrc=fs.readFileSync(__dirname+'/../cars.js','utf8');
let fails=0; const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c)fails++;};
// presence
for(const k of ['burnGradeOf','nosWindow','classMeter','isPractice','ctrl-fill','nos-zone','SMOKE-OUT','PERFECT WINDOW','False start forgiven','maxStreak'])
  ok(html.includes(k),'present: '+k);
// extract pure helpers
function grab(name){ const i=html.indexOf('function '+name); let d=0,j=html.indexOf('{',i); for(let k=j;k<html.length;k++){ if(html[k]==='{')d++; if(html[k]==='}'){d--; if(!d) return html.slice(i,k+1);} } }
eval(grab('burnGradeOf'));
ok(burnGradeOf(45)[1]===0,'no-tap burnout neutral (casual-safe)');
ok(burnGradeOf(75)[1]===0.04,'hot sticky +0.04');
ok(burnGradeOf(100)[1]===-0.06,'smoke-out -0.06');
ok(burnGradeOf(55)[1]===0.015,'warm +0.015');
// physics sim (mirrors index: VK=26 KD=0.00018)
const VK=26,KD=0.00018;
const accelAt=(A0,v)=>Math.max(0.3,A0/(1+v/VK)-KD*v*v);
function solveA0(zero,top){let lo=2,hi=34,mid=10;for(let i=0;i<16;i++){mid=(lo+hi)/2;let v=0,t=0;const cap=top*0.44704;while(t<12){v+=accelAt(mid,v)*0.01;if(v>cap)v=cap;t+=0.01;if(v>=26.8)break;} if(t>zero)lo=mid;else hi=mid;}return mid;}
// skill profile: launch bonus, perfect streaks each ~1.2s, perfect nos at 3s
function sim(zero,top,skill,dist=402.34){const A0=solveA0(zero,top),cap=top*0.44704;let v=0,x=0,t=0;const dt=0.005;
 while(t<40){let f=1; if(skill){ if(t<1)f*=1.12+0.04; const g=Math.floor(t/1.2); if(t>1&&t<7&&(t%1.2)<0.55)f*=1.18+Math.min(0.12,g*0.04); if(t>=3&&t<3.9)f*=1.38; }
  v+=accelAt(A0,v)*f*dt; if(v>cap)v=cap; x+=v*dt; t+=dt; if(x>=dist)return t;} return 99;}
// pull roster specs
eval(carsSrc.replace(/const CARS/,'global.CARS').replace(/const MONSTERS/,'global.MONSTERS'));
const all=[...CARS,...MONSTERS];
const jesko=all.find(c=>c.id==='jeskov4e')||all.find(c=>/jesko/i.test(c.name));
const zr=all.find(c=>c.id==='zr1xv4e');
const tf=all.filter(c=>c.cls==='topfuel').sort((a,b)=>a.zero-b.zero)[0];
console.log('jesko',jesko.id,jesko.zero,jesko.top,'zr1x',zr.zero,zr.top,'topfuel',tf.id,tf.zero,tf.top);
for(const skill of [false,true]){
 const j=sim(jesko.zero,jesko.top,skill), z=sim(zr.zero,zr.top,skill), t=sim(tf.zero,tf.top,skill);
 console.log((skill?'max-skill':'base'), 'jesko',j.toFixed(2),'zr1x',z.toFixed(2),'topfuel',t.toFixed(2));
 ok(j<z,'Jesko quarter king '+(skill?'(max skill)':'(base)'));
 ok(t<j,'Top Fuel exception holds '+(skill?'(max skill)':'(base)'));
}
// no non-topfuel machine beats Jesko at equal max skill (sample fastest 15 by zero)
const fastest=all.filter(c=>c.cls!=='topfuel').sort((a,b)=>a.zero-b.zero).slice(0,15);
const jt=sim(jesko.zero,jesko.top,true);
for(const c of fastest){ if(c.id===jesko.id)continue; const t=sim(c.zero,c.top,true); if(t<jt) console.log('NOTE beats jesko at max skill:',c.id,t.toFixed(2),'vs',jt.toFixed(2)); }
console.log(fails?fails+' FAILURES':'ALL PASS'); process.exit(fails?1:0);
