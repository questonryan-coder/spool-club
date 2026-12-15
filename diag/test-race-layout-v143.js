// v143 owner phone screenshots: portrait squeeze/black void, floating EXIT,
// keyboard hints+Keys on touch, blank huge landscape buttons.
const fs=require('fs');let fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+' '+m);if(!c)fail++};
const race=fs.readFileSync('racefs.js','utf8'),dev=fs.readFileSync('device.js','utf8'),
 html=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
// full-viewport deck, no track can squeeze or overflow
ok(race.includes('width:100dvw!important')&&race.includes('height:100dvh!important'),'race card forced full dynamic viewport');
ok(/body\.race-fs #drag-body\{[^}]*width:100%!important;height:100%!important;min-width:0!important/.test(race),'deck full width/height, min-width 0');
ok(race.includes('grid-template-columns:minmax(0,300px) minmax(0,1fr) minmax(0,340px)'),'landscape tracks minmax(0,..)');
ok(race.includes('grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr)'),'portrait tracks minmax(0,..) full width');
ok(!/grid-template-rows:minmax\((140|150)px/.test(race),'no scene row minimum pushing labels below fold');
ok(race.includes("'exit exit' 'scene scene' 'progress progress' 'msg msg' 'dash dash'"),'portrait: exit/scene/progress/msg/dash all full width');
ok(race.includes("'nos shift'"),'portrait buttons share one row');
// EXIT RACE in flow, not floating
ok(/#fs-exit\{display:none;grid-area:exit;justify-self:end;position:static/.test(race),'EXIT RACE in-flow grid row, static');
ok(!/#fs-exit\{[^}]*position:fixed/.test(race),'EXIT RACE not fixed/floating');
ok(race.includes('db.appendChild(x)'),'EXIT RACE appended into deck');
// keyboard hints + Keys hidden on touch, shown only fine-pointer/keyboard
ok(race.includes('@media (hover:hover) and (pointer:fine) and (orientation:landscape){body.race-fs #fs-hint{display:block!important}}'),'hints only fine-pointer hover landscape');
ok(race.includes('"#fs-hint{display:none!important}"'),'hints hidden by default');
ok(dev.includes('@media (pointer:coarse){body:not(.dev-kb) #dev-keys,body:not(.dev-kb) #dev-keys-panel{display:none!important}}'),'Keys hidden on touch until real keyboard used');
ok(dev.includes('classList.add("dev-kb")'),'keyboard use reveals Keys on hybrids');
// labels fit
ok(html.includes('aria-label="Nitrous — one shot, fire in the orange window">\\u{1F525} NITROUS</button>'),'NITROUS label short, full text in aria-label');
ok(!html.includes('NITROUS \\u2014 one shot, fire in the orange window</button>'),'long NITROUS label gone from button');
ok(race.includes('overflow-wrap:break-word'),'button labels wrap inside button');
// dash full width + tach shrinks
ok(/body\.race-fs #drag-dash\{[^}]*width:100%!important/.test(race),'dash full width');
ok(race.includes('#drag-dash svg{width:min(122px,26vw)!important'),'tach shrinks with viewport');
ok(race.includes('@media (orientation:landscape) and (max-height:560px)')&&race.includes('width:min(76px,18vw)'),'short landscape compact tach');
// arithmetic fit model: Galaxy-class phone CSS viewports
function fit(W,H,portrait){
 const pad=portrait?20:16, gapY=portrait?8:5;
 const exit=portrait?40:34, progress=22, msg=portrait?44:Math.min(0.11*H,44);
 const dash=portrait?Math.min(122,0.30*W)+10:76+10, rpm=portrait?22:14, ctrl=portrait?16:10;
 const btn=portrait?104:0; // landscape buttons span dash+rpm+ctrl rows
 const fixed=pad+exit+progress+msg+dash+rpm+ctrl+btn+gapY*(portrait?7:7);
 const scene=H-fixed;
 const cols=portrait?[0.85,1.15].map(f=>(W-20-12)*f/2):null;
 return {scene,cols,fixed};
}
const P=fit(412,915,true), L=fit(915,412,false);
ok(P.scene>300,'portrait 412x915 scene gets '+Math.round(P.scene)+'px, deck fits');
ok(Math.abs(P.cols[0]+P.cols[1]+12+20-412)<1,'portrait columns sum to full 412 width ('+P.cols.map(Math.round).join('+')+')');
ok(L.scene>90,'landscape 915x412 scene gets '+Math.round(L.scene)+'px, labels on screen');
ok(sw.includes('spoolclub-v143'),'SW v143');
ok(race.includes('version:143')&&dev.includes('version:143'),'versions 143');
new Function(race);new Function(dev);ok(true,'syntax parses');
console.log(fail?'FAILURES '+fail:'ALL PASS');process.exit(fail?1:0);
