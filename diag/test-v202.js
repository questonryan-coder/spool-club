const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),pn=fs.readFileSync('panel.js','utf8');
a(sw.includes('spoolclub-v202')&&h.includes('racefs.js?v=202')&&!h.includes('?v=201'),'v202 cache');
for(const s of ['v202 CONCEPT TRACK OVERHAUL','crowd grandstands','barrier walls: SPOOL CLUB / checkered','center divider wall','rubbered-in','wet sheen + floodlight reflection','floodlight tower pairs','truss gantry arch','orange cones','LANE 1 you LEFT','var youCx=W*0.26','var laneMirror=isRear&&!isYou'])a(h.includes(s),'scene: '+s);
a(pn.includes('version:202')&&pn.includes('repeating-linear-gradient'),'panel carbon+chrome');
a(h.includes('#drag-scene>div:has(>#dt1){left:50%'),'tree center');
console.log(`test-v202 ${n-f}/${n}`);process.exit(f?1:0);
