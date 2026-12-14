const fs=require('fs');let fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+' '+m);if(!c)fail++};
const js=fs.readFileSync('xbox.js','utf8'),html=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
const packet=fs.readFileSync('marketing/xbox-ready-packet-2026-12-14.md','utf8');
ok(html.includes('<script src="xbox.js"></script>'),'index wires xbox.js');
ok(/spoolclub-v1[0-9][0-9]/.test(sw)&&sw.includes('xbox.js'),'SW v127+ + xbox shell/fresh');
ok(js.includes('hit(14)')&&js.includes('hit(15)')&&js.includes('hit(12)')&&js.includes('hit(13)'),'D-pad nav');
ok(js.includes('gp.axes[0]')&&js.includes('stickCool'),'left-stick nav w/ cooldown');
ok(js.includes('hit(0)')&&js.includes('activate')&&js.includes('hit(1)'),'A activate / B back');
ok(js.includes('.xb-focus')&&js.includes('#f5c542'),'visible gold focus ring');
ok(js.includes('race-fs'),'menu nav yields during race');
ok(js.includes('3.5vh 3.5vw'),'TV safe-zone padding');
ok(js.includes('min-width:1900px'),'4K scaling breakpoint');
ok(js.includes('xb-big')&&js.includes('spoolclub_display'),'big-text mode persisted');
['first-win','ten-machines','top-fuel','perfect-streak','streak-7','sub-8'].forEach(id=>
  ok(js.includes('"'+id+'"'),'achievement '+id));
ok(js.includes('spoolclub_achievements')&&js.includes('ACHIEVEMENT UNLOCKED'),'achievements local + toast');
ok(js.includes('nitromonster')&&js.includes('nitroqueen'),'Top Fuel unlock detection');
ok(!/spoolclub_coins|spoolclub_garage","|save\(|coins\./.test(js.replace(/load\("spoolclub_garage"/g,'')),'no balance/garage writes');
ok(js.includes('xb-console')&&/gumroad/.test(js)&&/stripe/.test(js),'console flag hides external payment links');
ok(js.includes('xb-offline')&&js.includes('navigator.onLine'),'offline badge');
ok(packet.includes('ID@Xbox')&&packet.includes('NOT submitted'),'packet: signup steps, not submitted');
ok(/age rating/i.test(packet)&&/certification checklist/i.test(packet),'packet: rating + cert checklist');
new Function(js);ok(true,'syntax parses');

// DOM-stub smoke: achievements evaluate from save data, toast fires
const store={spoolclub_garage:JSON.stringify([{id:'nitroqueen'},{id:'jeskov4e'}]
  .concat(Array.from({length:9},(_,i)=>({id:'car'+i})))),
 spoolclub_wins:JSON.stringify({jeskov4e:3}),spoolclub_streak:JSON.stringify({count:7}),
 spoolclub_bestet:JSON.stringify(7.83),spoolclub_passed:JSON.stringify({daily:{}})};
const els={};
function mkEl(){return{children:[],style:{},classList:{add(){},remove(){},toggle(){}},appendChild(c){this.children.push(c);return c;},
 addEventListener(){},setAttribute(){},querySelectorAll(){return[];},textContent:'',innerHTML:''};}
global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;}};
global.location={search:'?console=1'};
global.navigator={onLine:true,getGamepads:()=>[]};
global.document={head:mkEl(),body:mkEl(),createElement:mkEl,querySelectorAll:()=>[],
 getElementById:id=>els[id]||(els[id]=mkEl()),addEventListener(){},dispatchEvent(){return true;}};
global.window={addEventListener(){}};
global.innerWidth=1920;global.innerHeight=1080;
global.requestAnimationFrame=()=>0;global.KeyboardEvent=function(){};
eval(js);
const X=global.window.__spoolXbox;
ok(X&&X.version===127&&X.console===true,'smoke: boots, console flag on');
const un=X.unlocked();
ok(un['first-win']&&un['ten-machines']&&un['top-fuel']&&un['jesko']&&un['streak-7']&&un['sub-8'],
   'smoke: achievements unlock from save data');
ok(!un['fifty-machines']&&!un['wins-25'],'smoke: unearned stay locked');
ok(JSON.parse(store.spoolclub_achievements)['top-fuel'],'smoke: achievements persisted');
console.log(fail?'FAILURES '+fail:'ALL PASS');process.exit(fail?1:0);
