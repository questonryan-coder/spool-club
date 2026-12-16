const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),ar=fs.readFileSync('arcade.js','utf8');
ok(sw.includes('spoolclub-v5421'),'sw v5421');
ok(ar.includes('.arc-arrow{')&&ar.includes('background:rgba(26,34,51,.82)'),'arrows translucent source');
ok(!ar.includes('background:#1a2233;color:#ffe27a'),'opaque arrow gone');
ok(ar.includes('rgba(255,210,63,.88),rgba(245,166,35,.88)'),'save translucent source');
ok(!ar.includes('linear-gradient(180deg,#ffd23f,#f5a623)'),'opaque save gone');
ok(ar.includes('box-shadow:0 4px 12px rgba(245,166,35,.32)'),'save shadow slim source');
ok(idx.includes('.arc-arrow{background:rgba(26,34,51,.82)!important}'),'arrows belt');
ok(idx.includes('.arc-save{background:linear-gradient(180deg,rgba(255,210,63,.88)'),'save belt');
ok(idx.includes('arcade.js?v=5421')&&sw.includes('arcade.js?v=5421'),'cache-bust arcade v5421');
ok(idx.includes('#46536d')&&!idx.includes('#54216d'),'flood pole intact');
ok(idx.includes('body.race-running #drag-scene>div:has(>#dt1){opacity:.16!important'),'tree ghost retained');
let d=0,nested=0;for(const m of idx.matchAll(/<\/?style\b[^>]*>/g)){if(m[0].startsWith('</'))d--;else{if(d)nested++;d++;}}
ok(d===0&&nested===0,'style tags balanced');
ok(!/pink[- ]slip/i.test(idx.replace(/pinkslip/gi,'')),'no pink-slip wording');
console.log(p+'/'+(p+f));process.exit(f?1:0);
