// v7125 true relative car scale: every roster id has real dims, width
// ratio == real length ratio through car range, soft cap only beyond.
const fs=require('fs'),PHYS=require('../physics.js');
let s=fs.readFileSync(__dirname+'/../cars.js','utf8');
let ids=[...s.matchAll(/\{id:"([^"]+)"/g)].map(m=>m[1]);
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m));};
ok(ids.length===96,'roster 96 got '+ids.length);
ok(ids.every(id=>PHYS.scaleOf({id}).len>0),'all ids have dims');
ok(ids.filter(id=>id!=='r34').every(id=>PHYS.scaleOf({id}).len!==4.6),'no generic 4.6 fallback');
const ratio=(a,b)=>PHYS.scaleOf({id:a}).disp/PHYS.scaleOf({id:b}).disp;
ok(Math.abs(ratio('bentley','supra')-4.85/4.52)<0.001,'Bentley/Supra true ratio');
ok(Math.abs(ratio('raptor','biturbo')-5.89/4.15)<0.001,'Raptor/Biturbo true ratio');
ok(Math.abs(ratio('hazardcrx','supra')-3.76/4.52)<0.001,'CR-X/Supra true ratio');
ok(PHYS.scaleOf({id:'bandit1216'}).disp<0.5,'bike about half a car');
ok(PHYS.scaleOf({id:'superkart'}).disp<0.45,'kart tiny');
ok(PHYS.scaleOf({id:'nitromonster'}).disp>1.6,'top fuel huge');
ok(PHYS.scaleOf({id:'maglevneedle'}).disp<=1.95,'train lane-capped');
ok(PHYS.scaleOf({id:'wagoneer'}).tall&&PHYS.scaleOf({id:'raptor'}).tall,'tall class wagoneer/raptor');
ok(!PHYS.scaleOf({id:'supra'}).tall,'supra not tall');
console.log(`test-v7125 ${pass}/${pass+fail}`);process.exit(fail?1:0);
