// v7173 owner: UP/DOWN in 2 half buttons. Top half UP, bottom DOWN,
// on race deck + attract deck + P2 join. SELECT confirms (no longer up).
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');const read=f=>fs.readFileSync(path.join(root,f),'utf8');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m));};
const panel=read('panel.js'),pink=read('pinkslip.js'),att=read('attract.js'),join=read('join.html');
ok(panel.includes('cab-split')&&panel.includes('cab-half up')&&panel.includes('cab-half down'),'panel two half buttons');
ok(panel.includes('aria-label="UP —')&&panel.includes('aria-label="DOWN —'),'panel halves labeled');
ok(panel.includes('var actions=[confirmSelect,function(){select(-1);},function(){select(1);}'),'top=up bottom=down select=confirm');
ok(!panel.includes('▲▼'),'panel no combined glyph');
ok(pink.includes('glyphs=["","▲","▼","H","🔥"]'),'deck glyphs per half');
ok(att.includes('attract-split')&&!att.includes('▲▼'),'attract split halves');
ok(join.includes('id="btn-up"')&&join.includes('id="btn-down"'),'join two halves');
ok(join.includes('sendInput("up")')&&join.includes('sendInput("down")'),'join sends up/down directly');
ok(!join.includes('btn-updown')&&!join.includes('lastUp'),'join double-tap hack gone');
ok(read('sw.js').includes('spoolclub-v7173'),'sw v7173');
ok(read('index.html').includes('panel.js?v=7173'),'index cache-bust panel');
console.log(`test-v7173 ${pass}/${pass+fail}`);process.exit(fail?1:0);
