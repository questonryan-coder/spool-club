const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const all=['index.html','panel.js','attract.js'].map(x=>fs.readFileSync(x,'utf8')).join('\n');
for(let i=67;i<=99;i++)a(all.includes('i'+i),'iteration '+i);
const h=fs.readFileSync('index.html','utf8');
for(let i=1;i<=66;i++)a(h.includes('i'+String(i).padStart(2,'0'))||h.includes('i'+i),'prior '+i);
a(fs.readFileSync('sw.js','utf8').includes('spoolclub-v215'),'sw215');
console.log(`test-v215 ${n-f}/${n} batch3 67-99, total 99 iterations`);process.exit(f?1:0);
