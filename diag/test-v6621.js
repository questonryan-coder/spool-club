const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),nav=fs.readFileSync('nav.js','utf8'),w=fs.readFileSync('wheels.js','utf8');
ok(!idx.includes('VIVID BRAND RESTORE')&&!idx.includes('saturate(1.3)'),'vivid layer removed');
ok(!nav.includes('rgba(255,46,166,.45)')&&nav.includes('background:#0a1224'),'original nav chrome');
ok(idx.includes('art/logo-primary-alpha.webp'),'original logo asset');
ok(idx.includes('wheels.js?v=6621')&&idx.includes('nav.js?v=6621')&&sw.includes('spoolclub-v6621'),'cache bust v6621');
const m=w.match(/"roadster2":\{"d":"awd","w":(\[\[.*?\]\])\}/);const d=m?JSON.parse(m[1]):[];
ok(d.length===2&&Math.abs(d[0][0]-304.5/1455)<0.0002&&Math.abs(d[1][0]-1167/1455)<0.0002,'v6597 wheel fit kept');
console.log(p+'/'+(p+f));process.exit(f?1:0)
