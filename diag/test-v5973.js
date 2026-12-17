const fs=require('fs');let pass=0,fail=0;const t=(n,c)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+n)};
const A=fs.readFileSync('attract.js','utf8'),I=fs.readFileSync('index.html','utf8'),P=fs.readFileSync('pinkslip.js','utf8'),
C=fs.readFileSync('cycles.js','utf8'),S=fs.readFileSync('showroom.js','utf8'),J=fs.readFileSync('phonejoin.js','utf8'),W=fs.readFileSync('sw.js','utf8');
for(const f of ['art/nightmeet-backdrop-land.webp','art/nightmeet-backdrop-port.webp','art/crew/mia.webp','art/crew/dex.webp','art/crew/ricky.webp','art/crew/rider.webp','art/crew/orbital-pilot.webp'])
 t('asset '+f,fs.existsSync(f)&&fs.statSync(f).size>10000);
t('backdrop scene wired',A.includes('nightmeet-backdrop-land')&&A.includes('nightmeet-backdrop-port'));
t('no confetti crowd',!A.includes('crowd dots'));
t('target matchup first',A.indexOf('supra')<A.indexOf('jeskov4e')&&A.includes('TWIN-TURBO NIGHT'));
t('Night not Night 3',!A.includes('Night 3')&&!I.includes('NIGHT 3'));
t('machines separated grounded',A.includes('machines separated, grounded'));
t('chrome carbon deck',A.includes('chrome/carbon angled deck'));
t('P2 contained sky',J.includes('P2 contained in sky'));
t('crew portraits bracket',P.includes('art/crew/mia.webp')&&P.includes('ps-portrait')&&P.includes('NEON STRIP'));
t('crew portraits garage',C.includes('art/crew/ricky.webp')&&C.includes('King Strip'));
t('orbital pilot showroom',S.includes('ORBITAL PILOT ABOARD')&&S.includes('gold-ring showroom'));
t('catch gold ring',I.includes('epic catch ceremony gold ring'));
t('no user Tesla/Starman copy',!I.includes('>Tesla')&&!I.includes('>Starman')&&!A.includes('Tesla'));
t('version v5973',I.includes('v=5973')&&W.includes('spoolclub-v5973'));
t('sw shell assets',W.includes('nightmeet-backdrop-land')&&W.includes('crew/mia'));
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
