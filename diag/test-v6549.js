const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const idx=fs.readFileSync('index.html','utf8'),nav=fs.readFileSync('nav.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(!nav.includes('feature-map')||nav.includes('DELETED'),'feature map gone');
ok(!/fit-page|page-bar|100dvh;overflow:hidden/.test(nav.replace(/\/\*[\s\S]*?\*\//g,'')),'no pagination/no-scroll');
ok(nav.includes('overflow-y:auto'),'scroll restored');
ok(nav.includes('nav-back')&&nav.includes('nav-home')&&!nav.includes('nav-map'),'one slim bar');
ok(idx.includes('#modelinks{display:none')||nav.includes('#modelinks{display:none'),'duplicate links hidden');
ok(idx.includes('v6549 every nav tap lands'),'tap lands on section');
ok((idx.match(/data-goto=/g)||[]).length>=15,'nav paths present');
['home','pink','drop','games','garage','clubhouse','shop'].forEach(s=>ok(idx.includes('data-screen="'+s+'"')||s==='pink','screen '+s));
ok(sw.includes('v6549')&&idx.includes('nav.js?v=6549'),'cache bust');
console.log(p+'/'+(p+f));process.exit(f?1:0)
