// v7005 keep good parts: exhaust restored (owner Dec 16 23:08)
const fs=require('fs');let p=0,f=0;const ok=(c,m)=>{c?p++:f++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
const lock=fs.existsSync('marketing/good-parts-lock-2026-12-16.md')?fs.readFileSync('marketing/good-parts-lock-2026-12-16.md','utf8'):'';
ok(idx.includes('GOOD-PARTS LOCK: exhaust pops in EVERY staging phase incl idle'),'idle staging exhaust restored');
ok(idx.includes('phase==="idle"?0.55'),'idle flame floor present');
ok(idx.includes('rgba(0,90,255,.72)')&&idx.includes('saturated blue flame'),'player blue jet full strength');
ok(idx.includes('w*(0.34+0.28*Math.min(1.7,k))'),'exhaust length restored');
ok(idx.includes('EXH_TIP')&&idx.includes('_hazard')&&idx.includes('shock diamonds'),'locked exhaust system intact (anchors/hazard/nitro)');
ok(idx.includes('wheels.js?v=6981'),'locked wheels bake guard untouched');
ok(idx.includes('art/logo-primary-alpha.webp'),'locked primary logo untouched');
ok(lock.includes('keep all the good parts')||lock.includes('keep good parts')||lock.includes('GOOD-PARTS LOCK'),'good-parts lock doc written');
ok(lock.includes('Exhaust fire')&&lock.includes('Wheels')&&lock.includes('Attract'),'lock list covers exhaust/wheels/attract');
ok(sw.includes('spoolclub-v7005'),'version bump v7005');
ok(fs.existsSync('marketing/local-v7005-race-staging-1280x720-2026-12-16.png'),'real staging capture, exhaust visible');
console.log(p+'/'+(p+f));process.exit(f?1:0);
