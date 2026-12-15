// v144 owner: phone race was better before v126 fullscreen deck.
// Phones = classic stacked layout; desktop/TV/kiosk keep deck.
const fs=require('fs');let fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+' '+m);if(!c)fail++};
const race=fs.readFileSync('racefs.js','utf8'),dev=fs.readFileSync('device.js','utf8'),
 html=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(race.includes('function isPhone()')&&race.includes('pointer:coarse'),'phone detection coarse pointer');
ok(race.includes('if(isPhone()&&!KIOSK)return'),'enter() refuses deck on phones (kiosk exempt)');
ok(race.includes('window.innerWidth>=900&&!isPhone()'),'STAGE auto-enter desktop only, phone landscape 915 no longer trips');
ok(race.includes('#fs-toggle{display:none!important}'),'fullscreen toggle hidden on phones');
ok(!dev.includes('min-height:104px'),'v132 thumb-zone deck overrides removed');
ok(dev.includes('@media (pointer:coarse){#fs-hint{display:none!important}}'),'keyboard hints hidden on touch');
ok(dev.includes('body:not(.dev-kb) #dev-keys'),'Keys hidden on touch until keyboard');
ok(html.includes('NITROUS \\u2014 one shot, fire in the orange window</button>'),'classic full NITROUS label restored');
ok(html.includes('id="drag-btn" class="btn-collect" style="width:100%"'),'classic full-width main button');
ok(html.includes('id="nos-btn" class="btn-collect" style="width:100%;margin-top:8px'),'classic full-width NITROUS below');
// desktop/TV/store kept
ok(race.includes('grid-template-areas')&&race.includes('EXIT RACE'),'desktop deck + EXIT kept');
ok(dev.includes('dev-tv')&&dev.includes('dev-car'),'TV + car guard kept');
ok(fs.existsSync('store.js')&&html.includes('store.js'),'store mode kept');
ok(sw.includes('spoolclub-v144')&&race.includes('version:144')&&dev.includes('version:144'),'v144 everywhere');
new Function(race);new Function(dev);ok(true,'syntax parses');
console.log(fail?'FAILURES '+fail:'ALL PASS');process.exit(fail?1:0);
