// v147: simulated-gambling mechanic absent in Store build, present on web.
const fs=require('fs');let fail=0;
const ok=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)fail++;};
const h=fs.readFileSync('index.html','utf8');
ok('STORE_MODE defined same regex as store.js',/var STORE_MODE=\/\[\?&\]\(store\|console\|xbox\)=1/.test(h));
ok('confidence button gated',h.includes('if(!STORE_MODE && !played && coins.bal>=10)'));
ok('confidence settlement gated',h.includes('var staked=(!STORE_MODE'));
ok('challenge mode button gated',h.includes('STORE_MODE?"":modeBtn("wager"'));
ok('challenge panel gated',h.includes('if(!STORE_MODE&&p2Mode==="wager")'));
ok('challenge entry guard',h.includes('if(STORE_MODE&&m==="wager") return'));
ok('challenge settlement gated',h.includes('else if(!STORE_MODE&&p2Mode==="wager")'));
ok('web mechanic intact',h.includes('CONFIDENCE CALL — right: +20')&&h.includes('risk earned coins · win double'));
ok('SW v156',fs.readFileSync('sw.js','utf8').includes('spoolclub-v156'));
console.log(fail?`\n${fail} FAIL`:'\nALL PASS');process.exit(fail?1:0);
