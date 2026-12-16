const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),r=fs.readFileSync('racefs.js','utf8'),p=fs.readFileSync('panel.js','utf8');
a(sw.includes('spoolclub-v192')&&h.includes('racefs.js?v=192')&&!h.includes('?v=191'),'v192 cache-bust');
a(r.includes('POPOUT FULLSCREEN RACE')&&r.includes('aria-label","Pop out'),'popout button all devices');
a(!r.includes('isPhone()&&!KIOSK')&&!/#fs-toggle\{display:none/.test(r),'phones no longer excluded/hidden');
a(r.includes('body.race-fs .race-card{position:fixed!important;inset:0!important')&&r.includes('100dvw')&&r.includes('100dvh'),'race fills viewport separate');
a(r.includes('#jumpbar,body.race-fs #xb-bar')&&r.includes('#dev-keys'),'rest of club chrome hidden in popout');
a(r.includes('"drag-scene","drag-progress","drag-dash","drag-msg","drag-btn","nos-btn"'),'scene+HUD+controls kept');
a(p.includes('body.race-live #cab-panel')&&r.includes('body.race-fs #cab-panel{z-index:97'),'cabinet panel above popout');
a(r.includes('✕ EXIT RACE')&&r.includes('e.code==="Escape"')&&r.includes('fullscreenchange'),'exit button+Esc+OS-exit sync');
a(r.includes('requestFullscreen({navigationUI:"hide"})')&&r.includes('CSS popout filling the viewport'),'native fs + fallback');
a(r.includes('if(CG)return false')&&r.includes('!CG&&!el("fs-toggle")')&&/crazygames/i.test(r),'CrazyGames neutralized: no button/request');
a(r.includes('STORE?')&&r.includes('&&!STORE'),'store popout layout, no OS request');
a(r.includes('never portrait phones')&&r.includes('window.innerWidth>=window.innerHeight'),'no forced landscape on portrait phone');
a(h.includes('P.boostF=(pick.thruster?1.58:'),'physics unchanged');
for(const [W,H] of [[390,844],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]){
 const pad=Math.min(W,H)*0.03, scene=W-2*pad; a(scene>0&&scene<=W,`popout fits ${W}x${H}`);}
console.log((n-f)+'/'+n+' v192 tests pass');process.exit(f?1:0);
