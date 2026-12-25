/* val-driver-gate.js — DRIVER PILOT gate proof (v9947).
   Runs VAL-11/VAL-12 (drivers.js) against (a) the real pilot rows with
   the game's own SpoolWheels.DATA and (b) the spec Step-0 synthetic
   cases: missing bodyBounds fails; behind-axle seat fails without an
   exception and passes with one; a windowed roof-pierce fails.
   Usage: node diag/val-driver-gate.js */
const fs = require('fs');
let p = 0, f = 0;
const ok = (c, n) => { c ? p++ : (f++, console.log('FAIL', n)); };

global.window = {};
eval(fs.readFileSync(__dirname + '/../wheels.js', 'utf8'));
const DATA = global.window.SpoolWheels && global.window.SpoolWheels.DATA;
ok(!!DATA, 'SpoolWheels.DATA loaded');
eval(fs.readFileSync(__dirname + '/../drivers.js', 'utf8'));
const D = global.window.SpoolDrivers;
ok(!!D, 'SpoolDrivers loaded');

/* (a) real pilot rows */
const res = D.validateAll(DATA);
for (const id of Object.keys(res)) {
  ok(res[id].length === 0, 'pilot row ' + id + ' passes VAL-11/12' + (res[id].length ? ' — ' + res[id].join(' | ') : ''));
  console.log('ROW', id, res[id].length ? 'FAIL: ' + res[id].join(' | ') : 'PASS');
}
/* the none control row must carry no drawable geometry */
ok(D.SEATS.biturbo.cockpitMode === 'none' && !D.SEATS.biturbo.cabinClip, 'biturbo none row carries no clip (never drawn)');

/* (b) synthetic Step-0 cases */
const twoAxle = { d: 'rwd', w: [[0.20, 0.80, 0.07, 0.25], [0.80, 0.80, 0.07, 0.25]] };
const oneAxle = { d: 'rwd', w: [[0.85, 0.75, 0.10, 0.26]] };
const clip = [[0.4, 0.3], [0.5, 0.3], [0.5, 0.5]];
ok(D.validate('synth', { cockpitMode: 'open', seatX: 0.5, seatY: 0.5, driverScale: 0.3, roofYAtSeat: null, cabinClip: clip }, oneAxle).some(e => /Amendment 1/.test(e)),
  'synthetic: single-axle without bodyBounds FAILS (Amendment 1)');
ok(D.validate('synth', { cockpitMode: 'open', seatX: 0.5, seatY: 0.5, driverScale: 0.3, roofYAtSeat: null, bodyBounds: { aftX: 0.05 }, cabinClip: clip }, oneAxle).length === 0,
  'synthetic: single-axle with measured bodyBounds passes');
ok(D.validate('synth', { cockpitMode: 'open', seatX: 0.10, seatY: 0.5, driverScale: 0.3, roofYAtSeat: null, cabinClip: clip }, twoAxle).some(e => /outside the axle span/.test(e)),
  'synthetic: behind-axle seat without exception FAILS (Amendment 2)');
ok(D.validate('synth', { cockpitMode: 'open', seatX: 0.10, seatY: 0.5, driverScale: 0.3, roofYAtSeat: null, seatException: { reason: 'slingshot dragster — driver sits behind the rear axle by design', approvedBy: 'pilot spec Amendment 2' }, cabinClip: clip }, twoAxle).length === 0,
  'synthetic: behind-axle seat WITH recorded exception passes');
ok(D.validate('synth', { cockpitMode: 'windowed', seatX: 0.5, seatY: 0.50, driverScale: 0.60, roofYAtSeat: 0.30, driverAlpha: 0.5, cabinClip: clip }, twoAxle).some(e => /pierces/.test(e)),
  'synthetic: windowed roof-pierce FAILS (crown 0.50-0.576 < roof 0.30... crown above the line)');
ok(D.validate('synth', { cockpitMode: 'windowed', seatX: 0.5, seatY: 0.50, driverScale: 0.30, roofYAtSeat: 0.30, driverAlpha: 0.85, cabinClip: clip }, twoAxle).some(e => /outside the locked band/.test(e)),
  'synthetic: driverAlpha 0.85 outside the locked [0.35..0.75] band FAILS');
ok(D.validate('synth', { cockpitMode: 'open', seatX: 0.5, seatY: 0.5, driverScale: 0.3, roofYAtSeat: 0.30, cabinClip: clip }, twoAxle).some(e => /roofYAtSeat: null/.test(e)),
  'synthetic: open car with a numeric roofYAtSeat FAILS (must be explicit null)');
ok(D.validate('synth', { cockpitMode: 'windowed', seatX: 0.5, seatY: 0.5, driverScale: 0.3, roofYAtSeat: 0.2, driverAlpha: 0.5, cabinClip: clip }, { d: 'rwd', w: [[0.2, 0.8]] }).some(e => /VAL-11: wheel tuple/.test(e)),
  'synthetic: malformed wheel tuple FAILS explicitly (no silent fallback)');

console.log('val-driver-gate ' + p + '/' + (p + f));
process.exit(f ? 1 : 0);
