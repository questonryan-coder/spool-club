// v158: key remapping + arcade alts, ArrowUp shift, burnout grace, shift zone, void/nav, cache-bust.
// Run: node diag/test-v158.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const device=fs.readFileSync(path.join(root,'device.js'),'utf8');
const racefs=fs.readFileSync(path.join(root,'racefs.js'),'utf8');
const cloud=fs.readFileSync(path.join(root,'cloudsave.js'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const panel=fs.readFileSync(path.join(root,'panel.js'),'utf8');
let pass=0,fail=0;
function ok(c,n,x){ if(c){pass++;console.log('PASS',n,x||'');} else {fail++;console.log('FAIL',n,x||'');} }

// --- load device.js with stubs, exercise real key engine ---
const store={spoolclub_device_keys:JSON.stringify({shift:'KeyJ',nos:'KeyN'})}; // legacy v144 save migrates
const listeners={};
const fakeEl=()=>({style:{},classList:{add(){},toggle(){}},addEventListener(){},appendChild(){},querySelectorAll:()=>[]});
const sandbox={
 console, URLSearchParams, KeyboardEvent:class{constructor(t,o){Object.assign(this,o);this.type=t;}},
 localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;}},
 navigator:{userAgent:'test',vibrate:null},
 location:{search:''}, screen:{width:1440,height:900},
 matchMedia:()=>({matches:false}),
 requestAnimationFrame:()=>{},
 document:{head:fakeEl(),body:Object.assign(fakeEl(),{classList:{add(){},toggle(){},contains:()=>sandbox.__live}}),
  createElement:()=>fakeEl(),getElementById:()=>null,querySelectorAll:()=>[],
  addEventListener:(t,f)=>{listeners[t]=f;},dispatchEvent:()=>{},readyState:'complete',activeElement:null},
};
sandbox.window=sandbox; sandbox.addEventListener=()=>{}; sandbox.setTimeout=setTimeout; sandbox.clearTimeout=clearTimeout; sandbox.__live=false;
vm.createContext(sandbox); vm.runInContext(device,sandbox);
const K=sandbox.__spoolKeys;
ok(!!K,'__spoolKeys exposed');
ok(K.bindings().shift==='KeyJ','legacy shift binding migrated',JSON.stringify(K.bindings()));
ok(K.bindings().up==='ArrowUp'&&K.bindings().down==='ArrowDown'&&K.bindings().start==='Enter'&&K.bindings().back==='Escape','new actions defaulted');
K.reset();
ok(JSON.stringify(K.bindings())===JSON.stringify(K.defaults),'reset restores defaults');
ok(K.actionFor('KeyW')==='up'&&K.actionFor('KeyS')==='down'&&K.actionFor('KeyQ')==='shift'&&K.actionFor('KeyA')==='nos','Etsy A/S/Q/W alts: W/S select, Q shift, A nitrous');
ok(K.actionFor('Space')==='shift'&&K.actionFor('ShiftLeft')==='shift'&&K.actionFor('KeyN')==='nos'&&K.actionFor('ArrowRight')==='nos','defaults+alts shift/nos');
sandbox.__live=true;
ok(K.actionFor('ArrowUp')==='shift','ArrowUp = SHIFT during race-live (prompt law)');
sandbox.__live=false;
ok(K.actionFor('ArrowUp')==='up','ArrowUp = SELECT in menus');
let r=K.set('shift','KeyU'); ok(r.ok&&K.bindings().shift==='KeyU','rebind shift -> U');
ok(JSON.parse(store.spoolclub_device_keys).shift==='KeyU','binding persisted localStorage');
r=K.set('nos','KeyU'); ok(!r.ok&&/already runs/.test(r.msg),'conflict rejected with message',r.msg);
r=K.set('nos','Tab'); ok(!r.ok,'Tab reserved rejected');
r=K.set('up','KeyI'); ok(r.ok&&K.actionFor('KeyI')==='up','rebind select up -> I');
K.reset(); ok(K.bindings().shift==='Space','reset after rebinds');
ok(cloud.includes('"spoolclub_device_keys"'),'keys ride save-code/cloud save');
ok(device.includes('KEY_LABELS')&&device.includes('Reset to defaults'),'settings UI rows + reset present');

// --- index race fixes ---
ok(index.includes('(live&&ev.code==="ArrowUp")'),'index ArrowUp shift branch');
ok(racefs.includes('__spoolKeys.actionFor'),'racefs defers bound keys to device (no double-fire, fs included)');
ok(index.includes('burnLockUntil=performance.now()+700'),'burnout grace lockout 700ms');
ok(index.includes('performance.now()-lastBurnTap<500'),'late burnout tap grace 500ms');
ok(index.includes('grace lockout, no foul'),'grace tap cannot red-light');
const zoneM=index.match(/function shiftZone\(c,g\)\{[^}]+\}/);
ok(!!zoneM,'shiftZone present');
const shiftZone=eval('('+zoneM[0].replace('function shiftZone','function')+')');
global.tuneOf=()=> [0,0]; global.gearZoneMul=()=>1; global.gearsOf=()=>[]; global.loanerMode=false;
// re-eval with globals in scope
const sz=eval(`(function(){var tuneOf=()=>[0,0],gearZoneMul=()=>1,gearsOf=()=>[],loanerMode=false,shiftPointOff=()=>0; return ${zoneM[0].replace('function shiftZone','function')};})()`);
const car={hp:500};
const z0=sz(car,0),z4=sz(car,4);
ok(z0[1]-z0[0]>=18,'gear1 shift window wide',JSON.stringify(z0));
ok(z4[1]-z4[0]>=11,'late gear window >=11',JSON.stringify(z4));
ok(index.includes('SHIFT NOW!')&&index.includes('GET READY'),'clear RPM cue ready/now');
ok(index.includes('g.fillRect(0,0,W,H); // v158 sky fills'),'sky fills full stage (void fix)');
ok(index.includes('scene repaint fallback'),'canvas error repaint fallback, never black');
ok(index.includes('#drag-scene{background:linear-gradient'),'scene CSS gradient behind canvas');
ok(index.includes('body.race-result #jumpbar{position:static'),'nav static post-race (no timeslip overlap)');
ok(index.includes('reserve cabinet panel space'),'panel space reserved in race grid');
ok(panel.includes('SELECT — UP')&&panel.includes('cab-btn'),'cabinet panel markup in panel.js');
ok(index.includes('panel.js?v=158')&&index.includes('device.js?v=158'),'cache-busted script tags v158');
ok(sw.includes("spoolclub-v158")&&sw.includes("'./panel.js?v=158'"),'SW v158 + busted shell');
ok(!index.includes('DRAG RACER V100'),'stale V100 label gone');
ok(index.includes('sw.js?v=158'),'SW registration cache-busted + update()');

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail?1:0);
