const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),rf=fs.readFileSync('racefs.js','utf8');
ok(sw.includes('spoolclub-v5685')&&idx.includes('racefs.js?v=5685'),'v5685 cache');
ok(idx.includes('body.race-running #drag-call')&&idx.includes('ticker hard-off during pass'),'ticker hard-off index');
ok(rf.includes('ticker hard-off pass'),'ticker hard-off racefs last sheet');
ok(idx.includes('id="modepills"')&&idx.includes('data-door="banana-arcade"'),'brand hierarchy + doors intact');
ok(fs.existsSync('marketing/brand-architecture-map-2026-12-16.md'),'brand map saved');
ok(!/pink[- ]slip/i.test(idx.replace(/pinkslip/gi,'')),'no pink-slip wording');
console.log(p+'/'+(p+f));process.exit(f?1:0);
