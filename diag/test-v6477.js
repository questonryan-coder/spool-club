const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const ic=fs.readFileSync('icons.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),terms=fs.readFileSync('terms.html','utf8');
ok(ic.includes('Queston Safety Systems LLC')&&ic.includes('No emoji glyphs'),'LLC ownership');
ok((ic.match(/^[a-z]+:"M/gm)||[]).length>=35,'35+ original paths');
ok(ic.includes('MutationObserver')&&ic.includes('fillText')&&ic.includes('aria-label'),'DOM canvas attrs');
['index.html','join.html','privacy.html','terms.html','trailer.html','watch.html'].forEach(x=>ok(fs.readFileSync(x,'utf8').includes('icons.js?v=6477'),x+' icons'));
ok(sw.includes('spoolclub-v6477')&&sw.includes('icons.js?v=6477'),'cache');
ok(terms.includes('Original brand icons'),'terms');
console.log((n-f)+'/'+n+' v6477 tests pass');process.exit(f?1:0);
