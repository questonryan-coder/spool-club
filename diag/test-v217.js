const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8');
for(let i=1;i<=66;i++)ok(h.includes('r'+String(i).padStart(2,'0')),'r'+i);
ok(fs.readFileSync('sw.js','utf8').includes('spoolclub-v217'),'sw');
ok(fs.readFileSync('racefs.js','utf8').includes('version:217'),'racefs');
ok(fs.readFileSync('panel.js','utf8').includes('version:217'),'panel');
ok(h.includes('SP<svg class="to"'),'twin turbo O logo');
console.log(`test-v217 ${n-f}/${n} round2 r01-r66`);process.exit(f?1:0);
