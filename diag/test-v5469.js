const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),ps=fs.readFileSync('pinkslip.js','utf8'),cy=fs.readFileSync('cycles.js','utf8'),cs=fs.readFileSync('cloudsave.js','utf8'),lb=fs.readFileSync('leaderboard.js','utf8');
ok(sw.includes('spoolclub-v5469'),'sw v5469');
ok((idx.match(/flex:1;background:rgba\(13,16,21,\.82\)/g)||[]).length===3,'VS pick/rival/compare panels translucent');
ok(!idx.includes('flex:1;background:#0d1015'),'opaque VS panels gone');
ok(idx.includes('.screen-back,#cy-card button,#ps-card button{background:rgba(10,22,34,.82)!important}'),'screen/cycle/bracket button belt');
ok(cy.includes('rgba(255,46,166,.88),rgba(179,0,107,.88)')&&!cy.includes('linear-gradient(180deg,#ff2ea6,#b3006b)'),'cycle GO translucent source');
ok(ps.includes('border-right:9px solid rgba(255,255,255,.82)'),'bubble arrow translucent source');
ok(idx.includes('.ps-bubble:after{border-right-color:rgba(255,255,255,.82)!important'),'bubble arrow belt');
ok(cs.includes('background:rgba(17,22,31,.82)')&&lb.includes('background:rgba(17,22,31,.82)'),'cloud/leaderboard panels translucent');
ok(!cs.includes('background:#11161f')&&!lb.includes('background:#11161f'),'opaque panels gone');
for(const f of ['cloudsave','leaderboard','pinkslip','cycles'])ok(idx.includes(f+'.js?v=5469')&&sw.includes(f+'.js?v=5469'),'cache-bust '+f);
ok(idx.includes('#46536d')&&!idx.includes('#54696d'),'flood pole intact');
ok(idx.includes('body.race-running #drag-scene>div:has(>#dt1){opacity:.16!important'),'tree ghost retained');
let d=0,nested=0;for(const m of idx.matchAll(/<\/?style\b[^>]*>/g)){if(m[0].startsWith('</'))d--;else{if(d)nested++;d++;}}
ok(d===0&&nested===0,'style tags balanced');
ok(!/pink[- ]slip/i.test(idx.replace(/pinkslip/gi,'')),'no pink-slip wording');
console.log(p+'/'+(p+f));process.exit(f?1:0);
