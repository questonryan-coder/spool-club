// FEMTO-Q-3D SOUND pillar diag: roadster2 per-car voice + spatial model.
// Loads sfx.js under the same mocked-WebAudio harness as test-physics-v131.
const fs = require('fs'), vm = require('vm');
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + ' ' + m); if (!c) fail++; };
const sfx = fs.readFileSync('sfx.js', 'utf8');
eval(fs.readFileSync('cars.js', 'utf8').replace('const CARS', 'global.CARS').replace('const MONSTERS', 'global.MONSTERS'));
const roadster = [...CARS, ...MONSTERS].find(c => c.id === 'roadster2');
ok(!!roadster && roadster.thruster === true && roadster.hp === 1341, 'roadster2 entry: thruster, 1341 hp');

function harness(store) {
  const oscs = [], listeners = {};
  class Param { constructor(v) { this.value = v || 0; } setValueAtTime() {} exponentialRampToValueAtTime() {} setTargetAtTime() {} cancelScheduledValues() {} }
  class AC { constructor() { this.currentTime = 5; this.sampleRate = 44100; this.state = 'suspended'; this.destination = {}; }
    resume() { this.state = 'running'; return Promise.resolve(); }
    createGain() { return { gain: new Param(1), connect() {} }; }
    createOscillator() { const o = { type: '', frequency: new Param(440), connect() {}, start() {}, stop() {} }; oscs.push(o); return o; }
    createBiquadFilter() { return { type: '', frequency: new Param(1000), Q: new Param(1), connect() {} }; }
    createDynamicsCompressor() { return { threshold: new Param(0), ratio: new Param(1), attack: new Param(0), release: new Param(0), connect() {} }; }
    createBuffer(c, len) { return { getChannelData: () => new Float32Array(len) }; }
    createBufferSource() { const s = { buffer: null, loop: false, connect() {}, start() {}, stop() {} }; oscs.push(s); return s; } }
  const sandbox = { console, setInterval: () => 7, clearInterval: () => {}, setTimeout: (f) => 0,
    localStorage: { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = v; } },
    document: { addEventListener: (ev, f) => { listeners[ev] = f; } },
    AudioContext: AC, Date };
  sandbox.window = sandbox;
  vm.createContext(sandbox); vm.runInContext(sfx, sandbox);
  return { S: sandbox.__spoolSfx, oscs, listeners };
}

const h = harness({});
const S = h.S;

// --- voice profile: the authored roadster2 params ---
const V = S.voiceOf(roadster);
ok(V.kind === 'ev-thruster', 'voiceOf(roadster2) kind ev-thruster');
ok(V.whineBase === 110 && V.subBase === 55, 'whine base 110 / sub 55');
ok(V.whineTop === 3350 && V.gears === 2 && V.shiftDip === 0.74, 'whine top 3350, 2 gears, shift dip 0.74');
ok(V.detune === 1.006 && V.shimmerHz === 8200, 'dual-motor detune 1.006, shimmer 8200');
ok(JSON.stringify(V.thrusterLP) === '[500,2600,900]' && V.thrusterHz === 48, 'thruster LP sweep + 48 Hz thump');
ok(S.familyOf(roadster.engine, roadster.monster, roadster.thruster) === 'orbital', 'familyOf routes roadster2 to orbital');

// generic orbital derivation + ICE fallback
const Vg = S.voiceOf({ thruster: true, hp: 800 });
ok(Vg.kind === 'ev-thruster' && Vg.whineTop === 2960, 'generic orbital: hp-scaled whineTop (2400+0.7*800=2960)');
const Vi = S.voiceOf({ engine: 'V8', hp: 500 });
ok(Vi.kind === 'ice' && Vi.family === 'v8', 'ICE fallback intact for the roster');

// --- orbital layers fire, and never with a combustion waveform ---
function layerTypes(layer) {
  const n0 = h.oscs.length;
  const r = S.familyLayer('orbital', 1341, layer);
  const news = h.oscs.slice(n0);
  return { r, news, types: news.map(o => o.type).filter(Boolean) };
}
for (const layer of ['idle', 'launch', 'nitro']) {
  const { r, news, types } = layerTypes(layer);
  ok(r === true && news.length >= 3, 'orbital ' + layer + ' layer fires (' + news.length + ' nodes)');
  ok(!types.includes('sawtooth') && !types.includes('square'), 'orbital ' + layer + ': NO saw/square (no ICE firing stack)');
}
const ms = (() => { const n0 = h.oscs.length; S.machineSig('orbital', 1341);
  return h.oscs.slice(n0).map(o => o.type).filter(Boolean); })();
ok(ms.length > 0 && !ms.includes('sawtooth') && !ms.includes('square'), 'machineSig orbital: whine stack only');

// --- ICE regression: a V8 still sounds like a V8 ---
const n0 = h.oscs.length; S.familyLayer('v8', 500, 'launch');
const v8types = h.oscs.slice(n0).map(o => o.type).filter(Boolean);
ok(v8types.includes('sawtooth'), 'v8 launch unchanged (sawtooth stack intact)');

// --- spatial model ---
const s0 = S.spatialFor(0, 0);
ok(s0.pan === 0 && s0.gain === 1 && Math.abs(s0.gainL - s0.gainR) < 1e-9, 'spatial: alongside = centered, full gain');
const sA = S.spatialFor(100, 0), sB = S.spatialFor(-100, 0);
ok(sA.pan > 0.6 && sB.pan < -0.6, 'spatial: +/-100 m gap pans hard right/left');
ok(sA.gain < 0.25 && sA.lp < 9000 && sA.lp >= 900, 'spatial: 100 m = quiet + air-absorbed (gain ' + sA.gain.toFixed(2) + ', lp ' + Math.round(sA.lp) + ')');
ok(Math.abs(sA.gainL - sB.gainR) < 1e-9 && Math.abs(sA.gainR - sB.gainL) < 1e-9, 'spatial: mirror symmetry');
ok(S.spatialFor(50, -20).doppler > 1.05, 'spatial: closing rival doppler up');
ok(S.spatialFor(50, 20).doppler < 0.95, 'spatial: receding rival doppler down');
ok(S.spatialFor(400, 0).lp === 900 || S.spatialFor(400, 0).lp >= 900, 'spatial: LP floor holds at distance');

// --- mute behavior: pure functions still answer, layers stay silent ---
const hm = harness({ spoolclub_muted: 'true' });
ok(hm.S.voiceOf(roadster).whineTop === 3350, 'muted: voiceOf still returns the profile (pure)');
ok(hm.S.familyLayer('orbital', 1341, 'launch') === false && hm.oscs.length === 0, 'muted: orbital layers silent, no context');

console.log(fail ? 'FAILURES ' + fail : 'ALL PASS');
process.exit(fail ? 1 : 0);
