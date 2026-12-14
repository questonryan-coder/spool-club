const fs=require('fs');let fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+' '+m);if(!c)fail++};
const html=fs.readFileSync('index.html','utf8'),att=fs.readFileSync('attract.js','utf8'),
xb=fs.readFileSync('xbox.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(/spoolclub-v1[0-9][0-9]/.test(sw),'SW v129');
ok(html.includes('@media (min-width:900px)')&&html.includes('.wrap{max-width:920px'),'desktop wrap 920 (was 560 phone column)');
ok(html.includes('@media (min-width:1400px)')&&html.includes('max-width:1060px'),'wide wrap 1060');
ok(html.includes('.cardart{aspect-ratio:3/2'),'card art 3:2 matches source (was 16:9 crop)');
ok(html.includes('.mini img{height:auto;aspect-ratio:3/2'),'mini thumbs full 3:2 (was 64px strip crop)');
ok(html.includes('grid-template-columns:repeat(3,1fr)')&&html.includes('repeat(4,1fr)'),'garage/vault grids 3/4 cols desktop');
ok(html.includes('var S=Math.max(1,H0/198), W=W0/S, H=198'),'race scene logical-stage scaling');
ok(html.includes('g.setTransform(dpr*S,0,0,dpr*S,0,0)'),'canvas transform scales with stage');
ok(html.includes('imageSmoothingQuality="high"'),'race canvas smoothing high');
ok(att.includes('imageSmoothingQuality="high"'),'attract canvas smoothing high');
ok(att.includes('carW=Math.min(W*0.34,420)'),'attract car cap 420 (620px native art)');
ok(html.includes('width:min(92vw,1180px)')&&html.includes('960x540 native'),'intro video capped near native res desktop');
ok(xb.includes('max-width:1280px!important')&&!xb.includes('max-width:none'),'TV wrap capped (no full-bleed upscale)');
ok(html.includes('#drag-scene{height:clamp(300px,40vh,380px)}'),'desktop scene taller');
// balance/save untouched markers: no new save keys in this pass
ok(!html.includes('spoolclub_render'),'no new save keys');
console.log(fail?'FAILURES '+fail:'ALL PASS');process.exit(fail?1:0);
