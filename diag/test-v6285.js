// v6285 white Roadster exact ellipse wheel alignment
const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const w=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8');
const D=JSON.parse(w.match(/var DATA=(\{.*\});\nvar ang/)[1]);
ok(D.roadster2.d==='awd'&&D.roadster2.w.length===2,'AWD two wheels');
ok(JSON.stringify(D.roadster2.w)==='[[0.205,0.7024,0.062,0.2679,0.96],[0.7846,0.7083,0.0608,0.2619,0.96]]','exact measured ellipse tuples');
ok(w.includes('wh[3]?wh[3]*h/bh')&&w.includes('var sr=wh[4]||.62'),'ellipse ry + spoke ratio wired');
ok(w.includes('Math.min(rx*.99,rimx*1.08)'),'rim dashes capped inside tire');
ok(idx.includes('wheels.js?v=6285'),'cache bust');
console.log((n-f)+'/'+n+' v6285 tests pass');process.exit(f?1:0);
