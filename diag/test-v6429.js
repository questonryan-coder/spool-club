// v6429 owner CR-X AWD specs
const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const w=fs.readFileSync('wheels.js','utf8'),cars=fs.readFileSync('cars.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(w.includes('"hazardcrx":{"d":"awd"')&&w.includes('"crxdrag":{"d":"awd"'),'both CR-X AWD wheels');
ok(!w.includes('"d":"fwd"'),'no FWD drivetrain remains');
ok(w.includes("if(d==='awd')return true"),'AWD burnout all wheels driven');
ok(cars.includes('id:"hazardcrx", awd:true')&&cars.includes('id:"crxdrag", awd:true'),'specs awd flag launch zone');
ok(cars.includes('Turbo K-series AWD')&&cars.includes('Methanol turbo K-series AWD'),'engine specs AWD');
ok(cars.includes('An AWD CR-X')&&cars.includes('full-carbon AWD CR-X'),'story specs AWD');
ok(idx.includes('wheels.js?v=6429')&&sw.includes('spoolclub-v6429'),'cache bust');
console.log((n-f)+'/'+n+' v6429 tests pass');process.exit(f?1:0);
