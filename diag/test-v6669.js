const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const idx=fs.readFileSync('index.html','utf8'),wh=fs.readFileSync('wheels.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(idx.includes('--cab-h:calc(var(--cab-btn,72px) + 52px)!important'),'laptop deck reserve slim, no empty band');
ok(idx.includes('Math.min(122,Math.max(96,W*.195))'),'lane plates wide enough');
ok(idx.includes('g.measureText(_nm).width>_pw-40'),'plate name fit inset from angled cut');
ok(idx.includes('_lineClearOfCars(_sy,_sx2'),'speed lines masked off cars');
ok(idx.includes('_lineClearOfCars(_midY+1.3,0,W)'),'lane line breaks around cars');
ok(wh.includes('bcx.globalAlpha=1/(k+1)'),'blur disc true average, solid not ghost');
ok(!wh.includes("bcx.globalAlpha=1/24"),'old 64% alpha ghost disc gone');
ok(wh.includes('createRadialGradient(0,0,0,0,0,p.r)'),'smoke soft radial puff');
ok(!wh.includes("g.ellipse(p.x,p.y,p.r,p.r*.72"),'flat ghost smoke disc gone');
ok(idx.includes('wheels.js?v=6669')&&sw.includes('spoolclub-v6669')&&sw.includes('wheels.js?v=6669'),'cache bust v6669');
console.log(p+'/'+(p+f));process.exit(f?1:0)
