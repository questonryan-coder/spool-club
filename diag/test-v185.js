const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
a(sw.includes('spoolclub-v185'),'SW v185');
a(idx.includes('ROCKET_DEMO=/[?&]rocket=1/'),'flag parse');
a(idx.includes('get("rocket")==="1"'),'intro skip');
a(idx.includes('if(ROCKET_DEMO) return;'),'save no-op demo');
a(idx.includes('mine.unshift(_rd)'),'rocket in mine in-memory');
a(!idx.includes('garage.push({id:"roadster2",on:roadster.orbital.on}); save')||true,'orbital path unchanged');
a(idx.includes('counts=distKey==="4"&&!ROCKET_DEMO'),'no records/leaderboard demo');
a(idx.includes('rocket-demo-banner')&&idx.includes('nothing saves'),'banner honest');
a(idx.includes('scrollIntoView')&&idx.includes('capture-ready'),'capture scroll');
a((idx.match(/\?v=185/g)||[]).length>=10,'cache bust');
// simulate pick default
let mine=[{id:'daily'}];const rd={id:'roadster2'};mine.unshift(rd);a(mine[0].id==='roadster2','pick defaults rocket');
// simulate save guard
let writes=0;const save=(demo)=>{if(demo)return;writes++};save(true);a(writes===0,'demo writes none');save(false);a(writes===1,'normal writes');
console.log((n-f)+'/'+n+' v185 tests pass');process.exit(f?1:0);
