const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const w=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
const m=w.match(/"roadster2":\{"d":"awd","w":(\[\[.*?\]\])\}/);ok(!!m,'roadster2 data');
const d=m?JSON.parse(m[1]):[];
ok(d.length===2,'two wheels');
/* measured on 1455x360 sprite: rear(287.5,255) front(1192.5,255) r(102.5,100)px */
const exp=[[287.5/1455,255/360,102.5/1455,100/360],[1192.5/1455,255/360,102.5/1455,100/360]];
d.forEach((wh,i)=>exp[i].forEach((e,j)=>ok(Math.abs(wh[j]-e)<0.0002,'wheel'+i+' field'+j+' '+wh[j]+'~'+e.toFixed(5))));
ok(idx.includes('wheels.js?v=6573')&&sw.includes('spoolclub-v6573')&&sw.includes('wheels.js?v=6573'),'cache bust v6573');
ok(fs.existsSync('marketing/white-tesla-wheel-well-proof-v6573-2026-12-16.jpg'),'proof exists');
console.log(p+'/'+(p+f));process.exit(f?1:0)
