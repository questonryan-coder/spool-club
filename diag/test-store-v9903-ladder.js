// v9903: Streak Ladder family fully store-gated (owner ruling Dec 23, 2026).
// runIt settlement was gated at v9902; the in-race SHIFT COMBO pot was the
// remaining coin risk in ?store=1 (Dec 22 pack, capture-logged pot at gear 2).
const fs = require('fs');
const h = fs.readFileSync(__dirname + '/../index.html', 'utf8');
let fails = 0;
function ok(name, cond) { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name); if (!cond) fails++; }
ok('comboBreak auto-banks in store mode', h.includes('if(STORE_MODE){ comboBank+=comboPot; } else { comboLost+=comboPot; }'));
ok('decision never opens in store mode', h.includes('comboDec=(!STORE_MODE&&comboPot>=2&&gear<shiftsFor(pick))'));
ok('settlement store line present', h.includes('Store build: the combo pays out — nothing rides, nothing burns.'));
ok('settlement normal line intact', h.includes('comboPot+" rode it home"'));
ok('meter store copy conditional', h.includes('STORE_MODE?" · pays at the stripe":" · miss breaks it"'));
ok('v9902 ladder gate still present', h.includes('if(STORE_MODE){ /* v9902 STORE GATE'));
ok('wager challenge gate intact (v147)', h.includes('STORE_MODE?"":modeBtn("wager"'));
ok('confidence call gate intact (v147)', h.includes('var staked=(!STORE_MODE'));
console.log(fails ? ('\n' + fails + ' FAILURES') : '\nALL PASS');
process.exit(fails ? 1 : 0);
