// v6453 CR-X electric wheel motors -> AWD specs + drivetrain
const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const w=fs.readFileSync('wheels.js','utf8'),cars=fs.readFileSync('cars.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(w.includes('"hazardcrx":{"d":"awd"')&&w.includes('"crxdrag":{"d":"awd"'),'both CR-X AWD wheels');
ok(!w.includes('"d":"fwd"'),'no FWD drivetrain remains');
ok(w.includes("if(d==='awd')return true"),'AWD burnout all wheels driven');
ok(cars.includes('id:"hazardcrx", awd:true')&&cars.includes('id:"crxdrag", awd:true'),'specs awd flag grip/launch');
ok((cars.match(/electric wheel motors/g)||[]).length>=4,'electric wheel motors in engine+story specs');
ok(cars.includes('Turbo K-series + electric wheel motors, AWD')&&cars.includes('Methanol turbo K-series + electric wheel motors, AWD'),'engine specs');
ok(idx.includes('wheels.js?v=6453')&&idx.includes('cars.js?v=6453')&&sw.includes('spoolclub-v6453'),'cache bust');
console.log((n-f)+'/'+n+' v6453 tests pass');process.exit(f?1:0);
