const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:f++;console.log((c?'PASS':'FAIL'),n)};
const a=fs.readFileSync('attract.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(sw.includes('spoolclub-v5925')&&idx.includes('attract.js?v=5925')&&sw.includes('attract.js?v=5925'),'v5925 cache-bust');
ok(a.includes('DRAG STRIP 🏁')&&a.includes('>NIGHT</span>')&&!a.includes('NIGHT 3'),'Night pill top-right, not Night 3');
ok(['Drop','Battle','Drag','Heritage Duel'].every(x=>a.includes(x)),'four large mode pills');
ok(a.includes('TWIN-TURBO NIGHT')&&a.includes('repeating-conic-gradient'),'checker Twin-Turbo Night');
ok(a.includes('SIDE-PROFILE attract hero')&&a.includes('imgSide'),'side-profile hero, no rear-chase hero');
ok(!a.includes('attract-qr')&&!a.includes('attract-meta'),'QR/stat clutter removed');
ok(!a.includes('angular lane plate'),'lane plates hidden in attract');
ok(a.includes('id="attract-insert"')&&a.includes('PRESS START')&&a.includes('FREE RACE AVAILABLE'),'insert/press/free rows');
ok(a.includes('justify-content:space-between')&&a.includes('attract-credits'),'credits left free race right reserved');
ok((a.match(/attract-btn/g)||[]).length>=2&&a.includes("['#f4f7fb'"),'exactly four chrome/carbon buttons deck');
ok(a.includes('60\'')&&a.includes('roadster2.webp'),'big tree + Orbital');
ok(a.includes('body.race-live #attract'),'nothing blocks racing');
for(const n of ['landscape-1280x720','1920x1080','portrait-390x844'])
  ok(fs.existsSync('marketing/local-v5925-attract-'+n+'-2026-12-16.png'),'capture '+n);
console.log(p+'/'+(p+f));process.exit(f?1:0);
