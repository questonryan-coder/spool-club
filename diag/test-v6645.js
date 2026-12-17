const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),nav=fs.readFileSync('nav.js','utf8'),store=fs.readFileSync('store.js','utf8');
const markup=idx.split('\n').slice(0,1600).join('\n');
const jump=markup.match(/id="jumpbar"[\s\S]*?<\/nav>/)[0];
ok((jump.match(/data-goto=/g)||[]).length===6,'one menu, six combined doors');
ok(jump.includes('PRIZE COUNTER')&&!jump.includes('>🪙 INSERT COIN<')&&!jump.includes('>🛍️ SHOP<'),'shop+insert coin merged');
ok(!markup.includes('id="modepills"')&&!markup.includes('id="modelinks"'),'duplicate menu rows deleted');
ok(!markup.includes('data-screen="games"')&&markup.includes('Clubhouse Side Games'),'side games folded into clubhouse');
ok((markup.match(/data-screen="clubhouse"/g)||[]).length===1,'one clubhouse section');
ok((markup.match(/<div class="sec" data-screen="garage">/g)||[]).length===1,'one garage section');
ok((markup.match(/data-screen="shop"/g)||[]).length===1,'one prize counter section');
ok(!markup.includes('id="top3gear"')&&!markup.includes('CLUB FAVORITES'),'duplicate club favorites removed');
['battle','quiz-body','showdown-body','pricestreak-body','recordbook','sets','garage','showroom360','pitcrew','vault','insert-coin','clubhouse-store','crew'].forEach(id=>
  ok((idx.match(new RegExp('id="'+id+'"','g'))||[]).length===1,'feature kept once: '+id));
ok(idx.indexOf('id="sets"')>idx.indexOf('id="monster-dossier"')&&idx.indexOf('id="sets"')<idx.indexOf('id="pitcrew"'),'collection sets live in garage');
ok(idx.includes('games:"clubhouse"')&&idx.includes('battle:"clubhouse"'),'old games deep links land in clubhouse');
ok(!nav.includes('SIDE GAMES'),'nav names combined');
ok(!store.includes('top3gear'),'store sweep combined');
ok(idx.includes('nav.js?v=6645')&&idx.includes('store.js?v=6645')&&sw.includes('spoolclub-v6645'),'cache bust v6645');
console.log(p+'/'+(p+f));process.exit(f?1:0)
