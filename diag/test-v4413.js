const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),at=fs.readFileSync('attract.js','utf8');
ok(sw.includes('spoolclub-v4413'),'sw v4413');
['rear stars soft radial','distant lights radial','flood lamp lens radial','gantry brand pink','billboard neon brand'].forEach(s=>ok(idx.includes('v4413 '+s),s));
ok(at.includes('v4413 attract crowd phone lights radial'),'attract phone lights');
ok(idx.includes('attract.js?v=4413')&&sw.includes('attract.js?v=4413'),'cache bust');
ok(!/pink[- ]slip/i.test(idx.replace(/pinkslip/gi,'')),'no pink-slip wording');
console.log(p+'/'+(p+f));process.exit(f?1:0);
