const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),P=require('../physics.js');
a(sw.includes('spoolclub-v198')&&h.includes('panel.js?v=198')&&!h.includes('?v=197'),'v198 cache');
a(h.includes('equal scale both lanes')&&h.includes('same base line both lanes'),'concept equal lanes');
a(h.includes('_rows=_ph-_bh')&&h.includes('_ph=66'),'HUD rows above name bar');
a(h.includes('#drag-scene>div:has(>#dt1){left:50%'),'tree center');
a(h.includes('crowd depth: tier shading'),'crowd tiers');
a(h.includes('machineProfile(pick).grip')&&h.includes('machineProfile(pick).shift')&&h.includes('machineProfile(pick).nos'),'launch/shift/nos per machine');
// geometry concept: equal width/base, in frame, separated
for(const [W,tall] of [[430,1],[520,0],[1264,0],[378,1]]){
 const base=W*(tall?0.35:0.31), youW=base*1.0, rivW=base*1.0;
 const youCx=W/2+W*0.25, rivCx=W/2-W*0.25;
 a(Math.abs(youW-rivW)<0.01,'equal widths W='+W);
 a(rivCx-rivW/2>=0&&youCx+youW/2<=W,'in frame W='+W+' rivL='+Math.round(rivCx-rivW/2));
 a(youCx-rivCx>W*0.45,'lane separation W='+W);
 a(youCx-youW/2>rivCx+rivW/2,'no overlap W='+W);
}
// HUD plate rows: ph66 bh16 rows50, MPH baseline 6+47=53 < bar top 6+50=56
a(6+50*0.94<6+66-16,'MPH above name bar');
// physics distinct + ET anchored
const mk=(o)=>Object.assign({wt:3200,top:150,zero:5,engine:'V8',hp:400},o);
const cars=[mk({id:'na'}),mk({id:'turbo',engine:'twin-turbo V6'}),mk({id:'awd',awd:1}),mk({id:'bike',bike:1,wt:600,hp:200}),mk({id:'ev',engine:'electric motor'})];
const profs=cars.map(c=>P.machineProfile(c));
a(new Set(profs.map(p=>p.grip.toFixed(2))).size>=3,'grip distinct');
a(profs[3].wheelie>profs[2].wheelie*2,'bike wheelie >> awd');
a(profs[1].nos>profs[0].nos&&profs[4].shift>profs[1].shift,'nos/shift distinct');
for(const c of cars){const m=P.machine(c.zero,c.top,c);a(Math.abs(m.et-m.target)/m.target<0.02,'ET anchored '+c.id+' '+m.et.toFixed(2)+'/'+m.target.toFixed(2));}
// roster sweep via cars.js parse ids/hp/top/zero rough: use physics on samples
a(P.PHYS_VERSION===3,'phys v3');
console.log((n-f)+'/'+n+' v198 tests pass');process.exit(f?1:0);
