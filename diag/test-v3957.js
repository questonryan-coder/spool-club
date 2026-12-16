const fs=require('fs'),s=fs.readFileSync(__dirname+'/../index.html','utf8'),
 r=fs.readFileSync(__dirname+'/../racefs.js','utf8'),
 a=fs.readFileSync(__dirname+'/../arcade.js','utf8'),
 p=fs.readFileSync(__dirname+'/../pinkslip.js','utf8');
let n=0,f=0;const t=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
// slip root cause: no transform centering anywhere for drag-msg; both sheets margin-auto
t(!/#drag-msg\{[^}]*translateX\(-50%\)/.test(s),'index slip no translateX centering');
t(s.includes('margin-inline:auto!important;transform:none!important;width:min(620px,96dvw)'),'index slip margin-auto');
t(r.includes('margin-inline:auto!important;transform:none!important;width:min(560px,94dvw)'),'racefs slip margin-auto (later sheet agrees)');
t(!/race-result #drag-body>#drag-msg\{display:block!important;position:absolute!important;left:10px/.test(r),'racefs no left:10 slip');
// exhaust polish
t(s.includes('wet-asphalt reflection streak'),'wet reflection');
t(s.includes('dual-tip monsters/hypers'),'dual tip');
t(s.includes('anti-lag crackle'),'crackle');
t(s.includes('rival sprays mid-track'),'rival spray jet');
t(s.includes('flame light spill on asphalt'),'light spill');
// crew/show/staging
t(a.includes('+25 coins</b> from the crew pot'),'callout pot bonus');
t(a.includes('underglow')&&a.includes('Judges circled'),'show judge variety');
t(p.includes('BPM THEME')&&p.includes('LAUNCH RPM'),'staging dial real values + bpm chip');
t(p.includes('.ps-bubble:after'),'quote bubble tail');
t(!/pink[- ]slip/i.test((s+a+p).replace(/pinkslip\.js|spoolclub_pinkslip|data-goto="pink"/g,'')),'no pink-slip wording');
t(fs.readFileSync(__dirname+'/../sw.js','utf8').includes('spoolclub-v3957'),'sw v3957');
t(s.includes('.logo-club{background:linear-gradient(180deg,#ff7ad9,#ff2ea6'),'CLUB pink DOM');
t(fs.readFileSync(__dirname+'/../logo.js','utf8').includes('#ff2ea6'),'CLUB pink canvas');
t(s.includes('#12041f'),'night-meet theme');
t(s.includes('flame never hard-clips'),'jet edge cap');
t(s.includes('anchored at rear bumper'),'bumper anchor');
t(s.includes('ultimate portrait target'),'portrait brand soul');
console.log(`test-v3957 ${n-f}/${n}`);process.exit(f?1:0);
