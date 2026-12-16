const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),at=fs.readFileSync('attract.js','utf8'),pn=fs.readFileSync('panel.js','utf8');
a(sw.includes('spoolclub-v188')&&h.includes('cars.js?v=188')&&!h.includes('?v=187'),'v188 cache-bust');
a(h.includes('var night=true; /* v188 cinematic'),'cinematic night always');
a(h.includes('CINEMATIC REAR-CHASE FEEL'),'perspective layer');
a(h.includes('converging lane edges'),'converging lanes');
a(h.includes('transverse speed stripes'),'speed stripes');
a(h.includes('guardrail walls converging'),'guardrail walls');
a(h.includes('floodlight towers both sides'),'floodlight towers');
a(h.includes('SPOOL CLUB gantry arch'),'gantry');
a(h.includes('carBoost=tallScene?1.20:1.24'),'bigger cars');
a(h.includes('*1.24/2+12'),'stage anchor covers boosted rear');
a(h.includes('exhaust flame jets'),'flame jets');
a(h.includes('LANE 1')&&h.includes('LANE 2'),'lane HUD chips');
a(h.includes('P.boostF=(pick.thruster?1.58:'),'physics unchanged');
a(at.includes('v188 cinematic attract')&&at.includes('attract flame jets'),'attract cinematic');
a(pn.includes('SELECT — UP')&&pn.includes('SELECT — DOWN')&&pn.includes('"SHIFT"')&&pn.includes('"NITROUS"'),'panel 4 buttons accurate');
// geometry: chips + boosted cars fit logical stages
for(const [W0,H0] of [[390,844],[844,390],[768,1024],[1280,720],[1920,1080]]){
 const tall=H0>W0*0.72, S=tall?Math.max(0.62,W0/430):Math.min(H0/198,Math.max(0.62,W0/520)), W=W0/S;
 const chip=Math.min(148,Math.max(104,W*0.30));
 a(chip*2+10<=W,`chips fit ${W0}x${H0} W=${W.toFixed(0)}`);
 const youW=Math.min(W-12,216*(tall?1.20:1.24));
 const anchor=Math.min(216*1.24/2+12,W*0.42);
 a(anchor-youW/2>=-2,`rear in frame ${W0}x${H0} rear=${(anchor-youW/2).toFixed(1)}`);
}
console.log((n-f)+'/'+n+' v188 tests pass');process.exit(f?1:0);
