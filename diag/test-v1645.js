const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
for(const s of ["rivalReturn","batch1645HTML()","cy-rivalreturn-copy","RIVAL RETURN","loop v1645"]) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v1645')&&idx.includes('cycles.js?v=1645')&&cy.includes('version:1645')&&sw.includes('cycles.js?v=1645'),'v1645 everywhere');
ok(cy.includes('batch1609HTML()+batch1621HTML()+batch1633HTML()+batch1645HTML()'),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
const seedLog=[['<b>Mia</b>',0,13.5],['Dex',0.1,13.4],['<b>Mia</b>',4,13.1],['Dex',4.1,13.2],['<b>Mia</b>',8,12.9],['Dex',8.1,13.0],['<b>Mia</b>',8.2,13.3],['Dex',8.3,13.35],['<b>Mia</b>',8.4,13.45],['Dex',8.5,13.5]].map((a,n)=>({car:'<b>Supra</b>',et:a[2],mph:112+n,win:n%3!==2,rival:a[0],ts:new Date(2026,10,1,10,0).getTime()+a[1]*86400000}));
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes("RIVAL RETURN")&&cardEl.innerHTML.includes("DUSTY KEYS"),'v1645 painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Mia&lt;/b&gt;')&&cardEl.innerHTML.includes('&lt;b&gt;Supra&lt;/b&gt;'),'escaping holds');
ok(/DEEP STATS — TAP TO OPEN",batch\d+HTML\(\)\+batch\d+HTML/.test(cy),'declutter fold wired');
ok(cy.includes('FACE THEM AGAIN'),'race jump wired');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
