const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const sr=fs.readFileSync('showroom.js','utf8'),sc=fs.readFileSync('screens.js','utf8'),
      i=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(sr.includes('alpha bbox')&&sr.includes('getImageData'),'frames alpha-bbox measured');
ok(sr.includes('var ground=H*.885'),'one ground line every angle');
ok(sr.includes('targetW=W*f.w'),'turntable width normalization');
ok(sr.includes('f.scene')&&sr.includes('objectFit="cover"'),'hero full-bleed, no black rectangle');
ok(sr.includes('blend=t<.72?0'),'hold angle clean, blend at boundary');
ok(sr.includes('snapTo=nearestStop(ang)'),'drag inertia snaps to stop');
ok(sr.includes('4 rendered angles, mirrored'),'honest angle claim');
ok(!sr.includes('every angle rendered'),'false claim gone');
ok(sr.includes('id="sr-dots"')&&sr.includes('STOP_LABELS'),'angle stop chips');
ok(sr.includes('<svg'),'prev/next svg arrows render');
ok(i.indexOf('id="showroom360"')<i.indexOf('id="garage"'),'showroom first in garage, fits page 1');
ok(sc.includes('#page-up{background:radial-gradient')&&sc.includes('#page-down{background:radial-gradient'),'pager one neon half-button unit');
ok(sc.includes('p.shift'),'scrollIntoView centers target, no split card');
ok(i.includes('showroom.js?v=7293')&&i.includes('screens.js?v=7293'),'version bumps');
ok(sw.includes('spoolclub-v7293')&&sw.includes('showroom.js?v=7293')&&sw.includes('screens.js?v=7293'),'sw cache+shell');
console.log(`test-v7293 ${n-f}/${n}`);process.exit(f?1:0);
