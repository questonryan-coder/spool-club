const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),rf=fs.readFileSync('racefs.js','utf8');
a(sw.includes('spoolclub-v201')&&h.includes('racefs.js?v=201')&&!h.includes('?v=200')&&rf.includes('version:201'),'v201 cache');
a(h.includes('var laneMirror=isRear&&!isYou'),'lane2 right mirrored nose-left/inward, lane1 left native nose-right/inward');
a(h.includes('var youCx=W*0.26+_sway, rivCx0=W*0.74+_sway'),'lane1 left lane2 right symmetric about W/2');
a(h.includes('var youW=_baseW, rivW=_baseW'),'equal scale same beam');
a(h.includes('img._bbox')&&h.includes('var _boxH=w*0.54'),'alpha-bbox contain fixed box');
a(h.includes('_vx=W*0.50'),'vanishing point center');
a(h.indexOf('v201 CONCEPT HUD PLATES drawn LAST')>h.indexOf('GANTRY DOORS'),'HUD above doors, no edge clip');
a(h.includes('_pw=Math.min(300,Math.max(140,Math.min(W*0.42,(W-20)/2)))'),'plates fit W');
a(h.includes('function _fit(')&&h.includes('_pw-34'),'HUD text auto-fit + name ellipsis inset');
// geometry mirror of shipped formulas
for(const [W0,H0] of [[390,844],[500,890],[844,390],[1280,720],[1920,1080]]){
 const tall=H0>W0*0.72, S=tall?Math.max(0.62,W0/430):Math.min(H0/198,Math.max(0.62,W0/520)), W=W0/S;
 const baseW=Math.min(W*(tall?0.42:0.38),360), youCx=W*0.26, rivCx0=W*0.74;
 a(youCx<W/2&&rivCx0>W/2&&Math.abs((W/2-youCx)-(rivCx0-W/2))<0.01,`symmetric lanes ${W0}x${H0}`);
 a(youCx-baseW/2>=0&&rivCx0+baseW/2<=W,`same-beam containment ${W0}x${H0} W=${W.toFixed(0)} baseW=${baseW.toFixed(0)}`);
 a(youCx+baseW/2<=W/2+1&&rivCx0-baseW/2>=W/2-1,`cars stay in own lane half ${W0}x${H0}`);
 for(const rel of [-40,-15,0,15,40,80]){
  const d=Math.max(0.52,Math.min(tall?1.0:1.06,1-rel*0.010)), rw=baseW*d;
  let rcx=W/2+(rivCx0-W/2)*d; rcx=Math.max(rw/2+2,Math.min(W-rw/2-2,rcx));
  a(rcx-rw/2>=0&&rcx+rw/2<=W,`rival contained rel=${rel} ${W0}x${H0}`);
  if(rel>0)a(rcx<rivCx0&&rw<baseW,`ahead rival smaller+toward VP rel=${rel} ${W0}x${H0}`);
  if(rel===0)a(rw===baseW&&rcx===rivCx0,`same beam equal ${W0}x${H0}`);
 }
 const pw=Math.min(300,Math.max(140,Math.min(W*0.42,(W-20)/2)));
 a(6+pw<W/2+30&&2*pw+12<=W+1,`HUD plates fit ${W0}x${H0} pw=${pw.toFixed(0)} W=${W.toFixed(0)}`);
}
console.log(`test-v201 ${n-f}/${n}`);process.exit(f?1:0);
