// v132 device polish diag: static + mocked DOM behavior.
const fs=require('fs'),vm=require('vm');
let fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+' '+m);if(!c)fail++};
const src=fs.readFileSync('device.js','utf8'),html=fs.readFileSync('index.html','utf8'),
 sw=fs.readFileSync('sw.js','utf8'),watch=fs.readFileSync('watch.html','utf8');
ok(html.includes('<script src="device.js"></script>'),'index loads device.js');
ok(sw.includes('spoolclub-v132')&&sw.includes("'./device.js'")&&sw.includes("'./watch.html'"),'SW v132 caches device+watch');
ok(!/localStorage\.setItem\("spoolclub_(coins|garage|streak|drag)/.test(src),'device writes no save/balance keys');
ok(src.includes('spoolclub_device_keys')&&src.includes('spoolclub_device_install_dismissed'),'own keys only');
ok(watch.includes('spoolclub_streak')&&watch.includes('2026,11,7'),'watch glance streak + launch epoch');
ok(src.includes('Parked only')&&src.includes('coords.speed'),'car parked guard + speed lock');
ok(src.includes('dev-tv')&&src.includes('moveFocus'),'TV remote D-pad');
ok(src.includes('beforeinstallprompt'),'install prompt');
ok(src.includes('dev-hz120'),'high-refresh detection');

function harness(search,ua,store){
 const listeners={},docListeners={};let vib=[];
 function node(id){return{id,style:{},dataset:{},classList:{add(){},toggle(){}},children:[],
  appendChild(c){this.children.push(c);},addEventListener(){},querySelectorAll:()=>[],
  set textContent(v){this._t=v;},get textContent(){return this._t||'';},
  set innerHTML(v){this._h=v;},get innerHTML(){return this._h||'';},click(){this.clicked=(this.clicked||0)+1;}};}
 const body=node('body');body.classList={add(){},toggle(){},contains:()=>false};
 const drag=node('drag-btn'),nos=node('nos-btn');
 const sandbox={console,URLSearchParams,setTimeout:()=>0,KeyboardEvent:class{constructor(t,o){this.type=t;Object.assign(this,o);}},
  location:{search:search||''},screen:{width:390,height:844},
  matchMedia:q=>({matches:q.includes('coarse')}),
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=v;}},
  requestAnimationFrame:()=>{},
  document:{readyState:'complete',body,head:node('head'),activeElement:null,
   createElement:()=>node(''),getElementById:id=>id==='drag-btn'?drag:id==='nos-btn'?nos:node(id),
   addEventListener:(ev,fn)=>{(docListeners[ev]=docListeners[ev]||[]).push(fn);},querySelectorAll:()=>[]}};
 sandbox.window=sandbox;sandbox.navigator={userAgent:ua||'Mozilla iPhone',vibrate:p=>{vib.push(p);return true;}};
 sandbox.window.addEventListener=(ev,fn)=>{listeners[ev]=fn;};sandbox.addEventListener=sandbox.window.addEventListener;
 vm.createContext(sandbox);vm.runInContext(src,sandbox);
 return{sandbox,listeners,docListeners,vib,drag,nos,store};
}
let h=harness('', 'iPhone',{});
ok(h.sandbox.__spoolDevice.state().phone===true,'phone detected');
ok(JSON.stringify(h.sandbox.__spoolDevice.tunePattern([120,40,120]))===JSON.stringify([90,40,90]),'haptics capped/tuned');
h.sandbox.__spoolDevice.buzz(35);h.sandbox.__spoolDevice.buzz(35);
ok(h.vib.length===1,'haptics coalesced');
// custom key remap fires shift, default Space not double-handled here
h=harness('','Windows',{spoolclub_device_keys:JSON.stringify({shift:'KeyJ',nos:'KeyK'})});
let prevented=0;const ev={code:'KeyJ',target:{tagName:'BODY'},preventDefault:()=>prevented++,stopImmediatePropagation:()=>{}};
h.docListeners.keydown.forEach(f=>f(ev));ok(h.drag.clicked===1&&prevented===1,'remapped SHIFT key fires once');
const ev2={code:'Space',target:{tagName:'BODY'},preventDefault:()=>prevented++,stopImmediatePropagation:()=>{}};
h.docListeners.keydown.forEach(f=>f(ev2));ok(h.drag.clicked===1,'default Space left to race handlers (no double-fire)');
// TV + car detection
ok(harness('?tv=1','SmartTV',{}).sandbox.__spoolDevice.state().tv===true,'TV mode via param');
let c=harness('?car=1','Android Auto',{});
ok(c.sandbox.__spoolDevice.state().car===true&&c.sandbox.__spoolDevice.state().carParked===false,'car guard locked by default');
console.log(fail?fail+' FAIL':'ALL PASS');process.exit(fail?1:0);
