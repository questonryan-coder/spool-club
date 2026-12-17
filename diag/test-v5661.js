const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(sw.includes('spoolclub-v5661')&&sw.includes('./trailer.html'),'v5661 cache + trailer shell');
ok(idx.includes('id="brand-night"')&&idx.includes('DRAG STRIP 🏁')&&idx.includes('>NIGHT<'),'drag strip night pill');
ok(idx.includes('id="modepills"')&&['🌀 Drop','>Battle<','>Drag Strip<','Heritage Duel'].every(s=>idx.includes(s)),'four mode pills literal');
ok(idx.includes('id="twin-strip"')&&idx.includes('TWIN-TURBO NIGHT'),'twin-turbo checker strip');
ok((idx.match(/art\/logo-primary\.webp/g)||[]).length>=3,'primary logo intro/header/footer');
for(const file of ['trailer.html','watch.html','terms.html','privacy.html']){const s=fs.readFileSync(file,'utf8');ok(s.includes('art/logo-primary.webp')&&s.includes('icons/icon-192.png'),file+' logo+favicon');}
ok(idx.includes('og:image" content="https://spoolclubcars.com/art/og-logo.jpg"'),'og brand card');
ok(fs.readFileSync('manifest.webmanifest','utf8').includes('turbocharger'),'manifest brand copy');
ok(idx.includes('merch/badge.png'),'merch badge unchanged pending Fourthwall match');
ok(!/pink[- ]slip/i.test(idx.replace(/pinkslip/gi,'')),'no pink-slip wording');
ok(idx.includes('data-door="banana-arcade"')&&idx.includes('data-door="auraflow-focus"')&&idx.includes('utm_source=spoolclub'),'associated doors utm');
ok(!idx.includes('walknsit.com')&&!idx.includes('getchefvision'),'no unrelated cross-sell');
ok(idx.includes('body.race-live .club-doors'),'doors never mid-race');
console.log(p+'/'+(p+f));process.exit(f?1:0);
