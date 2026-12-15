// Attract overlap regression: spec line must sit above its lane, never below
// (below lane1 = lane2 name collision; below lane2 = behind QR card).
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','attract.js'),'utf8');
let fails=0; const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c)fails++;};
ok(!/hp · top[^\n]*L\.y\+H/.test(src),'spec not drawn below lane');
ok(/hp · top[^\n]*L\.y-H\*0\.014/.test(src),'spec above lane');
ok(/L\.car\.name,trackL,L\.y-H\*0\.040/.test(src),'name above spec, no collision');
const lanes=[...src.matchAll(/y:H\*(0\.\d+)/g)].map(m=>+m[1]);
ok(lanes.length===2 && lanes[1]-lanes[0]>=0.20,'lane gap >=0.20H: '+lanes.join(','));
ok(lanes[1]+0.16<0.90,'lane2 asphalt ends above QR/TAP footer zone');
console.log(fails?fails+' FAIL':'ALL PASS'); process.exit(fails?1:0);
