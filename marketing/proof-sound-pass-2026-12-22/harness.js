// v9903 SOUND PASS proof harness — mocked WebAudio (diag pattern).
// Proves: (5) per-machine timbre seeds differentiate same-family/same-hp
// siblings where the v9902 code produced identical signatures;
// (4) the WET tire voice fires only on the WET surface state;
// (2) kingsGroove honest-miss on cold cache + plays when decoded.
const fs = require('fs'), vm = require('vm'), { execSync } = require('child_process');
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + ' ' + m); if (!c) fail++; };

function loadSfx(src) {
  const events = [];
  class Param { constructor(v) { this.value = v || 0; this.calls = []; }
    setValueAtTime(v) { this.value = v; this.calls.push(['s', +(+v).toFixed(2)]); }
    exponentialRampToValueAtTime(v) { this.calls.push(['e', +(+v).toFixed(2)]); }
    linearRampToValueAtTime(v) { this.calls.push(['l', +(+v).toFixed(2)]); }
    setTargetAtTime(v) { this.value = v; this.calls.push(['t', +(+v).toFixed(2)]); }
    cancelScheduledValues() { this.calls.push(['c']); } }
  class AC { constructor() { this.currentTime = 100; this.sampleRate = 44100; this.state = 'running'; this.destination = {}; }
    resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); }
    createGain() { return { gain: new Param(1), connect() {}, disconnect() {} }; }
    createOscillator() { const o = { type: '', frequency: new Param(440), detune: new Param(0), connect() {}, start() {}, stop() {} }; events.push({ n: 'osc', o }); return o; }
    createBiquadFilter() { const f = { type: '', frequency: new Param(1000), Q: new Param(1), gain: new Param(0), connect() {} }; events.push({ n: 'flt', o: f }); return f; }
    createDynamicsCompressor() { return { threshold: new Param(0), ratio: new Param(1), attack: new Param(0), release: new Param(0), knee: new Param(0), connect() {} }; }
    createBuffer(c, len) { return { getChannelData: () => new Float32Array(len) }; }
    createBufferSource() { const s = { buffer: null, loop: false, playbackRate: new Param(1), connect() {}, start() {}, stop() {} }; events.push({ n: 'src', o: s }); return s; }
    createStereoPanner() { return { pan: new Param(0), connect() {} }; } }
  class OAC { constructor() {} decodeAudioData() { return Promise.reject(new Error('no-net')); } }
  const store = {};
  const win = { AudioContext: AC, OfflineAudioContext: OAC, trackToday: 'DRY',
    addEventListener() {}, localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } } };
  const doc = { addEventListener() {}, getElementById: () => null, currentScript: null, body: { classList: { contains: () => false } } };
  const sandbox = { window: win, document: doc, localStorage: win.localStorage, AudioContext: AC,
    OfflineAudioContext: OAC, fetch: () => new Promise(() => {}), setInterval: () => 0,
    clearInterval() {}, setTimeout: () => 0, performance: { now: () => 1000 }, console };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  return { S: win.__spoolSfx, events, win };
}
function vec(events) {
  return events.map(e => e.n === 'osc' ? ['o', e.o.type, e.o.frequency.calls]
    : e.n === 'flt' ? ['f', e.o.type, e.o.frequency.calls, e.o.Q.value]
    : ['s']);
}
function dist(a, b) {
  const fa = JSON.stringify(a), fb = JSON.stringify(b);
  if (fa === fb) return 0;
  const na = fa.replace(/[^0-9.\-]/g, ' ').trim().split(/\s+/).map(Number);
  const nb = fb.replace(/[^0-9.\-]/g, ' ').trim().split(/\s+/).map(Number);
  let d = Math.abs(na.length - nb.length) * 10;
  for (let i = 0; i < Math.min(na.length, nb.length); i++) d += Math.abs(na[i] - nb[i]) / (Math.abs(na[i]) + 1);
  return +d.toFixed(3);
}

// ---- roster: sibling pairs (same family, same hp) ----
const carCtx = { console };
vm.createContext(carCtx);
vm.runInContext(fs.readFileSync('cars.js', 'utf8'), carCtx);
const allCars = vm.runInContext('CARS.concat(typeof MONSTERS!=="undefined"?MONSTERS:[])', carCtx);

const after = loadSfx(fs.readFileSync('sfx.js', 'utf8'));
const before = loadSfx(execSync('git show HEAD:sfx.js', { encoding: 'utf8' }));
ok(!!after.S && !!before.S, 'both sfx versions load under the mock');

