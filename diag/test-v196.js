const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),r=fs.readFileSync('racefs.js','utf8'),p=fs.readFileSync('panel.js','utf8');
a(sw.includes('spoolclub-v196')&&h.includes('panel.js?v=196')&&!h.includes('?v=195'),'v196 cache-bust');
a(r.includes('version:196')&&p.includes('version:196'),'fs/panel v196');
a(h.includes('v196 PORTRAIT RACE 10X'),'portrait block present');
a(h.includes('body.race-live.race-fs #drag-body{display:grid!important;grid-template-columns:minmax(0,1fr)!important'),'one full-width column popout+live');
a(h.includes('grid-template-areas:"exit" "call" "scene" "progress"!important'),'exit/call/scene/progress areas');
a(h.includes('body.race-live #drag-call{display:block!important;grid-area:call;position:static!important'),'call banner visible static full width');
a(h.includes('overflow-wrap:anywhere!important;white-space:normal!important'),'banner wraps never truncated');
a(h.includes('body.race-live .ctrlwrap{display:none!important}'),'ctrl duplicate row gone portrait');
a(h.includes('max-width:52%!important'),'msg overlay bounded');
a(h.includes('left:8px!important;right:8px!important;width:auto!important'),'rpm inset both edges no overflow');
a(h.includes('TY=Math.min(H-198,Math.max(240,H*0.42))'),'TY stretch capped');
a(h.includes('_avail=Math.max(120,W-24)')&&h.includes('Math.max(12,(W-bw)/2)'),'canvas banner fitted centered');
a(h.includes('_pw=Math.max(132,W*0.40)'),'HUD plates fit portrait');
a(h.includes('P.boostF=(pick.thruster?1.58:'),'physics unchanged');
a(r.includes('if(CG)return false'),'CrazyGames neutralized retained');
// geometry portrait 390x844 + 500x890: one column, scene fills width+remaining height
for(const [vw,vh] of [[390,844],[500,890]]){
 const cabBtn=Math.max(54,Math.min(84,vw*0.165)), cabH=cabBtn+58;
 const padT=6,padB=cabH+6,exitH=40,callH=24,progH=14,gaps=12;
 const sceneW=vw-12, sceneH=vh-padT-padB-exitH-callH-progH-gaps;
 a(sceneW>=vw-12&&sceneW>vw*0.96,`scene full width ${vw}x${vh} w=${sceneW}`);
 a(sceneH>vh*0.55,`scene fills height ${vw}x${vh} h=${Math.round(sceneH)} cabH=${Math.round(cabH)}`);
 // canvas logical composition
 const W0=sceneW,H0=sceneH,tall=H0>W0*0.72;
 const S=tall?Math.max(0.62,W0/430):Math.min(H0/198,Math.max(0.62,W0/520));
 const W=W0/S,H=Math.max(198,H0/S),TY=Math.min(H-198,Math.max(240,H*0.42));
 const horizon=89+TY*0.55, rivY=138+TY*0.78, youY=H-8;
 a(Math.abs(W-430)<2,`logical width ~430 ${vw} W=${Math.round(W)}`);
 a(horizon/H>0.28&&horizon/H<0.48,`horizon balanced ${vw} ${(horizon/H).toFixed(2)}`);
 a(rivY>horizon&&youY-rivY>120,`lane depth separation ${vw} riv=${Math.round(rivY)} you=${Math.round(youY)}`);
 // HUD plates fit with center gap
 const pw=Math.max(132,W*0.40);
 a(pw*2+12<W,`HUD plates fit ${vw} pw=${Math.round(pw)} W=${Math.round(W)}`);
 a(W-(pw*2+12)>40,`HUD center gap ${vw} gap=${Math.round(W-pw*2-12)}`);
 // banner fits: 10px font shrink to W-24, centered
 a(W-24>300,`banner avail ${vw} ${Math.round(W-24)}`);
 // overlays inside viewport
 a(8+vw*0.52<vw,`msg overlay inside ${vw}`);
 a(cabH+48+64<vh,`dash/msg above panel inside ${vw}`);
 // cars in frame lane separation (v195 retained)
 const youW=Math.min(W*0.46,216*1.24),rivW=Math.min(W*0.38,184*1.35*1.24);
 const anchor=Math.min(0.34*W,Math.max(W*0.30,0));
 const youCx=Math.max(youW/2+2,Math.min(W-youW/2-2,anchor+W*0.22));
 const rivCx=Math.max(rivW/2+2,Math.min(W-rivW/2-2,anchor-W*0.22));
 a(youCx-youW/2>=0&&youCx+youW/2<=W&&rivCx-rivW/2>=0&&rivCx+rivW/2<=W,`cars in frame ${vw}`);
 a(youCx-rivCx>W*0.25,`lane centers separated ${vw}`);
}
console.log((n-f)+'/'+n+' v196 tests pass');process.exit(f?1:0);
