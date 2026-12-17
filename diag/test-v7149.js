// v7149 owner: "that symbol was never wanted anywhere" — the turbo icon
// path, its glyph mapping, and the unmapped-glyph fallback that sprayed
// it onto UP/DOWN + NITROUS are deleted. Buttons read ▲▼ / flame.
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m));};
const icons=read('icons.js');
ok(!/turbo:/.test(icons),'no turbo icon path/mapping in icons.js');
ok(!icons.includes('sp-ic-turbo'),'no sp-ic-turbo css');
ok(!icons.includes('return "turbo"'),'no turbo fallback');
ok(icons.includes('return null;'),'unmapped glyph -> null (renders nothing)');
ok(icons.includes('if(!P[name])return "";'),'svg(unknown) renders nothing');
for(const f of ['panel.js','pinkslip.js','attract.js','join.html']){
  const s=read(f);
  ok(!s.includes('↕')&&!s.includes('⇅')&&!s.includes('🧴'),f+' no fallback-trigger glyphs');
  ok(s.includes('▲▼'),f+' UP/DOWN shows arrows');
}
ok(read('panel.js').includes('"🔥"'),'panel NITROUS flame');
ok(read('pinkslip.js').includes('"🔥"'),'deck NITROUS flame');
ok(read('join.html').includes('🔥<br>NITROUS'),'join NITROUS flame');
ok(!read('attract.js').includes('svg("turbo")'),'attract Drop pill no symbol');
ok(read('sw.js').includes("spoolclub-v7149"),'sw cache v7149');
ok(read('index.html').includes('icons.js?v=7149'),'index cache-bust icons');
console.log(`test-v7149 ${pass}/${pass+fail}`);process.exit(fail?1:0);
