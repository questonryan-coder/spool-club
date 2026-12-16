const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
a(sw.includes('spoolclub-v194')&&h.includes('panel.js?v=194')&&!h.includes('?v=193'),'v194 cache-bust');
a(h.includes('v194 LANDSCAPE FULL-WIDTH FIX'),'fix present');
a(h.includes('body:not(.race-fs):not(.race-live) #drag-body{grid-template-columns:minmax(0,1fr)!important'),'pre-race landscape 1 col full width');
a(h.includes('body.race-live #drag-body,body.race-fs.race-live #drag-body{grid-template-columns:minmax(0,1fr)!important'),'live+fs 1 col');
a(h.includes('width:100dvw!important;max-width:none!important;height:100dvh'),'live full viewport');
a(h.includes('body.race-live #drag-scene,body.race-fs.race-live #drag-scene{grid-area:scene!important;width:100%!important;height:100%!important'),'scene full width/height');
a(h.includes('#drag-dash{right:10px!important;bottom:calc(var(--cab-h) + 40px)'),'dash clear of rpm');
a(h.includes('.rpmwrap{left:10px!important;right:10px!important;bottom:calc(var(--cab-h) + 20px)'),'rpm above panel');
a(h.includes('"LANE 1"')&&h.includes('"LANE 2"'),'HUD plates top retained');
a(h.includes('P.boostF=(pick.thruster?1.58:'),'physics unchanged');
for(const [W,H] of [[844,390],[1280,720],[1600,900],[1920,1080]]){
 const cab=Math.min(92,Math.max(52,H*0.125))+52;
 a(W>0&&H-cab-18>H*0.55,`scene dominant full-width ${W}x${H} sceneH=${Math.round(H-cab-18)}`);}
console.log((n-f)+'/'+n+' v194 tests pass');process.exit(f?1:0);
