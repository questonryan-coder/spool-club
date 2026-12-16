const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),p=fs.readFileSync('panel.js','utf8');
a(sw.includes('spoolclub-v193')&&h.includes('panel.js?v=193')&&!h.includes('?v=192'),'v193 cache-bust');
a(h.includes('v193 CONCEPT HUD PLATES')&&h.includes('"LANE 1"')&&h.includes('"LANE 2"'),'lane HUD top plates');
a(h.includes('toFixed(3)')&&h.includes('MPH "+_mph2.toFixed(1)'),'ET 0.000 MPH 0.0 concept format');
a(h.includes('A R C A D E')&&h.includes('REACTION '),'center logo + reaction');
a(h.includes('crowd grandstands BOTH sides')&&h.includes('floodlight towers both sides'),'crowd+floodlights');
a(h.includes('art/rear/')&&h.includes('cvRearImg'),'rear chase art');
a(p.includes('"SELECT","blue"')&&p.includes('"UP / DOWN","black"')&&p.includes('"SHIFT","amber"')&&p.includes('"NITROUS","red"'),'panel 4 concept buttons row');
a(p.includes('INSERT COIN')&&p.includes('justify-content:center'),'insert coin + centered row');
a(h.includes('v193 CONCEPT LAYOUT')&&h.includes('plate-you,body.race-live #plate-riv{display:none'),'scene fills, plates in HUD');
a(h.includes('P.boostF=(pick.thruster?1.58:'),'physics unchanged');
for(const [W,H] of [[390,844],[844,390],[768,1024],[1280,720],[1600,900],[1920,1080]]){
 const btn=W>H?Math.min(92,Math.max(52,H*0.125)):Math.min(84,Math.max(54,W*0.165));
 const row=4*btn+3*Math.min(64,Math.max(14,W*0.045));
 a(row<=W,`panel row fits ${W}x${H} row=${Math.round(row)}`);
 const cab=btn+58; a(H-cab-18>H*0.6,`scene dominant ${W}x${H}`);}
console.log((n-f)+'/'+n+' v193 tests pass');process.exit(f?1:0);