const groups = {};
for (const c of allCars) {
  const fam = after.S.familyOf(c.engine, c.monster, c.thruster, c.cls || (c.bike ? 'bike' : undefined));
  const key = fam + '|' + c.hp;
  (groups[key] = groups[key] || []).push(c);
}
const pairs = Object.values(groups).filter(g => g.length >= 2 && !/orbital|fan|jet|rocket|maglev/.test(g[0] ? after.S.familyOf(g[0].engine, g[0].monster, g[0].thruster, g[0].cls || (g[0].bike ? 'bike' : undefined)) : '')).slice(0, 3);
console.log('sibling groups found: ' + Object.values(groups).filter(g => g.length >= 2).length);

for (const g of pairs) {
  const A = g[0], B = g[1];
  const fam = after.S.familyOf(A.engine, A.monster, A.thruster, A.cls || (A.bike ? 'bike' : undefined));
  for (const fn of ['machineSig', 'familyLayer']) {
    const args = fn === 'machineSig' ? [fam, A.hp] : [fam, A.hp, 'launch'];
    before.events.length = 0; before.S[fn](...args); const bA = vec(before.events);
    before.events.length = 0; before.S[fn](...args); const bB = vec(before.events);
    after.events.length = 0; after.S[fn](...args, A.id); const aA = vec(after.events);
    after.events.length = 0; after.S[fn](...args, B.id); const aB = vec(after.events);
    after.events.length = 0; after.S[fn](...args); const aN = vec(after.events);
    console.log(fn + ' ' + A.id + ' vs ' + B.id + ' (' + fam + ', ' + A.hp + ' hp): before-dist=' + dist(bA, bB) + ' after-dist=' + dist(aA, aB) + ' unseeded==before: ' + (JSON.stringify(aN) === JSON.stringify(bA)));
    ok(dist(bA, bB) === 0, fn + ': v9902 siblings identical (' + A.id + '/' + B.id + ')');
    ok(dist(aA, aB) > 0, fn + ': seeded siblings differ (' + A.id + '/' + B.id + ')');
    ok(JSON.stringify(aN) === JSON.stringify(bA), fn + ': no seedKey = plain family voice preserved');
  }
  const sA = after.S.seedOf(A.id), sB = after.S.seedOf(B.id);
  console.log('  seeds: ' + A.id + ' det=' + sA.det.toFixed(3) + ' part=' + sA.part.toFixed(3) + ' band=' + sA.band.toFixed(3) +
    ' | ' + B.id + ' det=' + sB.det.toFixed(3) + ' part=' + sB.part.toFixed(3) + ' band=' + sB.band.toFixed(3));
  ok(JSON.stringify(after.S.seedOf(A.id)) === JSON.stringify(sA), 'seed deterministic for ' + A.id);
}

// ---- WET voice gating ----
function burnoutVec(surface) {
  after.win.trackToday = surface; after.events.length = 0;
  after.S.burnout(60); return vec(after.events);
}
const dryV = burnoutVec('DRY'), prepV = burnoutVec('PREPPED'), wetV = burnoutVec('WET');
console.log('burnout(60) first noise sweep — DRY: ' + JSON.stringify(dryV[0]) + ' WET: ' + JSON.stringify(wetV[0]));
ok(JSON.stringify(dryV) === JSON.stringify(prepV), 'PREPPED keeps the dry tire voice');
ok(JSON.stringify(wetV) !== JSON.stringify(dryV), 'WET switches burnout to the wet voice');
ok(after.S.trackSurface() === 'WET', 'trackSurface reads window.trackToday');
after.win.trackToday = 'DRY'; after.events.length = 0; after.S.wheelspin(); const wsDry = vec(after.events);
after.win.trackToday = 'WET'; after.events.length = 0; after.S.wheelspin(); const wsWet = vec(after.events);
ok(JSON.stringify(wsWet) !== JSON.stringify(wsDry), 'wheelspin sprays on WET, screeches on DRY');
after.win.trackToday = 'BOGUS';
ok(after.S.trackSurface() === 'DRY', 'unknown surface state falls back to DRY (no wet voice)');

// ---- King's Groove wiring ----
ok(typeof after.S.kingsGroove === 'function', 'kingsGroove exists on __spoolSfx');
ok(after.S.kingsGroove() === false, 'cold cache = honest miss (no fake play)');
after.S.grooveBuf = { duration: 15 };
after.events.length = 0;
ok(after.S.kingsGroove() === true && after.events.some(e => e.n === 'src'), 'decoded groove plays through the sfx master path');

console.log(fail ? ('HARNESS FAILURES: ' + fail) : 'HARNESS ALL PASS');
process.exit(fail ? 1 : 0);
