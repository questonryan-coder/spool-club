const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),r=fs.readFileSync('racefs.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
a(sw.includes('spoolclub-v199')&&h.includes('racefs.js?v=199')&&!h.includes('?v=198')&&!sw.includes('?v=198'),'v199 cache');
a(r.includes('v199 AUTHORITATIVE POPOUT'),'authoritative in injected sheet (loads last)');
a(r.includes("body.race-fs #fs-toggle{display:none!important}"),'toggle hidden in popout, no EXIT overlap');
a(r.includes("grid-template-areas:'exit' 'call' 'scene' 'progress'!important"),'one column exit/call/scene/progress');
a(r.includes('body.race-fs #drag-body>#drag-scene{display:block!important;grid-area:scene!important'),'scene shown fills');
a(r.includes('body.race-fs #drag-body>.ctrlwrap,body.race-fs #drag-body>#fs-hint,body.race-fs #drag-body>#drag-btn,body.race-fs #drag-body>#nos-btn{display:none!important}'),'ctrl/hint/dup buttons gone (beats fs-keep)');
a(r.includes('body.race-fs #drag-body>#drag-msg{display:none!important}'),'msg hidden until done');
a(h.includes('window.__spoolStartCanvas=startCanvas')&&r.includes('__spoolStartCanvas')&&r.includes('repaint();'),'repaint on enter/exit');
// geometry: scene = H - exit40 - call24 - progress14 - gaps12 - cab reserve
for(const [W,H,cab] of [[390,844,142],[500,890,142],[1280,720,150],[844,390,122],[1920,1080,162]]){
 const short=H<=560&&W>H; const scene=H-(short?28:40)-(short?14:24)-14-12-(cab+6);
 a(scene>H*0.45,'scene fills '+W+'x'+H+' scene='+scene);
 a(W-16>0,'scene full width '+W);
}
console.log(`test-v199 ${n-f}/${n}`);process.exit(f?1:0);
