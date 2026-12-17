// v6333 femto-subpixel all wheels
const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const w=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8');
const D=JSON.parse(w.match(/var DATA=(\{.*\});\nvar STYLE/)[1]);
const wheels=Object.values(D).flatMap(e=>e.w);
ok(Object.keys(D).length===96&&wheels.length===202,'96 machines 202 wheels');
ok(wheels.every(t=>t.length>=4&&t.slice(0,4).every(v=>v>0&&v<1)),'all ellipse tuples sane');
ok(D.roadster2.w[1][0]===0.784597||Math.abs(D.roadster2.w[1][0]-.7846)<.001,'roadster front locked');
ok(idx.includes('wheels.js?v=6333'),'cache bust');
console.log((n-f)+'/'+n+' v6333 tests pass');process.exit(f?1:0);
