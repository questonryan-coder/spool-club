const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),att=fs.readFileSync('attract.js','utf8'),show=fs.readFileSync('showroom.js','utf8'),audit=fs.readFileSync('marketing/rights-risk-reduction-2026-12-16.md','utf8');
ok(sw.includes('spoolclub-v5613')&&idx.includes('cars.js?v=5613'),'v5613 cache');
ok(idx.includes('art/rear/"+car.id+".webp?v=5613')&&att.includes('?v=5613')&&show.includes('art/front/'),'art cache bust');
ok(fs.statSync('art/front/raptor.webp').size>1000&&fs.statSync('art/rear/raptor.webp').size>1000,'raptor art present');
ok(audit.includes('original SPOOL lettering')&&audit.includes('not zero risk'),'audit honest');
ok(idx.includes('#46536d')&&!idx.includes('#56136d'),'flood pole intact');
ok(idx.includes('body.race-running #drag-scene>div:has(>#dt1){opacity:.16!important'),'tree ghost retained');
let d=0,nested=0;for(const m of idx.matchAll(/<\/?style\b[^>]*>/g)){if(m[0].startsWith('</'))d--;else{if(d)nested++;d++;}}
ok(d===0&&nested===0,'style tags balanced');
ok(!/pink[- ]slip/i.test(idx.replace(/pinkslip/gi,'')),'no pink-slip wording');
console.log(p+'/'+(p+f));process.exit(f?1:0);
