// v9717 GEAR AUDIT FIX — trap-anchored speed-coupled gears, RPM floor,
// monster box = physics class box. See diag/audit-gears-v9717.js for the
// full 96-machine before/after table.
const fs=require('fs'),path=require('path');let p=0,f=0;const ok=(n,c)=>{c?p++:f++;console.log((c?'PASS':'FAIL')+' '+n)};
const R=path.join(__dirname,'..');
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8'),sw=fs.readFileSync(path.join(R,'sw.js'),'utf8'),phys=fs.readFileSync(path.join(R,'physics.js'),'utf8');
const PHYS=require(path.join(R,'physics.js'));
const {CARS,MONSTERS}=new Function(fs.readFileSync(path.join(R,'cars.js'),'utf8')+';return {CARS:CARS,MONSTERS:MONSTERS};')();
const gf=idx.split('\n').find(l=>l.includes('function gearsFor(c)')).trim();
const cf=idx.match(/function clsOf\(c\)\{ return c\.cls\|\|\(c\.bike\?"bike":\(c\.kart\?"kart":"car"\)\); \}/)[0];
const gearsFor=new Function('PHYS','clsOf',gf+';return gearsFor;')(PHYS,new Function(cf+';return clsOf;')());
const effZero=c=>c.monster?Math.max(1.0,c.zero):Math.max(2.6,c.zero);

// --- static wiring ---
ok('sw v9717',sw.includes('spoolclub-v9717'));
ok('sw shell physics 9717',sw.includes('./physics.js?v=9717'));
ok('index physics bust 9717',idx.includes('physics.js?v=9717'));
ok('physics exports gearCeilings',typeof PHYS.gearCeilings==='function');
ok('physics exports quarterTrap',typeof PHYS.quarterTrap==='function');
ok('GEAR_EXP 0.7',PHYS.GEAR_EXP===0.7);
ok('speed-coupled tach (mph/ceiling)',idx.includes('(P.v*2.23694)/_gb.ceil[gear]*100'));
ok('old time-sweep pct gone',!idx.includes('(t-sweepSim)/dur*100'));
ok('RPM floor warning present',idx.includes('TOO EARLY — LET IT REV!')||idx.includes('TOO EARLY \\u2014 LET IT REV!'));
ok('RPM floor = min(55, zone start)',idx.includes('Math.min(55,shiftZone(pick,gear)[0])'));
ok('monster box = class box',idx.includes('if(c&&c.monster) return ((PHYS.CLASS[clsOf(c)]||{}).gears)||6'));
ok('gearDur single-speed guard',idx.includes('if(sh<1) return 1'));
ok('TOP END meter only in final gear',idx.includes('(nosUsed||gear>=shiftsFor(pick))?null:nosWindow(pick,gear)'));
ok('single-speed TOP END at launch',idx.includes('Single-speed')&&idx.includes('shiftsFor(pick)<1'));
ok('captures exist',fs.existsSync(path.join(R,'marketing/local-v9717-gears-midbox-412x915-2026-12-17.png'))&&fs.existsSync(path.join(R,'marketing/local-v9717-gears-topend-412x915-2026-12-17.png')));
ok('parked untouched',fs.readFileSync(path.join(R,'wheels.js'),'utf8').includes('parked:true,original:true,extraction:false'));

// --- functional: band law over the whole roster ---
let badMono=0,badEntry=0,badTop=0,badTrap=0,minEntry=9,maxEntry=0;
for(const c of CARS.concat(MONSTERS)){
 const n=gearsFor(c),trap=PHYS.quarterTrap(effZero(c),c.top,c),ceil=PHYS.gearCeilings(trap,c.top,n);
 if(!(trap>0)||trap>c.top+1.5)badTrap++;
 if(n<2)continue;
 for(let i=1;i<ceil.length;i++)if(ceil[i]<ceil[i-1])badMono++;
 if(Math.abs(ceil[n-1]-Math.max(c.top,trap))>0.6)badTop++;
 const entry=ceil[n-2]*0.85/trap; // mid-zone PERFECT-shift entry into TOP END
 if(entry<0.82||entry>1.0)badEntry++;
 minEntry=Math.min(minEntry,entry);maxEntry=Math.max(maxEntry,entry);
 // spam floor: even chaining minimum-floor taps, TOP END entry >= 0.55 * last driven ceiling
 if(0.55*ceil[n-2]/trap<0.5)badEntry++;
}
ok('roster trap sane (0 < trap <= top)',badTrap===0);
ok('ceilings monotonic roster-wide',badMono===0);
ok('final ceiling = top speed roster-wide',badTop===0);
ok('TOP END entry 82-100% of trap roster-wide (min '+(minEntry*100).toFixed(0)+'%, max '+(maxEntry*100).toFixed(0)+'%)',badEntry===0);

// --- functional: the owner's exact case ---
const rx=CARS.find(c=>c.id==='rx7'),nRx=gearsFor(rx),trapRx=PHYS.quarterTrap(effZero(rx),rx.top,rx),ceilRx=PHYS.gearCeilings(trapRx,rx.top,nRx);
ok('RX-7 has 5 gears',nRx===5);
ok('RX-7 trap ~115 ('+trapRx.toFixed(1)+')',trapRx>108&&trapRx<122);
ok('RX-7 ceilings 37/61/80/125/156 ('+ceilRx.map(Math.round).join('/')+')',Math.abs(ceilRx[0]-37)<3&&Math.abs(ceilRx[1]-61)<3&&Math.abs(ceilRx[2]-80)<3&&Math.abs(ceilRx[3]-125)<4&&ceilRx[4]===156);
ok('RX-7 TOP END entry ~106 mph, not 56 ('+(ceilRx[3]*0.85).toFixed(0)+')',ceilRx[3]*0.85>98&&ceilRx[3]*0.85<112);
// --- functional: monster boxes ---
ok('Mach Needle single-speed (rocket)',gearsFor(MONSTERS.find(c=>c.id==='machneedle'))===1);
ok('Nitro Queen single-speed (topfuel)',gearsFor(MONSTERS.find(c=>c.id==='nitroqueen'))===1);
ok('Dune Reins 2 gears (chariot)',gearsFor(MONSTERS.find(c=>c.id==='dunereins'))===2);
ok('Apex Formula 8 gears (formula)',gearsFor(MONSTERS.find(c=>c.id==='apexformula'))===8);
ok('Chromerig 6 gears (rig)',gearsFor(MONSTERS.find(c=>c.id==='chromerig'))===6);
console.log(p+'/'+(p+f));process.exit(f?1:0);
