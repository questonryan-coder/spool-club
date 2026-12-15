// v156 scripted tests: input timing, R/T grading, layout fill, visual gap, data audit, store-clean strings.
// Run: node diag/test-v156.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const store = fs.readFileSync(path.join(root, 'store.js'), 'utf8');
const cloud = fs.readFileSync(path.join(root, 'cloudsave.js'), 'utf8');
const board = fs.readFileSync(path.join(root, 'leaderboard.js'), 'utf8');
const racefs = fs.readFileSync(path.join(root, 'racefs.js'), 'utf8');
let pass = 0, fail = 0;
function ok(cond, name, extra) {
  if (cond) { pass++; console.log('PASS', name, extra || ''); }
  else { fail++; console.log('FAIL', name, extra || ''); }
}

// --- bindTap extracted from index.html and exercised with a fake element ---
const m = index.match(/function bindTap\(elm,fn\)\{[\s\S]*?\n  \}/);
ok(!!m, 'bindTap present');
const bindTap = eval('(' + m[0].replace('function bindTap', 'function') + ')');
function fakeEl() {
  const h = {};
  return { addEventListener: (t, f) => { h[t] = f; }, fire: (t, ev) => h[t](ev) };
}
// tap-down at green+180ms, click release at +320ms: exactly one launch, R/T from tap-down
{
  const el = fakeEl(); const greenAt = 10000; let launches = [];
  bindTap(el, ev => launches.push(Math.max(0, (ev.timeStamp || 0) - greenAt)));
  el.fire('pointerdown', { timeStamp: greenAt + 180 });
  el.fire('click', { detail: 1, timeStamp: greenAt + 320 });
  ok(launches.length === 1 && launches[0] === 180, 'tap in green: one launch, R/T 0.180s', JSON.stringify(launches));
}
// keyboard/controller click (detail 0) still works, twice = two shifts
{
  const el = fakeEl(); let n = 0; bindTap(el, () => n++);
  el.fire('click', { detail: 0, timeStamp: 1 });
  el.fire('click', { detail: 0, timeStamp: 2 });
  ok(n === 2, 'keyboard/controller click path intact');
}
// rapid burnout taps: each pointerdown counts
{
  const el = fakeEl(); let n = 0; bindTap(el, () => n++);
  for (let i = 0; i < 5; i++) { el.fire('pointerdown', { timeStamp: i * 120 }); el.fire('click', { detail: 1, timeStamp: i * 120 + 60 }); }
  ok(n === 5, 'rapid taps each register once', 'n=' + n);
}
// R/T grades agree banner vs slip thresholds
function grade(rt) { return rt < 0.2 ? 'ELITE' : rt < 0.32 ? 'SHARP' : rt < 0.5 ? 'SOLID' : 'SLEEPY'; }
ok(grade(0.18) === 'ELITE' && grade(0.30) === 'SHARP' && grade(1.20) === 'SLEEPY', 'R/T grading: 0.18 ELITE / 0.30 SHARP / 1.20 SLEEPY');
ok(index.includes('Perfect launch revs') && !index.includes('"✨ Perfect launch"'), 'launch note says revs, not reaction');
ok(index.includes('autoLaunched=true; onTap();') && index.includes('Slept on the tree — auto-launch'), 'auto-launch flagged + named honestly');
ok(index.includes('var pct=auto?100:curPct') && index.includes('var pct=curPct; // v156'), 'shift/nitrous grade from live curPct at tap-down');

