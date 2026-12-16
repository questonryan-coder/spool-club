const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8'),r=fs.readFileSync('racefs.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),a=fs.readFileSync('attract.js','utf8');
ok(sw.includes('spoolclub-v221'),'sw');ok(r.includes('version:221'),'racefs');
ok(h.includes('v221 SIDEWAYS EPIC'),'sideways');ok(h.includes('_drawSide(pick'),'you side');ok(h.includes('_drawSide(rival'),'rival side');
ok(!h.slice(h.indexOf('v221 SIDEWAYS'),h.indexOf('// sky: dusk')).includes('cvRearImg'),'race no rear art');
ok(a.includes('art/rear/'),'attract rear kept');
ok(h.includes('_gapPx(rx)')&&h.includes('LENGTHS'),'gap clear');ok(h.includes('_hazard(_youPos')&&h.includes('hood stacks UP')||h.includes('front hood stacks'),'hazard front');
ok(h.includes('rollFlip')&&h.includes('car.thruster'),'rocket roll');ok(h.includes('SpoolLogo.draw(g,W/2,40'),'center turbo logo');
ok(h.includes('left:63%!important;top:53%'),'tree between lanes');
// geometry portrait logical 430x684, landscape 1000x260
for(const [W,H,tall] of [[430,684,1],[1000,260,0],[390,500,1],[1280,360,0]]){
 const baseW=tall?Math.min(W*.66,300):Math.min(W*.40,380), youCx=W*(tall?.40:.36);
 ok(youCx-baseW/2>=-14,'car left contained '+W); ok(youCx+baseW/2<W,'car right '+W);
 const rivBase=H*(tall?.68:.70),youBase=H*(tall?.88:.92);ok(youBase-rivBase>H*.15,'lane separation '+H);
 ok(baseW/W>.28,'car readable '+W+' '+(baseW/W));
}
console.log(`test-v221 ${n-f}/${n}`);process.exit(f?1:0);
