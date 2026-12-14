const assert=require('assert');
// Two-Wheel Twin Monsters balance + roster test (v121)
const fs=require('fs');
const src=fs.readFileSync('cars.js','utf8');
const CARS=eval(src+';CARS'), MONSTERS=eval(src+';MONSTERS');
const bikes=MONSTERS.filter(m=>m.bike), monsters=MONSTERS.filter(m=>!m.bike&&!m.cls);
assert(CARS.length===48,'48 real cars unchanged');
assert(monsters.length===8,'8 monster cars unchanged');
assert(bikes.length===10,'10 bikes');
const ids=['ackattack','lightningbolt','hassserafini','salvanoscbx','bandit1216','twinfang'];
ids.forEach(id=>assert(bikes.some(b=>b.id===id),'has '+id));
bikes.forEach(b=>{assert(b.price>0&&b.sideArt&&b.art&&b.wt,b.id+' complete');assert(fs.existsSync(b.sideArt.split('?')[0]),b.id+' sideArt exists');assert(fs.existsSync(b.art),b.id+' art exists');});
// physics replica from index.html
const VK=26,KD=0.00018;
const accelAt=(A0,v)=>Math.max(0.3,A0/(1+v/VK)-KD*v*v);
function simTo(A0,top,skill,dist,topF){let v=0,x=0,t=0,dt=0.01,cap=top*0.44704;while(t<60){v+=accelAt(A0,v)*skill*(v>30?(topF||1):1)*dt;if(v>cap)v=cap;x+=v*dt;t+=dt;if(x>=dist)return{t,v:v*2.23694};}return{t:60,v:0};}
function solveA0(zero,top){let lo=2,hi=34,mid=10;for(let i=0;i<16;i++){mid=(lo+hi)/2;let v=0,t=0,dt=0.01,cap=top*0.44704;while(t<12){v+=accelAt(mid,v)*dt;if(v>cap)v=cap;t+=dt;if(v>=26.8)break;}if(t>zero)lo=mid;else hi=mid;}return mid;}
const tf=c=>c.stream?3.0:(c.bike?1.12:1); const q=c=>simTo(solveA0(c.zero,c.top),c.top,1,402.34,tf(c));
const mile=c=>simTo(solveA0(c.zero,c.top),c.top,1,1609.34,tf(c));
const jesko=monsters.find(m=>m.id==='jeskov4e'), zr=monsters.find(m=>m.id==='zr1xv4e');
console.log('apex Jesko quarter',q(jesko).t.toFixed(2),'ZR1X',q(zr).t.toFixed(2));
bikes.forEach(b=>console.log(b.id,'quarter',q(b).t.toFixed(2)+'s @'+Math.round(q(b).v),'mile',mile(b).t.toFixed(2)+'s @'+Math.round(mile(b).v)));
// apex unchanged: no bike beats Jesko quarter; streamliners win mile trap
bikes.forEach(b=>assert(q(b).t>q(jesko).t,b.id+' does not dethrone Jesko quarter'));
assert(mile(bikes.find(b=>b.id==='ackattack')).t<mile(jesko).t,'Ack Attack mile ET king, Jesko quarter king');
assert(mile(bikes.find(b=>b.id==='lightningbolt')).v>mile(zr).v,'Lightning Bolt mile trap > ZR1X');
console.log('ALL BIKE TESTS PASS');