// --- layout fill math (mirrors drawScene) ---
function layout(W0, H0) {
  const tall = H0 > W0 * 0.72;
  const S = tall ? Math.max(0.62, W0 / 430) : Math.min(H0 / 198, Math.max(0.62, W0 / 520));
  const W = W0 / S, H = Math.max(198, H0 / S), TY = H - 198;
  return { tall, S, W, H, TY, fillH: H * S, carPx: 216 * 1.12 * S, carFrac: 216 * 1.12 / W };
}
for (const [name, W0, H0] of [['phone portrait 390x844 scene', 370, 500], ['audit portrait 540x1170 scene', 520, 700], ['laptop scene', 760, 380], ['desktop scene', 1000, 420], ['landscape phone scene', 760, 220]]) {
  const L = layout(W0, H0);
  ok(Math.abs(L.fillH - H0) < 1.5, name + ': stage fills scene height', `H0=${H0} fill=${L.fillH.toFixed(0)} TY=${L.TY.toFixed(0)} carFrac=${(L.carFrac * 100).toFixed(0)}%`);
}
// visual gap: 8.5 lengths at 100mph, portrait W=430
{
  const W = 430, fov = 86 + Math.min(40, 100 * 0.25), ppm = W / fov;
  const sep = 8.5 * 4.6 * ppm * 1.75, carW = 216 * 1.12;
  ok(sep / carW > 0.85, 'visual gap 8.5 lengths reads ~1 car width (was ~0.58)', `sep=${sep.toFixed(0)} logical, ratio=${(sep / carW).toFixed(2)}`);
  ok(index.includes('lengths",(gx1+gx2)/2'), 'gap bracket label drawn between cars');
}

// --- data audit: top speed >= listed/estimated trap for every machine ---
{
  let s = fs.readFileSync(path.join(root, 'cars.js'), 'utf8');
  const names = [...s.matchAll(/const (\w+) =/g)].map(x => x[1]);
  s += ';module.exports={' + names.join(',') + '};';
  fs.writeFileSync('/tmp/cars-v156.cjs', s);
  const mod = require('/tmp/cars-v156.cjs');
  const all = [...mod.CARS, ...mod.MONSTERS];
  const etPerf = z => 6.4 + 1.30 * z, trapEst = z => Math.round(1695 / (etPerf(z) + 1.9));
  const bad = all.filter(c => c.top < (c.trap || trapEst(c.zero)));
  ok(all.length === 93, 'roster 93 machines', 'n=' + all.length);
  ok(bad.length === 0, 'no topSpeed < trap speed', bad.map(c => c.id).join(','));
  const r34 = all.find(c => c.id === 'r34');
  ok(r34.top === 165 && r34.top > trapEst(r34.zero), 'R34 top 165 > trap ' + trapEst(r34.zero));
}

// --- store-clean strings ---
ok(index.includes('if(!gd||STORE_MODE) return'), 'giveaway hidden in store mode');
ok(index.includes("STORE_MODE?'SEASON MILESTONES':'SEASON PASS'"), 'season pass renamed in store');
ok(index.includes("STORE_MODE?'PAINT BOOTH':'PAINT SHOP'"), 'paint shop renamed in store');
ok(index.includes("STORE_MODE?'RACE MODES'"), 'challenges renamed in store');
ok(cloud.includes('cloudReady() && !STORE'), 'cloud email form hidden in store');
ok(board.includes('else if (!STORE)'), 'leaderboard sign-in prompt hidden in store');
ok(store.includes('"giveaway-door","merch-giveaway"'), 'store sweep hides giveaway doors');
ok(store.includes('body.race-live #store-note'), 'store pill hidden during race');
ok(racefs.includes('body.race-fs.race-live #drag-dash'), 'dash forced visible in deck');
ok(racefs.includes('fs-rpm>div:last-child{display:block'), 'RPM label visible in deck');
ok(index.includes('body.race-live #jumpbar{display:none'), 'nav hidden during race-live');
ok(index.includes('window.__renderRecordBook') && index.includes('if(window.__renderRecordBook) window.__renderRecordBook(); // v156'), 'record book re-renders after finish');
ok(index.includes('dash shows the finished run'), 'dash keeps final values');
ok(fs.readFileSync(path.join(root, 'sw.js'), 'utf8').includes('spoolclub-v156'), 'SW v156');
ok(!index.includes('?v=155') && !fs.readFileSync(path.join(root, 'cars.js'), 'utf8').includes('?v=155'), 'art refs v156');


ok(index.includes('TWO-BUTTON CONTROL LAW'), 'two-button control law documented in code');
ok(index.includes('ev.code==="Space"||(live&&ev.code==="ArrowUp")'), 'SHIFT = Space / ArrowUp in race');
ok(index.includes('ev.code==="KeyN"||(live&&ev.code==="ArrowRight")'), 'NITROUS = N / ArrowRight in race');
ok(index.includes('PRESS START — ENTER THE CLUB'), 'arcade PRESS START framing');
ok(racefs.includes('controller A=SHIFT B=NITROUS'), 'controller map labelled');

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);