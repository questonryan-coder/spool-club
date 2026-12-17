const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(sw.includes('spoolclub-v5829'),'v5829 cache');
ok(idx.includes('Sold by Spool Club (Queston Safety Systems LLC)'),'seller line at coin checkout');
ok(idx.includes('500 Spool Coins')&&idx.includes('1,200 Spool Coins'),'coin bundles Spool-branded');
const coin=idx.slice(idx.indexOf('id="insert-coin"'),idx.indexOf('id="top3gear"'));
ok(!/auraflow/i.test(coin),'no AuraFlow in coin section');
console.log(p+'/'+(p+f));process.exit(f?1:0);
