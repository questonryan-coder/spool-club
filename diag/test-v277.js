const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const [s,m] of [['NEXT BEST ACTION','v266'],['TRACK REPORT','v267'],['RECORD CHASE','v268'],['BRACKET NIGHT','v269'],['CREW CHANT','v270'],['RESPECT','v271'],['COIN GOAL','v272'],['PICK YOUR FIGHT','v273'],['REACTION GRADE','v274'],['CALM FLASH','v275'],['GARAGE SPOTLIGHT','v276'],['loop v277','v277']]) ok(cy.includes(s),m+' '+s);
ok(cy.includes('CLUB OATH')&&cy.includes('PINK-SLIP')||cy.includes('THEME GARAGE'),'prior kept');
ok(sw.includes('spoolclub-v277')&&idx.includes('cycles.js?v=277')&&!idx.includes('?v=265'),'v277 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log(e.message)}}
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++}}
ok(bad===0,'syntax clean');console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
