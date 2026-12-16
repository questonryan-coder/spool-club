// v244 dial-in
const fs=require('fs');let pass=0,fail=0;
const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(cy.includes('CHALLENGE OF THE DAY')&&cy.includes('MISSIONS'),'daily mission');
ok(cy.includes('TROPHY WALL')&&cy.includes('Earned, never bought'),'trophy wall');
ok(cy.includes('Theme of the Night')&&cy.includes('SHUFFLE LOOK'),'night+shuffle');
ok(cy.includes('BLEND ALL FOUR')&&cy.includes('cy-blend'),'blend mode');
ok(cy.includes('VOTE FOR THIS LOOK')&&cy.includes('themeRaces')&&cy.includes('WEAR THE'),'trial-error vote');
ok(cy.includes('THEME GARAGE')&&cy.includes('DESERT SUNSET')&&cy.includes('2030 FUTURE')&&cy.includes('RETRO CHROME')&&cy.includes('PINK-SLIP NEON'),'4 themes');
ok(cy.includes('applyTheme')&&cy.includes('cy-desert')&&cy.includes('cy-future')&&cy.includes('cy-chrome'),'theme apply');
ok(cy.includes('SHIFT SCHOOL'),'shift kept');
ok(cy.includes('CREW GARAGE'),'crew kept');
ok(cy.includes('DIAL-IN CHALLENGE'),'dial-in kept');
ok(cy.includes('diff<=0.05')&&cy.includes('diff<=0.15'),'grading bands');
ok(cy.includes('!STORE&&window.__spoolCoins'),'store no coin bonus');
ok(cy.includes('__cyHooked'),'finish wrapped once');
ok(cy.includes('TREE TRAINER'),'v235 kept');
ok(sw.includes('spoolclub-v244')&&idx.includes('cycles.js?v=244')&&!idx.includes('?v=235'),'v244 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){ if(/ld\+json/.test(m[1]))continue; try{new vm.Script(m[2])}catch(e){bad++} }
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){ try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++} }
ok(bad===0,'syntax clean');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
