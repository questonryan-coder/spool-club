const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const [s,m] of [["PHOTO-FINISH CLUB", "v302"], ["SHIFT SCHOOL", "v303"], ["BURNOUT SCHOOL", "v304"], ["NITROUS SCHOOL", "v305"], ["LAST DIAL", "v306"], ["LOOK LOYALTY", "v307"], ["CHECK-IN STREAK", "v308"], ["RESPECT GIVEN", "v309"], ["ten past three hundred", "v310"], ["REMATCH READY", "v311"], ["SESSION TARGET", "v312"], ["loop v313", "v313"]]) ok(cy.includes(s),m+' '+s);
ok(cy.includes('loop v301'),'prior kept');
ok(sw.includes('spoolclub-v313')&&idx.includes('cycles.js?v=313')&&cy.includes('version:313'),'v313 everywhere');
const vm=require('vm');let bad=0;
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++}}
for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++}}
ok(bad===0,'syntax clean');console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
