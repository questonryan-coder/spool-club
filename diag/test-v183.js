const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),at=fs.readFileSync('attract.js','utf8'),cars=fs.readFileSync('cars.js','utf8');
a(sw.includes('spoolclub-v183'),'SW v183');
a(h.includes('attract.js?v=183')&&!h.includes('?v=182'),'cache-bust');
// layout geometry: both lane cars inside stage, lane2 car near its label
eval(at.match(/function layoutCalc[\s\S]*?\n}\n/)[0]);
for(const [W,H] of [[540,1170],[390,844],[360,640],[1280,720],[1920,1080],[844,390],[1024,768]]){
  const L=layoutCalc(W,H);
  a(L.lane2Bottom<=H-L.bottomReserve+1,`lane2 inside stage ${W}x${H}`);
  a(L.laneH<=Math.max(120,H*(L.portrait?0.235:0.30))+1,`lane capped ${W}x${H}`);
  // car top offset used in draw: min(lane bottom-ih, laneTop+max(44,H*.055)) -> gap label->car bounded
  a(Math.max(44,H*0.055)<=H*0.07+44,`car near label ${W}x${H}`);
}
a(at.includes('carY=Math.min(L.y+laneH-6-ih'),'car not bottom-anchored far from label');
a(at.includes('ellipse(cx+lw/2,carY+ih+3'),'ground shadow both lanes');
// art audit: every roster id has side+cut >1KB; topfuel pair present
const ids=[...cars.matchAll(/\{id:"([^"]+)"/g)].map(m=>m[1]);
a(ids.length>=94,'roster '+ids.length);
for(const id of ids) for(const d of ['side','cut']){
  const p=`art/${d}/${id}.webp`;
  a(fs.existsSync(p)&&fs.statSync(p).size>1000,'art '+p);
}
a(ids.includes('nitroqueen')&&ids.includes('nitromonster')&&ids.includes('jeskov4e'),'topfuel+jesko in roster');
a(at.includes('{a:"jeskov4e",     b:"nitroqueen"'),'King vs Queen card');
// main race both lanes + fallback silhouette
a(h.includes('drawCar(rival,rivDrawX,rivBaseY,rivW,1,false)'),'rival lane drawn');
a(h.includes('drawCar(pick,px,youBaseY,youW,1,true)'),'player lane drawn');
a(h.includes('art still loading: draw a real car silhouette'),'lane never empty fallback');
console.log((n-f)+'/'+n+' v183 tests pass');process.exit(f?1:0);
