/* v7101 phone wheels: arc-average blur, no flat grey disc */
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..');
const w=fs.readFileSync(path.join(root,'wheels.js'),'utf8');
const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(c)console.log('ok',m);else{f++;console.log('FAIL',m);}};
ok(w.includes('ARC-average blur disc'),'arc blur bake');
ok(w.includes('(k*5-40)*Math.PI/180'),'arc -40..+40deg 17 steps');
ok(!w.includes('k*Math.PI/12'),'360deg average gone');
ok(w.includes('Math.pow(bp2[o2]/255,1.35)'),'gamma grade');
ok(w.includes('r2>0.88'),'tire sidewall ring forced dark');
ok(w.includes('a*0.15'),'blur streaks rotate slow, no strobe');
ok(w.includes('bakeFailAt'),'v6981 poison guard kept');
ok(idx.includes('wheels.js?v=7101'),'index cache-bust');
ok(sw.includes('spoolclub-v7101')&&sw.includes('wheels.js?v=7101'),'sw cache-bust');
console.log(n-f+'/'+n);process.exit(f?1:0);
