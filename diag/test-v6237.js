// v6237: pixel-perfect wheels, side-profile attract, Tesla roles
const fs=require('fs');let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++;};
global.window={};eval(fs.readFileSync('wheels.js','utf8'));
const D=window.SpoolWheels.DATA,ids=Object.keys(D);
ok(ids.length===96,'96 machines');
let wheels=0,bad=0;for(const id of ids)for(const w of D[id].w){wheels++;
  if(w.length!==3||w[0]<=0||w[0]>=1||w[1]<=0||w[1]>=1||w[2]<=0||w[2]>.2)bad++;}
ok(bad===0,wheels+' wheels all [cxFx,cyFy,rFx] sane');
ok(D.supra.d==='rwd'&&D.hazardcrx.d==='fwd'&&D.r34.d==='awd','drivetrains');
ok(window.SpoolWheels.driven('rwd',0,2)&&!window.SpoolWheels.driven('rwd',1,2),'rwd rear only');
ok(window.SpoolWheels.driven('fwd',1,2)&&!window.SpoolWheels.driven('fwd',0,2),'fwd front only');
ok(D.machneedle.w.length===6&&D.chromerig.w.length===3&&D.roadster2.w.length===2,'needle/rig/tesla counts');
ok(D.driftfang.w.length===0,'hover no wheels');
const at=fs.readFileSync('attract.js','utf8'),ix=fs.readFileSync('index.html','utf8'),
      ca=fs.readFileSync('cars.js','utf8'),pj=fs.readFileSync('phonejoin.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(!at.includes('nightmeet-backdrop'),'attract no perspective plate');
ok(at.includes('SIDE-PROFILE REBUILD'),'side-profile scene');
ok(at.includes('roadster2-red.webp?v=6237')&&at.includes('SHOW ONLY'),'red distant show-only');
ok(at.includes('WHITE TESLA'),'white labeled drivable');
ok(ca.includes('White Tesla Roadster')&&ca.includes('never drivable, never a prize car'),'cars role copy');
ok(['SELECT','UP/DOWN','SHIFT','NITROUS'].every(l=>at.includes("'"+l+"'")),'four buttons exact');
ok(!at.includes('TUNE / CHANGE')&&!at.includes('HOLD TO SPRAY'),'no race/launch/boost/tune labels');
ok(at.includes('YOUR NAME HERE'),'high score never empty');
ok(pj.includes('✕ HIDE')&&!pj.includes('HIDE CHALLENGER'),'P2 contained label');
ok(ix.includes('wheels.js?v=6237')&&sw.includes('spoolclub-v6237'),'version v6237');
ok(fs.existsSync('art/side/roadster2-red.webp'),'red asset exists');
console.log(fail?fail+' FAILURES':'ALL PASS');process.exit(fail?1:0);
