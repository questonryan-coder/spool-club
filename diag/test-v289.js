const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const [s,m] of [['QUALIFYING','v278'],['TRAP SPEED CLUB','v279'],['SESSION PLAN','v280'],['FORM GRAPH','v281'],['MOMENTUM','v282'],['CREW PICK','v283'],['TUNE NOTE','v284'],['FOCUS MODE','v285'],['⌨️ Keys','v286'],['EXPORT LOG','v287'],['CLUBHOUSE RESET','v288'],['loop v289','v289']]) ok(cy.includes(s),m+' '+s);
ok(cy.includes('THEME GARAGE')&&cy.includes('PINK-SLIP')===false||cy.includes('THEME GARAGE'),'prior kept');
ok(cy.includes('esc(S.tuneNote')&&cy.includes('maxlength="90"'),'tune note escaped+capped');
ok(cy.includes('S={theme:keepTheme}'),'reset cycles-only keeps theme');
ok(cy.includes('isContentEditable'),'keys ignore typing');
ok(sw.includes('spoolclub-v289')&&idx.includes('cycles.js?v=289')&&cy.includes('version:289'),'v289 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log(e.message)}}
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++}}
ok(bad===0,'syntax clean');console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
