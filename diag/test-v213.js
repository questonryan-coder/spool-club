const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8');
for(let i=1;i<=33;i++)a(h.includes('i'+String(i).padStart(2,'0')),'iteration '+i);
a(fs.readFileSync('sw.js','utf8').includes('spoolclub-v213'),'sw213');
console.log(`test-v213 ${n-f}/${n} batch1 iterations 1-33`);process.exit(f?1:0);
