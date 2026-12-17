const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(sw.includes('spoolclub-v5709'),'v5709 cache');
ok(idx.includes('#modelinks{display:none!important}'),'duplicate modelinks removed');
ok(idx.includes('id="modepills"')&&idx.includes('ticker hard-off during pass'),'pills + ticker law intact');
ok(idx.includes('body.race-live .club-doors'),'doors never mid-race');
console.log(p+'/'+(p+f));process.exit(f?1:0);
