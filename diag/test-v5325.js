const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),ar=fs.readFileSync('arcade.js','utf8');
ok(sw.includes('spoolclub-v5325'),'sw v5325');
const cond=ar.indexOf('var COND='),fin=ar.indexOf('function finish(run){');
ok(cond>0&&cond<fin,'conditions initialize at load, before finish');
ok(ar.indexOf('window.__spoolCond=COND;')<fin,'__spoolCond published before finish');
ok(!ar.slice(fin,ar.indexOf('function tesla',fin)).includes('var COND'),'finish no longer defines conditions');
ok(ar.slice(fin,ar.indexOf('function tesla',fin)).includes('save(); paintFire();'),'finish still paints fire pill');
ok((ar.match(/var COND=/g)||[]).length===1,'exactly one conditions block');
ok(idx.includes('arcade.js?v=5325')&&sw.includes('arcade.js?v=5325'),'arcade cache-bust v5325 index+sw');
let d=0,nested=0;for(const m of idx.matchAll(/<\/?style\b[^>]*>/g)){if(m[0].startsWith('</'))d--;else{if(d)nested++;d++;}}
ok(d===0&&nested===0,'style tags balanced, no nested style dropping belt rule');
ok(idx.includes('body.race-live .toast,body.race-live .coinfloat'),'nothing-blocks belt first rule intact');
ok(idx.includes('#46536d')&&!idx.includes('#53256d'),'flood pole intact');
ok(idx.includes('body.race-running #drag-scene>div:has(>#dt1){opacity:.16!important'),'tree ghost retained');
ok(!/pink[- ]slip/i.test(idx.replace(/pinkslip/gi,'')),'no pink-slip wording');
console.log(p+'/'+(p+f));process.exit(f?1:0);
