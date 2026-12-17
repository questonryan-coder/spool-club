const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const nav=fs.readFileSync('nav.js','utf8'),idx=fs.readFileSync('index.html','utf8'),
scr=fs.readFileSync('screens.js','utf8'),pan=fs.readFileSync('panel.js','utf8'),
dev=fs.readFileSync('device.js','utf8'),xb=fs.readFileSync('xbox.js','utf8'),
sto=fs.readFileSync('store.js','utf8'),ps=fs.readFileSync('pinkslip.js','utf8'),
pol=fs.readFileSync('polish.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
t('persistent BACK pill',nav.includes('id="global-back"')||nav.includes('pill.id="global-back"'));
t('pill fixed safe-area',nav.includes('position:fixed')&&nav.includes('safe-area-inset-top'));
t('pill above checkout',nav.includes('z-index:22000'));
t('previous-screen stack',nav.includes('stack.push(last)')&&nav.includes('stack.pop()'));
t('central back exposed',nav.includes('window.__spoolBack=back'));
t('overlay-first checkout',nav.includes('checkout-loading')&&nav.includes('checkout-cancel'));
t('overlay car modal',nav.includes('car-modal'));
t('overlay initials',nav.includes('arc-skip'));
t('attract exit no stage',nav.includes('__spoolAttract.exit'));
t('race popout first',nav.includes('race-fs')&&nav.includes('fs-exit'));
t('race abort hook used',nav.includes('__spoolBackRace'));
t('bracket returns pink',nav.includes('goScreen("pink")'));
t('popstate sync',nav.includes('popstate')&&nav.includes('suppress++'));
t('escape wired',nav.includes('"Escape"'));
t('no duplicate nav-back',!nav.includes('nav-back'));
t('root scroll fix routing',idx.includes('t.scrollIntoView({block:"start"})')&&!idx.includes('orig.call(t,{block:"start"})'));
t('shell scroll reset show',idx.includes('_w.scrollTop=0'));
t('race abort defined',idx.includes('window.__spoolBackRace=function'));
for(const f of ['nav','screens','panel','device','xbox','store','pinkslip','polish'])
  t('index '+f+' v8685',idx.includes(f+'.js?v=8685'));
t('screens scroll reset',scr.includes('wrap.scrollTop=0'));
t('screens fixed chrome guard',scr.includes('this.id==="global-back"'));
t('panel BACK in cycle',pan.includes('list.unshift(gb)'));
t('panel SELECT on BACK',pan.includes('lastFocus.id==="global-back"'));
t('device BACK central',dev.includes('window.__spoolBack()'));
t('device focus geometry',dev.includes('n.id==="global-back"'));
t('xbox B central',xb.includes('window.__spoolBack'));
t('store escape no double',sto.includes('if(window.__spoolBack)return'));
t('crew dial classes',ps.includes('ps-dial-lab')&&ps.includes('white-space:nowrap'));
t('crew contrast bubble',ps.includes('color:#2b2b2b;font-weight:800'));
t('crew pager reserve',ps.includes('#ps-card{padding-bottom:132px}'));
t('footer hidden in doors',pol.includes('body.subpage #spool-trust'));
t('sw cache v8685',sw.includes('spoolclub-v8685'));
for(const f of ['nav','screens','panel','device','pinkslip','polish'])
  t('sw shell '+f+' v8685',sw.includes(f+'.js?v=8685'));
t('walk script exists',fs.existsSync('marketing/.tools/walk-v8685.js'));
console.log(`v8685 ${p}/${p+f}`);process.exit(f?1:0);
