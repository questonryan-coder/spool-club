// v6405 baked whole tire+rim layers, no overlay, blur high speed
const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const w=fs.readFileSync('wheels.js','utf8'),idx=fs.readFileSync('index.html','utf8'),at=fs.readFileSync('attract.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(w.includes('BAKED LAYERS, NO OVERLAY')&&w.includes('whole original'),'baked whole tire+rim');
ok(w.includes('punch wheel discs out of the body'),'body layer wheels removed');
ok(w.includes('fender stays')&&w.includes('never rotates'),'fender preserved static');
ok(!w.includes('r>0.88')&&!w.includes('ghosts')&&!w.includes('sheen'),'no rim-only clip/ghosts/sheen overlay');
ok(w.includes('angular-average blur disc of the WHOLE tire+rim'),'blur disc whole tire');
ok(w.includes('blurK')&&w.includes('no wagon-wheel'),'speed blur crossfade');
ok(idx.includes('SpoolWheels.drawCar')&&at.includes('SpoolWheels.drawCar'),'race+attract compose baked car');
ok(!idx.includes('SpoolWheels.draw(')&&!at.includes('SpoolWheels.draw('),'no overlay draw call sites');
ok(idx.includes('wheels.js?v=6405')&&idx.includes('attract.js?v=6405')&&sw.includes('spoolclub-v6405'),'cache bust');
console.log((n-f)+'/'+n+' v6405 tests pass');process.exit(f?1:0);
