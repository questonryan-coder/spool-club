const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};const h=fs.readFileSync('index.html','utf8');
for(let i=34;i<=66;i++)a(h.includes('i'+i),'iteration '+i);
a(fs.readFileSync('sw.js','utf8').includes('spoolclub-v214'),'sw214');
console.log(`test-v214 ${n-f}/${n} batch2 iterations 34-66`);process.exit(f?1:0);
