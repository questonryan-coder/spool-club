const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),ps=fs.readFileSync('pinkslip.js','utf8'),cy=fs.readFileSync('cycles.js','utf8'),ar=fs.readFileSync('arcade.js','utf8'),po=fs.readFileSync('polish.js','utf8'),dv=fs.readFileSync('device.js','utf8'),pn=fs.readFileSync('panel.js','utf8');
ok(sw.includes('spoolclub-v5373'),'sw v5373');
ok(ps.includes('body.ps-active #cab-panel')&&ps.includes('rgba(26,11,46,.88)'),'bracket deck scoped translucent source');
ok(!ps.includes('linear-gradient(180deg,#1a0b2e'),'opaque bracket deck gone');
ok(idx.includes('body.ps-active #cab-panel{background:linear-gradient(180deg,rgba(26,11,46,.88)'),'bracket deck belt');
ok(cy.includes('body.cy-future #ps-card{background:rgba(255,255,255,.82)'),'future bracket .82');
ok(!/#ps-card\{[^}]*box-shadow:0 0 2[68]px/.test(cy),'theme bracket glows slim (tree bulbs kept)');
ok(ar.includes('box-shadow:0 0 12px rgba(255,110,0,.35)'),'fire glow slim');
ok(po.includes('v5373 tutorial shadow slim')&&dv.includes('v5373 banner shadow slim'),'tutorial/banner shadows slim');
ok(pn.includes('inset 0 -10px 18px rgba(0,0,0,.35)'),'panel inset slim');
ok(['arcade','polish','device','panel','pinkslip','cycles'].every(x=>idx.includes(x+'.js?v=5373')&&sw.includes(x+'.js?v=5373')),'cache-bust v5373 index+sw');
ok(idx.includes('#46536d')&&!idx.includes('#53736d'),'flood pole intact');
ok(idx.includes('body.race-running #drag-scene>div:has(>#dt1){opacity:.16!important'),'tree ghost retained');
let d=0,nested=0;for(const m of idx.matchAll(/<\/?style\b[^>]*>/g)){if(m[0].startsWith('</'))d--;else{if(d)nested++;d++;}}
ok(d===0&&nested===0,'style tags balanced');
ok(!/pink[- ]slip/i.test(idx.replace(/pinkslip/gi,'')),'no pink-slip wording');
console.log(p+'/'+(p+f));process.exit(f?1:0);
