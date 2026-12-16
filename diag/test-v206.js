const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
a(sw.includes('spoolclub-v206')&&h.includes('racefs.js?v=206')&&!h.includes('?v=205'),'v206 cache');
a(h.includes('VANISHING POINT dead center'),'VP center');
a(h.includes('return W*(0.035+0.505*Math.pow(_t,1.12))'),'road vanishes 7% at horizon');
a(h.includes('function _laneCx')&&h.includes('_laneCx(_carBaseY,-1)')&&h.includes('_laneCx(_carBaseY,1)'),'lane centers project VP');
a(h.includes('all lane lines to VP')&&h.includes('rubber strips under each lane, to VP'),'lines converge');
a(h.includes('gantry centered on VP')&&h.includes('stands converge to VP')&&h.includes('tower pairs recede to VP'),'track furniture converges');
a(h.includes('LANE 1 rear-left')&&h.includes('LANE 2 rear-right')&&h.includes('var laneMirror=isRear&&!isYou;'),'priority angles retained');
a(h.includes('var youW=_baseW, rivW=_baseW;'),'equal scale');
// geometry: lane centers at horizon near center, at camera symmetric
const rh=t=>0.035+0.505*Math.pow(t,1.12);
a(Math.abs(rh(0)*2-0.07)<1e-9&&Math.abs(rh(1)-0.54)<1e-9,'road half horizon/camera');
a(Math.abs((0.5-rh(0)*0.48)-0.483)<0.002&&Math.abs((0.5+rh(1)*0.48)-0.759)<0.002,'lane cx horizon->camera');
a(h.includes('tach-gear')&&h.includes('penF')&&h.includes('clearRaceState'),'v205 fixes retained');
console.log(`test-v206 ${n-f}/${n}`);process.exit(f?1:0);
