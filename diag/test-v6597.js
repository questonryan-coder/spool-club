const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const w=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),nav=fs.readFileSync('nav.js','utf8');
const m=w.match(/"roadster2":\{"d":"awd","w":(\[\[.*?\]\])\}/);ok(!!m,'roadster2 data');
const d=m?JSON.parse(m[1]):[];
ok(d.length===2&&d.every(wh=>wh.length===4),'two wheels, no dead 5th field');
/* bottom-half dark-tire circle fit on 1455x360 sprite: rear(304.5,241,r116) front(1167,246,r110.5) */
const exp=[[304.5/1455,241/360,116/1455,116/360],[1167/1455,246/360,110.5/1455,110.5/360]];
d.forEach((wh,i)=>exp[i].forEach((e,j)=>ok(Math.abs(wh[j]-e)<0.0002,'wheel'+i+' field'+j)));
ok(idx.includes('wheels.js?v=6597')&&idx.includes('nav.js?v=6597')&&sw.includes('spoolclub-v6597')&&sw.includes('wheels.js?v=6597'),'cache bust v6597');
ok(idx.includes('VIVID BRAND RESTORE')&&idx.includes('saturate(1.3)')&&nav.includes('rgba(255,46,166,.45)'),'vivid branding');
ok(fs.existsSync('marketing/white-tesla-wheel-well-proof-v6597-2026-12-16.jpg'),'proof exists');
console.log(p+'/'+(p+f));process.exit(f?1:0)
