const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),r=fs.readFileSync('racefs.js','utf8'),p=fs.readFileSync('panel.js','utf8');
a(sw.includes('spoolclub-v197')&&h.includes('panel.js?v=197')&&!h.includes('?v=196'),'v197 cache-bust');
a(r.includes('version:197')&&p.includes('version:197'),'fs/panel v197');
a(h.includes('v197 ITCH EMBED 1280x720'),'v197 block');
a(h.includes('body.race-fs #drag-body,body.race-live #drag-body{display:grid!important;grid-template-columns:minmax(0,1fr)!important'),'landscape fs+live one column');
a((h.match(/grid-template-areas:"exit" "call" "scene" "progress"!important/g)||[]).length>=3,'exit/call/scene/progress all states');
a(h.includes('body.race-fs #drag-btn,body.race-fs #nos-btn{display:none!important}'),'duplicate button rows gone popout');
a(h.includes('body.race-fs .ctrlwrap,body.race-live .ctrlwrap,body.race-fs #fs-hint{display:none!important}'),'ctrl/hint rows gone landscape');
a(h.includes('max-width:min(520px,44%)!important'),'msg overlay bounded landscape');
a(h.includes('body.race-fs:not(.race-live) #drag-body'),'portrait popout pre-live unified');
a(h.includes('height:min(36dvh,300px)!important'),'pre-race embed scene compact');
a(h.includes('P.boostF=(pick.thruster?1.58:'),'physics unchanged');
a(r.includes('if(CG)return false'),'CrazyGames neutralized');
// geometry: scene = viewport - exit40 - call24 - progress14 - gaps12 - pad - cabH
for(const [vw,vh,label] of [[1280,720,'itch embed'],[844,390,'phone landscape'],[1920,1080,'TV'],[390,844,'portrait'],[500,890,'portrait2']]){
 const land=vw>vh;
 const cabBtn=land?Math.max(52,Math.min(92,vh*0.125)):Math.max(54,Math.min(84,vw*0.165));
 const cabH=cabBtn+(land?52:58);
 const sceneW=vw-(land?16:12), sceneH=vh-6-(cabH+6)-40-24-14-12;
 a(sceneW>vw*0.96,`scene full width ${label} ${sceneW}`);
 a(sceneH>vh*(vh<560?0.45:0.55),`scene fills height ${label} h=${Math.round(sceneH)} cabH=${Math.round(cabH)}`);
 a(sceneH>180,`scene not squished ${label} h=${Math.round(sceneH)}`);
 // canvas composition
 const W0=sceneW,H0=sceneH,tall=H0>W0*0.72;
 const S=tall?Math.max(0.62,W0/430):Math.min(H0/198,Math.max(0.62,W0/520));
 const W=W0/S,H=Math.max(198,H0/S),TY=Math.min(H-198,Math.max(240,H*0.42));
 const horizon=(89+TY*0.55)/H;
 a(horizon>0.25&&horizon<0.55,`horizon balanced ${label} ${horizon.toFixed(2)} W=${Math.round(W)} H=${Math.round(H)}`);
 const youW=Math.min(W*(tall?0.46:0.44),216*1.24),rivW=Math.min(W*0.38,184*1.24);
 const anchor=Math.min(0.34*W,Math.max(Math.max(216,184)*1.24/2+12,0));
 const youCx=Math.max(youW/2+2,Math.min(W-youW/2-2,anchor+W*0.22));
 const rivCx=Math.max(rivW/2+2,Math.min(W-rivW/2-2,anchor-W*0.22));
 a(youCx-youW/2>=0&&youCx+youW/2<=W&&rivCx-rivW/2>=0&&rivCx+rivW/2<=W,`cars in frame ${label}`);
 a(youCx-rivCx>W*0.2,`lane separation ${label} ${Math.round(youCx-rivCx)}`);
 // overlays inside, above panel, no overlap dash/msg horizontally at embed
 a(cabH+44+52<vh,`overlays above panel inside ${label}`);
 if(land)a(Math.min(520,vw*0.44)+420<vw,`msg+dash no overlap ${label}`);
}
console.log((n-f)+'/'+n+' v197 tests pass');process.exit(f?1:0);
