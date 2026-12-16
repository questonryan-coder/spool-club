const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),at=fs.readFileSync('attract.js','utf8'),pn=fs.readFileSync('panel.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),lg=fs.readFileSync('logo.js','utf8'),wa=fs.readFileSync('watch.html','utf8'),tr=fs.readFileSync('trailer.html','utf8');
a(sw.includes('spoolclub-v211')&&h.includes('logo.js?v=211')&&!h.includes('?v=210'),'v211 cache+logo load');
a(lg.includes('BOTH O')&&lg.includes('turboSVG(cls)+turboSVG(cls)'),'both O turbos DOM');
a((h.match(/aria-label="Spool Club"/g)||[]).length>=2,'header+intro logo');
a(h.includes('both O turbos gantry')&&h.includes('both O turbos barrier')&&h.includes('both O turbos center logo')&&h.includes('both O turbos billboard'),'canvas surfaces');
a(at.includes('SpoolLogo.html()')&&at.includes('attract gantry')&&at.includes('attract barrier'),'attract surfaces');
a(pn.includes('cab-logo')&&pn.includes('SpoolLogo.html()'),'panel logo');
a(h.includes("SpoolLogo.html():'SPOOL CLUB'")&&h.includes('TIMESLIP'),'timeslip logo');
a(wa.includes('aria-label="Spool Club"')&&tr.includes('aria-label="Spool Club"'),'watch+trailer logo');
a(h.includes('tallScene?H*0.34:H*0.51'),'v210 portrait retained');
// canvas measure sanity with stub
global.window={};eval(lg.replace('window.SpoolLogo','global.window.SpoolLogo'));
const ctx={font:'',measureText:s=>({width:s.length*10}),save(){},restore(){},beginPath(){},arc(){},fill(){},stroke(){},moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},fillText(){}};
a(window.SpoolLogo.measure(ctx,20)>window.SpoolLogo.measure(ctx,20,false),'measure club wider');
a(window.SpoolLogo.html().match(/<svg/g).length===2,'html exactly 2 turbos');
console.log(`test-v211 ${n-f}/${n}`);process.exit(f?1:0);
