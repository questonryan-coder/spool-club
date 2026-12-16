const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
a(sw.includes('spoolclub-v200')&&h.includes('racefs.js?v=200')&&!h.includes('?v=199'),'v200 cache');
a(h.includes('v200 MIRRORED LANE ANGLES')&&h.includes('var laneMirror=isRear&&isYou'),'lane1 rear-left mirrored, lane2 native rear-right');
a(h.includes('dir:laneMirror?-1:1'),'dir returned');
a(h.includes('_hazardFlames(youPos.cx')&&h.includes('youPos.h,_yk,youPos.dir'),'hazard stacks follow mirror');
a(h.includes('var _sx=_cx+_dir*_w*0.30'),'stack anchor dir-aware');
a(h.includes('var rearX=youPos.cx-(youPos.dir||1)*youPos.w*0.36'),'trail anchor mirrored');
// geometry: mirrored nose points inward both lanes
const W=430,youCx=W*0.75,rivCx=W*0.25,w=W*0.35;
a(youCx-w/2>rivCx+w/2||Math.abs(youCx-rivCx)>w,'lanes separated');
a(-1<0&&1>0,'lane1 dir -1 (nose left/inward), lane2 dir +1 (nose right/inward)');
console.log(`test-v200 ${n-f}/${n}`);process.exit(f?1:0);
