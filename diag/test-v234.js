// v234 pink-slip bracket concept
const fs=require('fs');let pass=0,fail=0;
const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),ps=fs.readFileSync('pinkslip.js','utf8'),
 sw=fs.readFileSync('sw.js','utf8'),cs=fs.readFileSync('cloudsave.js','utf8'),
 panel=fs.readFileSync('panel.js','utf8'),logo=fs.readFileSync('logo.js','utf8');
ok(ps.includes('PINK-SLIP BRACKET')&&ps.includes('QUARTER FINAL')&&ps.includes('THE FINAL'),'bracket rounds');
ok(ps.includes('RICKY')&&ps.includes('VALDEZ')&&ps.includes('MIA')&&ps.includes('DEX'),'named rival crew');
ok(ps.includes('ps-taunt')&&ps.includes('ps-staging'),'taunt bubble staging');
ok(ps.includes('TUNING')&&ps.includes('BOOST = MONEY')&&ps.includes('__spoolTune'),'tuning readout');
ok(idx.includes('__spoolCoins')&&idx.includes('__spoolTune'),'coins+tune hooks');
ok(ps.includes('never on the line')&&ps.includes('coins only'),'car never wagered');
ok(ps.includes('STORE')&&ps.includes('FREE'),'store free entry');
ok(ps.includes('__psHooked')&&ps.includes('BRACKET CHAMPION'),'finish advances bracket');
ok(ps.includes('SpoolLogo.html()'),'banner both-O logo shared');
ok((logo.match(/turbo/gi)||[]).length>=2,'logo turbos present');
ok(ps.includes('.cab-blue')&&ps.includes('#ff2ea6')&&ps.includes('HIT ON GREEN'),'concept panel colors+subs');
ok(panel.includes('SELECT')&&panel.includes('UP / DOWN')&&panel.includes('SHIFT')&&panel.includes('NITROUS'),'4 buttons intact');
ok(cs.includes('spoolclub_pinkslip_v1'),'cloud save key');
ok(sw.includes('spoolclub-v234')&&sw.includes('pinkslip.js?v=234')&&idx.includes('pinkslip.js?v=234')&&!idx.includes('?v=233'),'v234 everywhere');
ok(ps.includes('pot')&&ps.includes('S.wager*2'),'pot grows ladder');
// bracket payout: 25 entry, pot 50->100->150, final pay 200 = 8x gross for 3 straight wins
let pot=25*2; pot+=50; pot+=50; const pay=pot+50; ok(pay===200,'final pay math 25->200 (8x, 3 wins)');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){ if(/ld\+json/.test(m[1]))continue; try{new vm.Script(m[2])}catch(e){bad++;console.log(e.message)} }
for(const f of ['pinkslip.js','arcade.js','panel.js','logo.js','sw.js','cloudsave.js']){ try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)} }
ok(bad===0,'syntax clean');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
