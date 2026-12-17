// v7197 bright neon retro buttons: SELECT pearl-gold, UP cyan / DOWN magenta halves,
// SHIFT neon red-pink, NITROUS neon electric blue + flame. All surfaces.
const fs=require('fs');let pass=0,fail=0;
const chk=(n,c)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+n)};
const panel=fs.readFileSync('panel.js','utf8'),idx=fs.readFileSync('index.html','utf8'),
 att=fs.readFileSync('attract.js','utf8'),join=fs.readFileSync('join.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
chk('panel SELECT neon gold',panel.includes('#ffd23f 78%')&&panel.includes('rgba(255,210,63,.85)'));
chk('panel UP cyan half',panel.includes('.cab-half.up{background:radial-gradient(circle at 38% 18%,#e6fdff,#00e5ff'));
chk('panel DOWN magenta half',panel.includes('.cab-half.down{background:radial-gradient(circle at 38% 82%,#ffd6f2,#ff2ea6'));
chk('panel SHIFT neon',panel.includes('#ff1e56 82%'));
chk('panel NITROUS neon blue + flame kept',panel.includes('#0066ff 82%')&&panel.includes('"NITROUS","red","🔥"'));
chk('no dull grey SELECT override',!idx.includes('#dfe8f5 55%,#8d9bb2'));
chk('no near-black UP/DOWN override',!idx.includes('#3a4356,#11161f'));
chk('index neon overrides win',idx.includes('v7197 neon retro SELECT')&&idx.includes('body .cab-half.down'));
chk('attract neon deck',att.includes("'#ffd23f','#f59e0b','SELECT'")&&att.includes('v7197 neon retro deck'));
chk('join neon deck',join.includes('#btn-up{background:radial-gradient')&&join.includes('#btn-down{background:radial-gradient'));
chk('half buttons intact',panel.includes('cab-half up')&&panel.includes('cab-half down')&&join.includes('id="btn-up"'));
chk('version bump',idx.includes('panel.js?v=7197')&&idx.includes('attract.js?v=7197')&&sw.includes('spoolclub-v7197'));
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
