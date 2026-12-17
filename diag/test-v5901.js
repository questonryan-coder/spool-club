const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),
 pj=fs.readFileSync('phonejoin.js','utf8'),join=fs.readFileSync('join.html','utf8');
const P=require('../phonejoin.js');
// logo law: one big hero, contained, duplicates removed
ok(sw.includes('spoolclub-v5901'),'v5901 cache');
ok(idx.includes('ONE big hero turbo-O logo per surface'),'logo law css');
ok(idx.includes('#intro{background:#05070a!important}'),'intro opaque, no stack-through');
ok(idx.includes('body:not([data-arcade-screen="home"]) #modepills'),'pills off non-home (shop clean)');
ok(idx.includes('63.75dvh'),'hero logo contained dominant');
for(const file of ['trailer.html','watch.html']){
  const s=fs.readFileSync(file,'utf8');
  ok((s.match(/logo-primary/g)||[]).length===1,file+' one logo only');}
// pure logic
ok(/^[A-HJ-KM-NP-Z2-9]{4}$/.test(P.roomCode(()=>0.5)),'room code unambiguous 4');
ok(P.effectiveTs(1000,2000)===1850,'compensation capped 150ms');
ok(P.effectiveTs(1900,2000)===1900,'honest latency fully credited');
ok(P.effectiveTs(2100,2000)===2000,'future claim no credit');
const off=P.clockOffset([{t0:1000,t1:6050,t2:1100},{t0:2000,t1:7060,t2:2120},{t0:3000,t1:8040,t2:3080}]);
ok(Math.abs(off-5000)<30,'clock offset median ~5000 got '+off);
// simulated two-client: controller clock +5000 ahead, host validator + audit log
const green=100000,validate=P.makeValidator(),log=[];
const ctrl=[['launch',green+180],['shift',green+2100],['shift',green+3900],['nitro',green+4300],['shift',green+5600]];
let seq=0;
for(const [kind,hostTs] of ctrl){
  const arrival=hostTs+70; // 70ms network
  const v=validate({kind,seq:++seq,ts:hostTs},arrival);
  ok(v.ok,'input accepted '+kind);
  log.push({kind,effTs:v.effTs});
}
const g1=P.gradeLog(log,green),g2=P.gradeLog(log,green);
ok(Math.abs(g1.react-0.180)<0.001,'reaction judged on tap time 0.180 got '+g1.react);
ok(JSON.stringify(g1)===JSON.stringify(g2),'deterministic audit re-sim identical');
ok(g1.shifts===3&&g1.nitro&&!g1.foul,'grades shifts/nitro/no foul');
// anti-cheat
const v2=P.makeValidator();
ok(!v2({kind:'et',seq:1,ts:1000},1100).ok,'result-kind rejected (inputs only)');
ok(v2({kind:'shift',seq:1,ts:1000},1100).ok,'first shift ok');
ok(!v2({kind:'shift',seq:1,ts:1200},1300).ok,'replay seq rejected');
const v3=P.makeValidator();let rateOk=true;
for(let i=1;i<=9;i++){const r=v3({kind:'shift',seq:i,ts:1000+i*10},1000+i*10);if(i<=8&&!r.ok)rateOk=false;if(i===9&&r.ok)rateOk=false;}
ok(rateOk,'rate limit 8/sec');
// wiring / flag / store safety
ok(pj.includes('controller page never hosts'),'flag off = solo untouched');
ok(pj.includes('CHALLENGER?')&&pj.includes('SCAN TO RACE'),'challenger card');
ok(pj.includes('first race FREE')||pj.includes('FREE first race'),'first race free');
ok(!/stripe|buy\.|checkout/i.test(pj+join),'no purchase doors in P2 (store-safe)');
ok(idx.includes('window.__spoolP2={')&&idx.includes('__p2Armed'),'host hooks wired');
ok(idx.includes('phonejoin.js?v=5901')&&sw.includes('phonejoin.js?v=5901'),'cache-bust phonejoin');
ok(['btn-select','btn-updown','btn-shift','btn-nitro'].every(x=>join.includes(x)),'controller exactly four buttons');
ok(join.includes('YOU ARE LANE 2'),'lane identity');
console.log(p+'/'+(p+f));process.exit(f?1:0);
