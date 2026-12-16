const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
a(sw.includes('spoolclub-v207')&&h.includes('racefs.js?v=207')&&!h.includes('?v=206'),'v207 cache');
a(h.includes('TARGET-MATCH: vanishing point dead center at 51%'),'VP 51%H');
a(h.includes('(tallScene?0.505:0.658)'),'target road growth');
a(h.includes('_roadHalf(_y)*0.50'),'lane center f=0.5');
a(h.includes('H*(tallScene?0.82:0.805)'),'base 80.5%H');
a(h.includes('(tallScene?0.84:0.51)'),'car 51% lane');
a(h.includes('var _boxH=w*0.78')&&h.includes('h=srcH*_fit*0.82'),'width-first + foreshorten');
a(h.includes('g.transform(1,0,-0.07,1,0,0)'),'inward yaw shear');
a(h.includes('top:35%!important'),'tree on divider');
a(h.includes('Math.min(W*0.28,340)'),'gantry 28%W');
a(h.includes('LANE 1 rear-left')&&h.includes('var laneMirror=isRear&&!isYou;'),'angles retained');
a(h.includes('var youW=_baseW, rivW=_baseW;'),'equal width');
// target geometry (owner image 2048x973, scene to panel ~822px):
// centers ~30.8/71.5%W asym (sym avg offset 20.35), carW ~20.8%W, base ~80.5% scene, inner gap ~20%W
for(const [W,H] of [[549,200],[927,198],[556,198],[1280,360]]){
  const hz=H*0.51, base=H*0.805, t=(base-hz)/(H-hz);
  const rh=W*(0.035+0.658*Math.pow(t,1.12));
  const cx=rh*0.5/W, bw=Math.min(rh*0.51,W*0.24,360)/W;
  a(Math.abs(cx-0.204)<0.002,'center offset '+W);
  a(Math.abs(bw-0.208)<0.002,'car width '+W);
  a(Math.abs((2*cx-bw)-0.200)<0.003,'inner gap '+W);
  a(Math.abs(rh/W-0.408)<0.002,'roadHalf base '+W);
}
// portrait containment
{const W=430,H=700,hz=Math.max(104,Math.min(H*0.44,H-150)),base=H*0.82,t=(base-hz)/(H-hz);
 const rh=W*(0.035+0.505*Math.pow(t,1.12)),cx=rh*0.5/W,bw=Math.min(rh*0.84,W*0.40)/W;
 a(0.5-cx-bw/2>0.10&&2*cx-bw>0.03,'portrait contained with gap');}
console.log(`test-v207 ${n-f}/${n}`);process.exit(f?1:0);
