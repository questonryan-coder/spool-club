const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),ps=fs.readFileSync('pinkslip.js','utf8');
ok(sw.includes('spoolclub-v5541'),'sw v5541');
ok(!idx.includes('#070312')&&!ps.includes('#070312'),'bracket backdrop opaque gone');
ok(idx.includes('body.ps-active.race-live,body.ps-active.race-result{background:rgba(7,3,18,.82)!important}'),'bracket belt');
ok(ps.includes('background:rgba(7,3,18,.82)'),'bracket source');
ok(!idx.includes('rgba(6,9,16,.96)'),'fs result msg .96 gone');
ok(idx.includes('body.race-fs.race-result #drag-body>#drag-msg,body.race-fs.race-done #drag-body>#drag-msg{background:rgba(6,9,16,.88)!important}'),'fs result belt');
ok((idx.match(/background:rgba\(26,31,40,\.62\)/g)||[]).length===2,'progress tracks translucent');
ok((idx.match(/background:rgba\(74,85,104,\.62\)/g)||[]).length===2,'split ticks translucent');
ok(idx.includes('pinkslip.js?v=5541')&&sw.includes('pinkslip.js?v=5541'),'cache-bust pinkslip');
ok(idx.includes('#46536d')&&!idx.includes('#55416d'),'flood pole intact');
ok(idx.includes('body.race-running #drag-scene>div:has(>#dt1){opacity:.16!important'),'tree ghost retained');
let d=0,nested=0;for(const m of idx.matchAll(/<\/?style\b[^>]*>/g)){if(m[0].startsWith('</'))d--;else{if(d)nested++;d++;}}
ok(d===0&&nested===0,'style tags balanced');
ok(!/pink[- ]slip/i.test(idx.replace(/pinkslip/gi,'')),'no pink-slip wording');
console.log(p+'/'+(p+f));process.exit(f?1:0);
