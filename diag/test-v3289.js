const fs=require('fs'),vm=require('vm');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
const idx=fs.readFileSync('index.html','utf8'),cy=fs.readFileSync('cycles.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(sw.includes('spoolclub-v3289')&&idx.includes('cycles.js?v=3289')&&cy.includes('version:3289')&&sw.includes('cycles.js?v=3289'),'v3289 everywhere');
ok(!idx.includes('v3277')&&!cy.includes('v3277'),'no stale v3277');
let bad=0;for(const f of ['cycles.js','pinkslip.js','arcade.js','panel.js','attract.js','sw.js']){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){bad++;console.log(f,e.message)}}
for(const m of idx.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)){if(/ld\+json/.test(m[1]))continue;try{new vm.Script(m[2])}catch(e){bad++;console.log('inline',e.message)}}
ok(bad===0,'syntax clean');
ok(idx.indexOf('id="screen-race"')<idx.indexOf('id="jumpbar"'),'race screen above mode deck');
ok(idx.indexOf('id="jumpbar"')<idx.indexOf('id="drop-card"'),'mode deck above drop screen');
ok(!idx.includes('class="heroart"'),'hidden hero img removed (no wasted download)');
ok(!sw.includes('art/hero.jpg'),'hero not precached');
ok(idx.includes('id="mode-race"')&&idx.includes('data-goto="drop"')&&idx.includes('data-scroll="heritage-card"'),'mode links wired');
ok(idx.includes('<footer data-screen="home">'),'footer home screen only');
ok(idx.includes('SELECT MODE')&&idx.includes('header .logo{filter:drop-shadow'),'marquee + select mode deck');
const ids=[...cy.matchAll(/id="(cy-[a-z0-9-]+)"/g)].map(m=>m[1]);ok(new Set(ids).size===ids.length,'no dup cy ids');
ok(idx.includes('cvArtReady(pick)&&cvArtReady(rival)'),'art gate intact');
ok(!idx.includes('g.fillRect(-w/2,-h*.45,w,h*.3)'),'rectangle fallback still deleted');

function El(tag){this.tagName=tag;this.children=[];this.attrs={};this.parentNode=null;this.hidden=false;this.id='';this.className='';this._html='';this.textContent='';}
Object.defineProperty(El.prototype,'innerHTML',{get(){return this._html},set(v){this._html=v}});
El.prototype.setAttribute=function(k,v){this.attrs[k]=v;if(k==='id')this.id=v};
El.prototype.getAttribute=function(k){return k in this.attrs?this.attrs[k]:null};
El.prototype.appendChild=function(c){c.parentNode=this;this.children.push(c);return c};
El.prototype.removeChild=function(c){this.children=this.children.filter(x=>x!==c);c.parentNode=null;return c};
El.prototype.insertBefore=function(c,ref){c.parentNode=this;const i=this.children.indexOf(ref);if(i<0)this.children.push(c);else this.children.splice(i,0,c);return c};
El.prototype.closest=function(sel){let n=this;while(n){if(sel==='[data-screen]'&&n.attrs&&n.attrs['data-screen'])return n;
  if(sel==='[data-goto]'&&n.attrs&&n.attrs['data-goto'])return n;
  if(sel==='a[href^="#"]'&&n.tagName==='a'&&n.attrs.href&&n.attrs.href[0]==='#')return n;n=n.parentNode}return null};
function sec(name,id){const e=new El('div');e.className='sec';if(name)e.setAttribute('data-screen',name);if(id)e.setAttribute('id',id);return e}
const root=new El('div');
const jumpbar=sec(null,'jumpbar'),modelinks=sec(null,'modelinks');
const race=sec('home','screen-race'),card=new El('div'),dragBody=sec(null,'drag-body'),ps=sec(null,'ps-card');
const dragBtn=new El('button');dragBtn.setAttribute('id','drag-btn');dragBtn.textContent='🏁 STAGE IT';let staged=0;dragBtn.click=()=>staged++;
const heritage=sec(null,'heritage-card');
card.appendChild(ps);card.appendChild(dragBody);dragBody.appendChild(dragBtn);dragBody.appendChild(heritage);race.appendChild(card);
const cyCard=sec(null,'cy-card'),drop=sec('drop'),games=sec('games'),garage=sec('garage'),club=sec('clubhouse'),shop=sec('shop'),footer=sec('home');
[race,jumpbar,modelinks,cyCard,drop,games,garage,club,shop,footer].forEach(e=>root.appendChild(e));
function walk(n,out){out.push(n);n.children.forEach(c=>walk(c,out));return out}
let clickHandler=null,popHandler=null,pushed=[];
global.Element=El;El.prototype.scrollIntoView=function(){this._scrolled=true};
global.window=global;global.location={hash:'#garage',search:''};
global.history={pushState:(a,b,u)=>{pushed.push(u);global.location.hash=u;},replaceState:(a,b,u)=>{global.location.hash=u;}};
global.scrollTo=()=>{};
global.addEventListener=(ev,fn)=>{if(ev==='popstate')popHandler=fn};
global.document={body:new El('body'),getElementById(id){return walk(root,[]).find(e=>e.id===id)||null},
 createElement(t){return new El(t)},
 querySelector(sel){const m=sel.match(/data-screen="(\w+)"/);return walk(root,[]).find(e=>e.attrs['data-screen']===m[1])||null},
 querySelectorAll(sel){return walk(root,[]).filter(e=>e.attrs['data-screen'])},
 addEventListener(ev,fn){if(ev==='click')clickHandler=fn}};
const scr=idx.match(/<script>\/\* v3289 arcade mode screens[\s\S]*?<\/script>/)[0].replace(/<\/?script>/g,'');
vm.runInThisContext(scr);
ok(garage.hidden===false&&race.hidden===true&&footer.hidden===true,'deep link #garage only garage, footer hidden');
ok(ps.parentNode.attrs['data-screen']==='pink','pink slip own screen');
/* RACE button stages */
const raceBtn=new El('a');raceBtn.setAttribute('data-goto','home');raceBtn.setAttribute('id','mode-race');
clickHandler({target:raceBtn,preventDefault(){}});
ok(race.hidden===false&&staged===1,'RACE button shows strip and stages');
ok(pushed[pushed.length-1]==='#race','pushState tracks screen');
/* heritage link scrolls after switching home */
global.__spoolScreen('shop',true);
const her=new El('a');her.setAttribute('data-goto','home');her.setAttribute('data-scroll','heritage-card');
clickHandler({target:her,preventDefault(){}});
ok(race.hidden===false&&heritage._scrolled===true,'heritage link lands on heritage card');
/* browser back */
global.location.hash='#shop';popHandler();
ok(shop.hidden===false&&race.hidden===true,'popstate returns to shop screen');
global.location.hash='#race';popHandler();
ok(race.hidden===false&&shop.hidden===true,'popstate returns home');
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
