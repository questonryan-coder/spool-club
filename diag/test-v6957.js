// v6957 owner uploaded images used in game (Dec 16, 2026)
const fs=require('fs');let p=0,f=0;const ok=(c,m)=>{c?p++:f++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),tr=fs.readFileSync('trailer.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
const names=['white-roadster-rear','crew-trio','pink-rider','astronaut-driver','drag-strip-land','drag-strip-port','portrait-attract-a-scene','portrait-attract-b-scene','cabinet-scene','storyboard-scene'];
names.forEach(n=>{ok(fs.existsSync(`art/uploaded/${n}.webp`)&&idx.includes(`art/uploaded/${n}.webp?v=6957`)&&tr.includes(`art/uploaded/${n}.webp?v=6957`),n+' in game gallery + trailer')});
ok(idx.includes('Night Meet Gallery'),'clubhouse gallery');
ok(idx.includes('nightmeet-backdrop-land.webp?v=6957')&&idx.includes('nightmeet-backdrop-port.webp?v=6957'),'drag strips are live backdrops');
const cy=fs.readFileSync('cycles.js','utf8');
ok(['mia','dex','ricky'].every(n=>cy.includes(`art/crew/${n}.webp?v=6957`)),'crew trio crops wired');
ok(idx.includes('attract.js?v=6957')&&sw.includes('spoolclub-v6957'),'version bump v6957');
console.log(p+'/'+(p+f));process.exit(f?1:0);
