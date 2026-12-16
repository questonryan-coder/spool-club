const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const idx=fs.readFileSync('index.html','utf8'),store=fs.readFileSync('store.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),cloud=fs.readFileSync('cloudsave.js','utf8');
a(sw.includes('spoolclub-v184'),'SW v184');
a(idx.includes('id="insert-coin"')&&idx.includes('INSERT COIN'),'section');
a(idx.includes('buy.stripe.com/4gMcN5e8X0pj7FKgACa3u07'),' $5 link');
a(idx.includes('buy.stripe.com/eVqaEX4yn8VP4ty4RUa3u08'),'$10 link');
a(idx.includes('500 Spool Coins')&&idx.includes('1,200 Spool Coins'),'bundles');
a(idx.includes('No cash value'),'no cash value disclosure');
a(idx.includes('coins.purchases[sid]'),'dedupe');
a(idx.includes('pack===500||pack===1200'),'pack whitelist');
a(idx.includes('cs_(live|test)'),'session format');
a(idx.includes('!STORE_MODE && (pack'),'store never grants');
a(store.includes('"insert-coin"'),'store hides section');
a(store.includes('#insert-coin'),'store hides jumpbar');
a(cloud.includes('"spoolclub_coins"'),'coins in cloud/save code keys');
a(!idx.includes('Coins stay earn-only'),'earn-only copy retired web');
a((idx.match(/\?v=184/g)||[]).length>=10,'cache bust');
// claim logic simulation
function claim(coins,pack,sid,storeMode){if(!storeMode&&(pack===500||pack===1200)&&/^cs_(live|test)_[A-Za-z0-9]{20,}$/.test(sid)&&!coins.purchases[sid]){coins.purchases[sid]=pack;coins.bal+=pack}return coins}
let c={bal:10,purchases:{}};claim(c,500,'cs_live_'+'A'.repeat(24),false);a(c.bal===510,'grant 500');
claim(c,500,'cs_live_'+'A'.repeat(24),false);a(c.bal===510,'no double grant');
claim(c,9999,'cs_live_'+'B'.repeat(24),false);a(c.bal===510,'reject fake pack');
claim(c,1200,'cs_live_'+'C'.repeat(24),true);a(c.bal===510,'store no grant');
claim(c,1200,'forged',false);a(c.bal===510,'reject bad session');
console.log((n-f)+'/'+n+' v184 tests pass');process.exit(f?1:0);
