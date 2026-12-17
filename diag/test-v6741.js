// v6741 attract 3D cinematic, 2D finish peek only, Teslas correct
const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const at=fs.readFileSync('attract.js','utf8'),ix=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(at.includes('ATTRACT IS 3D HIGH QUALITY'),'3D cinematic attract');
ok(at.includes('imgAngle')&&at.includes('"front"')&&at.includes('"rear"'),'3/4 front/rear art beats 1-2');
ok(at.includes('beat===1||beat===2){ drawCinematic'),'beats1-2 cinematic not 2D');
ok(at.includes('beat 4 ONLY: sneak peek at the actual 2D drag race'),'2D only finish peek');
ok(at.includes('a:"roadster2", b:"jeskov4e"'),'two coolest cars white Tesla vs Jesko');
ok(at.includes('WHITE TESLA — DRIVABLE · WINNABLE · GROUND LANES'),'white ground drivable');
ok(at.includes('RED = distant spec only')&&at.includes('ow=Math.min(118'),'red distant spec not hero');
ok(!at.includes('panel03 hero scale'),'red hero scale removed');
ok(at.includes('SHOW ONLY · MANNEQUIN PILOT'),'red mannequin show only');
ok(at.includes('perspective wet strip converging'),'perspective 3D strip');
ok(ix.includes('attract.js?v=6741')&&sw.includes('spoolclub-v6741'),'cache bust');
console.log(`test-v6741 ${n-f}/${n}`);process.exit(f?1:0);
