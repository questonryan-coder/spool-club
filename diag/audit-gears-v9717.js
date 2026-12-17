// v9717 GEAR AUDIT — all classes, all 96 machines.
// Questions: (1) do band ceilings make sense vs trap/top? (2) when does
// TOP END engage — near trap, or (old bug) at half trap with 1000+ ft to go?
// (3) can spam-tapping SHIFT short-shift to TOP END at low speed?
// Old model: gear advances on a TIME sweep (gearDur), speed-blind.
// New model: ceilings geometric in TRAP speed, exp 0.7 (physics.gearCeilings).
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
const PHYS=require(path.join(R,'physics.js'));
const src=fs.readFileSync(path.join(R,'cars.js'),'utf8');
const {CARS,MONSTERS}=new Function(src+';return {CARS:CARS,MONSTERS:MONSTERS};')();
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
// extract the REAL gearsFor + clsOf from index.html so the audit tracks the shipped code
const gf=idx.split('\n').find(l=>l.includes('function gearsFor(c)')).trim();
const cf=idx.match(/function clsOf\(c\)\{ return c\.cls\|\|\(c\.bike\?"bike":\(c\.kart\?"kart":"car"\)\); \}/)[0];
const gearsFor=new Function('PHYS','clsOf',gf+';return gearsFor;')(PHYS,new Function(cf+';return clsOf;')());
const etPerf=z=>6.4+1.30*z;
const effZero=c=>c.monster?Math.max(1.0,c.zero):Math.max(2.6,c.zero);
function gearDurStock(c,g){const sh=gearsFor(c)-1;if(sh<1)return 0;return Math.max(0.5,(etPerf(effZero(c))*0.55/sh)*(1-g*0.05));}
// old time-based run: shift at 80% of each gear's sweep (typical zone tap), no penalties
function oldTopEnd(c){
 const n=gearsFor(c),sh=n-1;if(sh<1)return null;
 const m=PHYS.machine(effZero(c),c.top,c),cap=c.top*0.44704;
 let v=0,x=0,t=0,g=0,gt=0;const dt=1/240;
 while(t<60){v+=PHYS.accelAt(m.A0,v,m.prof,cap,{tL:t,gear:g,gears:n,car:c,heat01:0.76})*dt;if(v>cap)v=cap;x+=v*dt;t+=dt;gt+=dt;
  if(g<sh&&gt>=gearDurStock(c,g)*0.8){g++;gt=0;if(g>=sh)return{mph:v*2.23694,t:t,ftToGo:(402.34-x)*3.281};}
  if(x>=402.34)return null;}
 return null;
}
let rows=[],flags={monsterBox:0,earlyTop:0,trapTop:0,bandBeyondTrap:0};
for(const c of CARS.concat(MONSTERS)){
 const n=gearsFor(c),cls=PHYS.clsOf(c),clsGears=(PHYS.CLASS[cls]||{}).gears;
 const trap=PHYS.quarterTrap?PHYS.quarterTrap(effZero(c),c.top,c):PHYS.simTo(PHYS.machine(effZero(c),c.top,c).A0,c.top,1,402.34,0,PHYS.machine(effZero(c),c.top,c).prof).v*2.23694;
 const ceilT=PHYS.gearCeilings?PHYS.gearCeilings(trap,c.top,n):[];
 const topEntry=n>=2?ceilT[n-2]*0.85:null; // mid-zone PERFECT-shift entry into TOP END (zone ~78-97% of last driven band)
 const old=oldTopEnd(c);
 const r={id:c.id,cls,n,clsGears,top:c.top,trap:+trap.toFixed(1),specTrap:c.trap||null,
   ceil:ceilT.map(v=>Math.round(v)),topEntry:topEntry?+topEntry.toFixed(1):null,
   topEntryPct:topEntry?+(topEntry/trap*100).toFixed(0):null,
   oldTopMph:old?+old.mph.toFixed(1):null,oldTopPct:old?+(old.mph/trap*100).toFixed(0):null,oldFt:old?Math.round(old.ftToGo):null};
 if(c.monster&&n!==clsGears)flags.monsterBox++;
 if(old&&old.mph/trap<0.70)flags.earlyTop++;
 if(trap>=c.top)flags.trapTop++;
 if(n>=2&&PHYS.gearAt(trap*0.44704,c.top*0.44704,PHYS.machineProfile(c),n)<n-1)flags.bandBeyondTrap++;
 rows.push(r);
}
console.log('machines:',rows.length);
console.log('FLAGS:',JSON.stringify(flags));
console.log('  monsterBox = monster UI gears != physics class gears (pre-fix defect)');
console.log('  earlyTop   = OLD time-sweep reaches TOP END below 70% of trap');
console.log('  bandBeyondTrap = physics gearAt (top-anchored) never reaches top gear by trap');
const rx=rows.find(r=>r.id==='rx7');
console.log('\nRX-7 FD:',JSON.stringify(rx));
console.log('\nWorst OLD TOP END (earliest vs trap):');
rows.filter(r=>r.oldTopPct!==null).sort((a,b)=>a.oldTopPct-b.oldTopPct).slice(0,10)
 .forEach(r=>console.log(' ',r.id,r.cls,'n='+r.n,'trap',r.trap,'top',r.top,'OLD top-end @',r.oldTopMph,'mph =',r.oldTopPct+'% trap,',r.oldFt,'ft to go | NEW entry',r.topEntry,'mph =',r.topEntryPct+'% trap','ceil',JSON.stringify(r.ceil)));
console.log('\nMonster box mismatches (UI gears vs class gears):');
rows.filter(r=>MONSTERS.some(m=>m.id===r.id)&&r.n!==r.clsGears).forEach(r=>console.log(' ',r.id,r.cls,'UI',r.n,'class',r.clsGears,'trap',r.trap,'top',r.top));
console.log('\nNew-model TOP END entry % of trap, by gear count:');
for(const n of [2,3,4,5,6,7,8]){const g=rows.filter(r=>r.n===n&&r.topEntryPct!==null);if(g.length)console.log(' n='+n,'count',g.length,'entry %trap min/max',Math.min(...g.map(r=>r.topEntryPct)),Math.max(...g.map(r=>r.topEntryPct)));}
fs.writeFileSync(__dirname+'/audit-gears-v9717.json',JSON.stringify(rows,null,1));
console.log('\nfull table -> diag/audit-gears-v9717.json');
