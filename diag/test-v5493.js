const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),sr=fs.readFileSync('showroom.js','utf8');
ok(sw.includes('spoolclub-v5493'),'sw v5493');
const seg=idx.split('\n').slice(3399,3730).join('\n');
ok(!seg.includes('background:#0d1015'),'staging panels opaque gone');
ok((seg.match(/background:rgba\(13,16,21,\.82\)/g)||[]).length>=13,'staging panels translucent');
ok(idx.includes('.spec,.opt{background:rgba(13,16,21,.82)!important}'),'spec/opt belt');
ok(idx.includes('.bar{background:rgba(13,16,21,.62)!important}'),'bar belt');
ok(idx.includes('#drag-car,#dial-in{background:rgba(13,16,21,.82)!important}'),'select belt');
ok(sr.includes('background:rgba(13,16,21,.82)')&&!sr.includes('background:#0d1015'),'showroom select translucent');
ok(idx.includes('showroom.js?v=5493')&&sw.includes('showroom.js?v=5493'),'cache-bust showroom');
ok(idx.includes('#46536d')&&!idx.includes('#54936d'),'flood pole intact');
ok(idx.includes('body.race-running #drag-scene>div:has(>#dt1){opacity:.16!important'),'tree ghost retained');
let d=0,nested=0;for(const m of idx.matchAll(/<\/?style\b[^>]*>/g)){if(m[0].startsWith('</'))d--;else{if(d)nested++;d++;}}
ok(d===0&&nested===0,'style tags balanced');
ok(!/pink[- ]slip/i.test(idx.replace(/pinkslip/gi,'')),'no pink-slip wording');
console.log(p+'/'+(p+f));process.exit(f?1:0);
