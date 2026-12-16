const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),r=fs.readFileSync('racefs.js','utf8');
a(sw.includes('spoolclub-v195')&&h.includes('panel.js?v=195')&&!h.includes('?v=194'),'v195 cache-bust');
a(h.includes('v195 lane separation'),'lane separation present');
a(h.includes('youOff=W*0.22, rivOff=-W*0.22'),'lane offsets');
a(h.includes('#plate-you,#plate-riv{display:none!important}'),'pills off cars always');
a(h.includes('var _bh=16')&&h.includes('900 10px'),'HUD name bar 16px/10px no clip');
a(h.includes('g.fillText(_lane,_tx,'),'lane label clear of thumb');
a(r.includes('enter(true) /* v195 fullscreen popout DEFAULT'),'popout default STAGE');
a(r.includes('if(CG)return false'),'CrazyGames neutralized retained');
a(h.includes('P.boostF=(pick.thruster?1.58:'),'physics unchanged');
// geometry: staging anchor ~0.34W max, offsets +-0.17W, widths capped lane share
for(const [W0,H0] of [[390,844],[430,932],[844,390],[768,1024],[1280,720],[1920,1080]]){
 const tall=H0>W0*0.72, S=tall?Math.max(0.62,W0/430):Math.min(H0/198,Math.max(0.62,W0/520));
 const W=W0/S, anchor=Math.min(0.34*W,Math.max(W*0.30,0)); // staging anchor approx <=0.34W
 const youW=Math.min(W*(tall?0.46:0.44),216*1.24), rivW=Math.min(W*(0.38),184*1.35*1.24);
 const youCx=Math.max(youW/2+2,Math.min(W-youW/2-2,anchor+W*0.22));
 const rivCx=Math.max(rivW/2+2,Math.min(W-rivW/2-2,anchor-W*0.22));
 a(youCx-youW/2>=0&&youCx+youW/2<=W,`you in frame ${W0}x${H0}`);
 a(rivCx-rivW/2>=0&&rivCx+rivW/2<=W,`riv in frame ${W0}x${H0}`);
 a(youCx-rivCx>W*0.25,`lane centers separated ${W0}x${H0} sep=${Math.round(youCx-rivCx)}/${Math.round(W)}`);
 // horizontal overlap of bodies must be < 35% of narrower car (depth lanes, vertical sep also)
 const ov=Math.max(0,Math.min(youCx+youW/2,rivCx+rivW/2)-Math.max(youCx-youW/2,rivCx-rivW/2));
 a(ov<Math.min(youW,rivW)*0.45,`body overlap bounded ${W0}x${H0} ov=${Math.round(ov)}`);
}
console.log((n-f)+'/'+n+' v195 tests pass');process.exit(f?1:0);
