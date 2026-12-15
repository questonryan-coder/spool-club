const assert=require('assert');const fs=require('fs');const src=fs.readFileSync('cars.js','utf8');
const CARS=eval(src+';CARS'),MONSTERS=eval(src+';MONSTERS');
assert(CARS.length===49,'49 cars (2027 Skyline added)');
const cls=MONSTERS.filter(m=>m.cls); assert(cls.length===27,'27 class machines');
cls.forEach(m=>{assert(m.price>0&&m.sideArt&&m.art,m.id);assert(fs.existsSync(m.sideArt.split('?')[0]),m.id+' side');assert(fs.existsSync(m.art),m.id+' art');});
const VK=26,KD=0.00018,accelAt=(A0,v)=>Math.max(0.3,A0/(1+v/VK)-KD*v*v);
function simTo(A0,top,dist,topF,lf){let v=0,x=0,t=0,dt=0.01,cap=top*0.44704;while(t<120){v+=accelAt(A0,v)*(t<1?(lf||1):1)*(v>30?(topF||1):1)*dt;if(v>cap)v=cap;x+=v*dt;t+=dt;if(x>=dist)return{t,v:v*2.23694};}return{t:120,v:0};}
function solveA0(zero,top){let lo=2,hi=34,mid=10;for(let i=0;i<16;i++){mid=(lo+hi)/2;let v=0,t=0,dt=0.01,cap=top*0.44704;while(t<12){v+=accelAt(mid,v)*dt;if(v>cap)v=cap;t+=dt;if(v>=26.8)break;}if(t>zero)lo=mid;else hi=mid;}return mid;}
const tf=c=>c.stream?3.0:(c.rig?1.25:(c.bike?1.12:1)),lf=c=>c.hover?1.0:(c.sway?0.68:(c.rig?0.9:1.06));
const q=c=>simTo(solveA0(c.zero,c.top),c.top,402.34,tf(c),lf(c)),mile=c=>simTo(solveA0(c.zero,c.top),c.top,1609.34,tf(c),lf(c));
const jesko=MONSTERS.find(m=>m.id==='jeskov4e'),zr=MONSTERS.find(m=>m.id==='zr1xv4e');
console.log('apex Jesko q',q(jesko).t.toFixed(2),'ZR1X q',q(zr).t.toFixed(2));
cls.forEach(m=>console.log(m.cls,m.id,'q',q(m).t.toFixed(2),'mile',mile(m).t.toFixed(2),'@'+Math.round(mile(m).v)));
// Car apex: only Top Fuel exhibition may beat Jesko quarter; rocket/chariot/boat/train launch-poor
cls.filter(m=>m.cls!=='topfuel').forEach(m=>assert(q(m).t>q(jesko).t,m.id+' must not dethrone Jesko quarter'));
console.log('ALL CLASS TESTS PASS (Top Fuel = exhibition exception)');
