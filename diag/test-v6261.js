// v6261 white Roadster from video: wedge art, AWD wheels, smoke, loop ramp
const fs=require('fs');let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++;};
global.window={};eval(fs.readFileSync('wheels.js','utf8'));
const D=window.SpoolWheels.DATA;
ok(D.roadster2.d==='awd'&&D.roadster2.w.length===2,'white roadster AWD rolling wheels');
ok(Math.abs(D.roadster2.w[0][0]-0.205)<0.01&&Math.abs(D.roadster2.w[1][0]-0.788)<0.01,'wheel centers fitted new sprite');
const ix=fs.readFileSync('index.html','utf8'),at=fs.readFileSync('attract.js','utf8'),ca=fs.readFileSync('cars.js','utf8');
ok(ix.includes('cold-gas thruster smoke'),'white thruster smoke race');
ok(at.includes('loop ramp silhouette'),'loop ramp attract');
ok(ca.includes('RDSTR plate')&&ca.includes('red light bar'),'story wedge/lightbar/plate');
ok(ca.includes('roadster2.webp?v=6261'),'new sprite cache-bust');
ok(at.includes('roadster2-red.webp?v=6261')&&at.includes('SHOW ONLY'),'red still show-only');
ok(fs.statSync('art/side/roadster2.webp').size>50000,'sprite installed');
ok(fs.statSync('art/roadster2.jpg').size>50000,'rear art installed');
console.log(fail?fail+' FAIL':'ALL PASS');process.exit(fail?1:0);
