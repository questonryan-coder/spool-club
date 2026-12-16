const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
const V=process.argv[2],HEAD=process.argv[3],PREV=process.argv[4],FOLD=process.argv[5],JUMP=process.argv[6],WIRED=process.argv[7];
for(const s of HEAD.split('|')) ok(cy.includes(s),s);
ok(sw.includes('spoolclub-v'+V)&&idx.includes('cycles.js?v='+V)&&cy.includes('version:'+V)&&sw.includes('cycles.js?v='+V),'v'+V+' everywhere');
ok(cy.includes(WIRED),'batches wired');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
// two days x10 passes (Mon/Tue same week): thirteenth passes are best, car needs escaping; ET repeats across week trigger week twin
const seedLog=[];
for(let d=0;d<2;d++)for(let n=0;n<16;n++){const thirteenth=n===15;
 seedLog.push({car:thirteenth?'<b>Skyline</b>':'Supra',et:thirteenth?12.50+d*0.01:13.40-n*0.05,mph:115+n,win:thirteenth||n%3===0,rival:'Mia',ts:new Date(2026,10,2+d,8,0).getTime()+n*1800000});}
const store={spoolclub_cycles_v1:JSON.stringify({passLog:seedLog.slice().reverse(),rivalry:{}})};
let cardEl=null;function el(){return{id:'',style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},appendChild(){},scrollIntoView(){}}}
const dragBody=el();dragBody.parentNode={insertBefore(c){cardEl=c}};
global.window=global;global.location={search:''};global.navigator={};global.document={hidden:false,head:el(),body:Object.assign(el(),{appendChild(){}}),createElement(){return el()},getElementById(id){return id==='drag-body'?dragBody:id==='cy-card'?cardEl:null},addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.sessionStorage={getItem:()=>null,setItem(){}};
global.requestAnimationFrame=f=>{f();return 1};global.MutationObserver=class{observe(){}};
try{vm.runInThisContext(cy);ok(true,'cycles runs')}catch(e){ok(false,'cycles runs: '+e.message)}
ok(cardEl&&cardEl.innerHTML.includes(HEAD.split('|')[3])&&cardEl.innerHTML.includes(PREV),'v'+V+' painted');
ok(cardEl&&cardEl.innerHTML.includes('&lt;b&gt;Skyline&lt;/b&gt;'),'escaping holds');
ok(new RegExp('DEEP STATS — TAP TO OPEN",batch'+FOLD+'HTML\\(\\)').test(cy),'declutter fold wired');
ok(cy.includes(JUMP),'race jump wired');
ok((cy.match(/id="cy-plan-msg"/g)||[]).length===1&&cy.includes('id="cy-racenight-msg"'),'dup cy-plan-msg fixed');
ok(idx.includes('cvPreload(pick); cvPreload(rival)'),'race art preloaded at staging');
ok(cy.includes('slice(0,60)')&&!cy.includes('last 30 logged'),'pass log deepened to 60');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
