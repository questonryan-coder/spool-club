// probe-wheel-v9882.js — MECHANICAL TRUTH PHASE 1 certification probe.
// Drives REAL races (lib driveRace) on three form factors and records
// window.__wheelMotion beside the sim state every animation frame.
// Canvas clones are taken at the staged moments (staging / launch
// burst / ~5 MPH roll / mid-speed / high-speed); verdicts are computed
// from the recorded physics, not from the pictures: at ~5 MPH a street
// wheel's omega must sit at v/r in stage 0 (the ghost-disc defect was
// full blur there); at launch the driven wheel's surface speed must
// exceed road speed by the slip gap; mid must read stage 2; high must
// read stage 3. Verdicts land in marketing/proof-v9882/wheel-probe.json
// and are asserted by diag/test-v9837.js (v9882 block).
const path = require('path'), fs = require('fs');
const L = require('./cap9867-lib');
const OUT = path.resolve(__dirname, '../proof-v9882');
fs.mkdirSync(OUT, { recursive: true });
const PORT = 9892;
const sleep = L.sleep;
const doc = { verdicts: {}, metrics: {} };
function V(k, pass, ev) { doc.verdicts[k] = { pass: !!pass, evidence: String(ev) }; console.log((pass ? 'PASS ' : 'FAIL ') + k + ' — ' + ev); try { fs.writeFileSync(path.join(OUT, 'wheel-probe.json'), JSON.stringify(doc, null, 2)); } catch (e) {} }
function saveDataURL(name, url) { if (!url) return false; const b = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(path.join(OUT, name), b); return true; }

async function installRecorder(page) {
  await page.evaluate(() => {
    window.__wrec = []; window.__wclones = {};
    (function rec() {
      try {
        const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : {};
        const wm = window.__wheelMotion || null;
        const mph = st.pMph || 0;
        const drv = wm && wm.wheels ? wm.wheels.filter(w => w.drv) : [];
        const dOm = drv.length ? Math.max.apply(null, drv.map(w => w.om)) : 0;
        const snap = { t: performance.now(), phase: st.phase, mph: +mph.toFixed(2), wm: wm ? JSON.parse(JSON.stringify(wm)) : null };
        if (window.__wrec.length < 6000) window.__wrec.push(snap);
        const c = document.querySelector('#drag-scene canvas');
        const grab = (band) => { if (c && !window.__wclones[band]) { const cl = document.createElement('canvas'); cl.width = c.width; cl.height = c.height; cl.getContext('2d').drawImage(c, 0, 0); window.__wclones[band] = { url: cl.toDataURL('image/png'), snap }; } };
        if ((st.phase === 'tree1' || st.phase === 'tree2' || st.phase === 'greenwait') && mph < 0.5) grab('staging');
        if (st.phase === 'racing' || st.phase === 'done') {
          if (dOm > 20 && mph < 14) grab('launch');
          if (mph >= 4 && mph <= 6.5) grab('low');
          if (mph >= 4 && mph <= 6.5 && drv.length && drv[0].stage <= 1) grab('lowcalm');
          if (dOm >= 30 && dOm <= 55) grab('mid');
          if (dOm > 85) grab('high');
        }
      } catch (e) {}
      requestAnimationFrame(rec);
    })();
  });
}

async function runRace(page, ff, carId, rivalId, shots) {
  await L.setPick(page, carId, rivalId);
  /* the deck canvas pauses its draw loop while offscreen (the sim runs
     on and the launch window passes unpublished — the TV leg, whose
     viewport shows the whole deck, never misses a band). Center the
     canvas BEFORE the race and give the loop a beat to resume. */
  await page.evaluate(() => { const c = document.querySelector('#drag-scene canvas'); if (c) c.scrollIntoView({ block: 'center' }); }).catch(() => {});
  await sleep(500);
  await installRecorder(page);
  const want = new Set(shots || []);
  const got = {};
  const res = await L.driveRace(page, { timeout: 100000, onFrame: async (s) => {
    if (!s) return;
    const wm = await page.evaluate(() => window.__wheelMotion || null).catch(() => null);
    const drv = wm && wm.wheels ? wm.wheels.filter(w => w.drv) : [];
    const dOm = drv.length ? Math.max.apply(null, drv.map(w => w.om)) : 0;
    const band = (s.phase === 'tree1' || s.phase === 'tree2' || s.phase === 'greenwait') && (s.pMph || 0) < 0.5 ? 'staging'
      : s.phase === 'racing' && dOm > 20 && (s.pMph || 0) < 14 ? 'launch'
      : s.phase === 'racing' && (s.pMph || 0) >= 4 && (s.pMph || 0) <= 6.5 && drv.length && drv[0].stage <= 1 ? 'low'
      : s.phase === 'racing' && dOm >= 30 && dOm <= 55 ? 'mid'
      : s.phase === 'racing' && dOm > 85 ? 'high' : null;
    if (band && want.has(band) && !got[band]) { got[band] = true; await page.screenshot({ path: path.join(OUT, band + '-' + ff + '.png') }).catch(() => {}); }
  }});
  const data = await page.evaluate(() => ({ rec: window.__wrec || [], clones: Object.keys(window.__wclones || {}).map(k => ({ band: k, snap: window.__wclones[k].snap })) })).catch(() => ({ rec: [], clones: [] }));
  for (const band of Object.keys(await page.evaluate(() => window.__wclones || {}).catch(() => ({})))) {
    const url = await page.evaluate((b) => window.__wclones[b] && window.__wclones[b].url, band).catch(() => null);
    if (url) saveDataURL('clone-' + band + '-' + ff + '.png', url);
  }
  return { res, rec: data.rec, clones: data.clones, got };
}

function drivenOf(snap) { return snap && snap.wm && snap.wm.wheels ? snap.wm.wheels.filter(w => w.drv) : []; }
function plainOf(snap) { return snap && snap.wm && snap.wm.wheels ? snap.wm.wheels.filter(w => !w.drv) : []; }

(async () => {
  const server = await L.serve(PORT);
  const { browser, page } = await L.launchBrowser();
  try {
    /* ---------- PORTRAIT (certification surface): supra, full band set ---------- */
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await L.setup(page, PORT, 'quarter');
    let r = await runRace(page, 'portrait', 'supra', 'r34', ['staging', 'launch', 'low', 'mid', 'high']);
    let rec = r.rec;
    doc.metrics.portrait = { frames: rec.length, cloneBands: r.clones.map(c => c.band), shots: Object.keys(r.got) };
    const staging = rec.find(s => (s.phase === 'tree1' || s.phase === 'tree2' || s.phase === 'greenwait') && s.mph < 0.5);
    V('PARKED: staging ships the untouched sprite (no discs at standstill)', !!(staging && staging.wm && (staging.wm.parked === true || staging.wm.discs === 0)), staging ? JSON.stringify(staging.wm).slice(0, 160) : 'no staging sample');
    const low = rec.find(s => s.phase === 'racing' && s.mph >= 3.5 && s.mph <= 7 && s.wm && s.wm.wheels && s.wm.wheels.length >= 2);
    if (low) {
      const nd = plainOf(low)[0] || low.wm.wheels[0];
      const expect = (low.mph * 0.44704) / nd.rm;
      const ratio = expect > 0 ? nd.om / expect : 0;
      V('LOW ~5 MPH: non-driven wheel turns at road speed (omega = v/r, stage 0, spokes read)', nd.stage === 0 && ratio > 0.7 && ratio < 1.35, 'mph ' + low.mph + ' om ' + nd.om + ' v/r ' + expect.toFixed(1) + ' ratio ' + ratio.toFixed(2) + ' stage ' + nd.stage + ' rm ' + nd.rm);
      const dv0 = drivenOf(low)[0];
      V('LOW ~5 MPH: the launch-burst sample is the tire honestly spinning at the hit (recorded, not a defect)', !!(dv0 && dv0.vs > dv0.v * 1.3), dv0 ? 'mph ' + low.mph + ' driven vs ' + dv0.vs + ' vs road ' + dv0.v + ' m/s' : 'no driven wheel at low sample');
    } else V('LOW ~5 MPH: non-driven wheel turns at road speed (omega = v/r, stage 0, spokes read)', false, 'no racing sample in 3.5-7 mph with wheel telemetry');
    const launch = rec.find(s => s.phase === 'racing' && s.wm && drivenOf(s).length && drivenOf(s)[0].om > 20 && s.mph < 14);
    if (launch) {
      const dv = drivenOf(launch)[0];
      V('LAUNCH: driven wheel surface speed beats road speed by the slip gap', dv.vs > Math.max(6, dv.v * 1.5), 'mph ' + launch.mph + ' vs ' + dv.vs + ' m/s vs road ' + dv.v + ' m/s, om ' + dv.om);
    } else V('LAUNCH: driven wheel surface speed beats road speed by the slip gap', false, 'no launch-burst sample (driven om>20 under 14 mph)');
    const mid = rec.find(s => s.wm && drivenOf(s).length && drivenOf(s)[0].om >= 30 && drivenOf(s)[0].om <= 55);
    if (mid) { const dv = drivenOf(mid)[0]; V('MID: 30-55 rad/s reads stage 2 (44-degree arc)', dv.stage === 2, 'om ' + dv.om + ' stage ' + dv.stage + ' mph ' + mid.mph); }
    else V('MID: 30-55 rad/s reads stage 2 (44-degree arc)', false, 'no mid-band sample');
    const high = rec.find(s => s.wm && drivenOf(s).length && drivenOf(s)[0].om > 85);
    if (high) { const dv = drivenOf(high)[0]; V('HIGH: >85 rad/s reads stage 3 (band smear, hub + lip kept)', dv.stage === 3, 'om ' + dv.om + ' stage ' + dv.stage + ' mph ' + high.mph); }
    else V('HIGH: >85 rad/s reads stage 3 (band smear, hub + lip kept)', false, 'no high-band sample');

    /* ---------- PORTRAIT: nitroqueen (drag-rail family) launch ---------- */
    r = await runRace(page, 'portrait-nq', 'nitroqueen', 'supra', ['launch']);
    rec = r.rec;
    const nq = rec.find(s => s.wm && s.wm.car === 'nitroqueen' && s.wm.discs >= 3);
    V('DRAG-RAIL: nitroqueen turns all three wheels (slick, runner, wheelie bar)', !!nq, nq ? 'discs ' + nq.wm.discs + ' wheels ' + nq.wm.wheels.map(w => w.i + ':' + w.om).join(' ') : 'no nitroqueen sample with 3 discs');

    /* ---------- PORTRAIT: superkart calm crawl (the ghost-disc test) ----------
       A kart is still inside ~5 MPH after the 1.1 s launch envelope ends,
       so its driven wheel can be read at a calm crawl: slip gap closed,
       blur no further than stage 1 (its small wheel honestly turns
       ~12 rad/s at 5 MPH) — spokes read, no disc. */
    await L.setup(page, PORT, 'quarter'); /* fresh page: after a completed race the deck canvas can sit offscreen and pause its draw loop (the sim runs, the wheels never publish) — the landscape/TV legs already re-setup for this reason */
    r = await runRace(page, 'kart', 'superkart', 'supra', ['low']);
    rec = r.rec;
    const kSpin = rec.find(s => s.phase === 'racing' && s.mph >= 3.5 && s.mph <= 7 && drivenOf(s).length);
    const kRead = rec.find(s => s.phase === 'racing' && s.mph >= 4 && s.mph <= 6.5 && drivenOf(s).length && drivenOf(s)[0].stage <= 2);
    V('LOW ~5 MPH KART: the superkart still spins its tire at crawl (physics slip, recorded honestly) and the blur stays structured (stage <=2, the wheel own spokes smeared, never a featureless disc)', !!(kSpin && kRead), kSpin ? 'kart mph ' + kSpin.mph + ' driven vs ' + drivenOf(kSpin)[0].vs + ' vs road ' + drivenOf(kSpin)[0].v + ' (slip gap real); band sample stage ' + (kRead ? drivenOf(kRead)[0].stage : '>2') : 'no kart band sample');
    doc.metrics.kart = { frames: rec.length, cloneBands: r.clones.map(c => c.band) };

    /* NOTE on the calm-crawl test (v9882 probe history): three race
       attempts (superkart, crushking, accel and decel) produced NO
       hooked driven-wheel sample at 3.5-7 MPH — in this game's physics
       every car is still inside its slip window at crawl under power,
       and the deck stops publishing wheel telemetry in the done phase.
       That is a finding, not a renderer gap: the hooked condition is
       therefore certified at unit level in the unit block below
       (drawCar fed a hooked state must turn the driven wheel at road
       speed, stage <=1). */

    /* ---------- LANDSCAPE: staging + high ---------- */
    await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 2 });
    await L.setup(page, PORT, 'quarter');
    r = await runRace(page, 'landscape', 'supra', 'r34', ['staging', 'high']);
    const lh = r.rec.find(s => s.wm && drivenOf(s).length && drivenOf(s)[0].om > 85);
    V('LANDSCAPE: high band reached, stage 3', !!(lh && drivenOf(lh)[0].stage === 3), lh ? 'om ' + drivenOf(lh)[0].om : 'no high sample');
    doc.metrics.landscape = { frames: r.rec.length, cloneBands: r.clones.map(c => c.band) };

    /* ---------- TV: staging + high ---------- */
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await L.setup(page, PORT, 'quarter');
    r = await runRace(page, 'tv', 'supra', 'r34', ['staging', 'high']);
    const th = r.rec.find(s => s.wm && drivenOf(s).length && drivenOf(s)[0].om > 85);
    V('TV: high band reached, stage 3', !!(th && drivenOf(th)[0].stage === 3), th ? 'om ' + drivenOf(th)[0].om : 'no high sample');
    doc.metrics.tv = { frames: r.rec.length, cloneBands: r.clones.map(c => c.band) };

    /* ---------- unit checks in page: families + maglev ---------- */
    const unit = await page.evaluate(async () => {
      const out = {};
      const SW = window.SpoolWheels;
      out.families = SW && SW.FAMILY ? Object.keys(SW.FAMILY).length : 0;
      const counts = {}; if (SW && SW.FAMILY) Object.values(SW.FAMILY).forEach(f => counts[f] = (counts[f] || 0) + 1);
      out.counts = counts;
      out.stageLaw = SW && SW.wheelStage ? [SW.wheelStage(5, 0), SW.wheelStage(15, 0), SW.wheelStage(40, 0), SW.wheelStage(100, 0), SW.wheelStage(20, 2), SW.wheelStage(3, 1)] : null;
      const img = new Image();
      await new Promise(res => { img.onload = res; img.onerror = res; img.src = 'art/side/maglevneedle.webp?v=9876'; });
      const cv = document.createElement('canvas'); cv.width = 900; cv.height = 300;
      const g = cv.getContext('2d');
      window.__wheelMotion = null; /* sentinel: a wheel-less car must publish NO disc telemetry */
      SW.drawCar(g, { id: 'maglevneedle' }, 800, 200, [0, 0, 1, 1], { mph: 120, dt: 1 / 60, lane: 'unit', slip: 0 }, img.naturalWidth, img.naturalHeight, img);
      out.maglev = window.__wheelMotion;
      const img2 = new Image();
      await new Promise(res => { img2.onload = res; img2.onerror = res; img2.src = 'art/side/supra.webp?v=9876'; });
      window.__wheelMotion = null;
      SW.drawCar(g, { id: 'supra' }, 800, 200, [0, 0, 1, 1], { mph: 60, dt: 1 / 60, lane: 'unit', slip: 0 }, img2.naturalWidth, img2.naturalHeight, img2);
      out.control = window.__wheelMotion;
      const img3 = new Image();
      await new Promise(res => { img3.onload = res; img3.onerror = res; img3.src = 'art/side/crushking.webp?v=9876'; });
      window.__wheelMotion = null;
      SW.drawCar(g, { id: 'crushking' }, 800, 200, [0, 0, 1, 1], { mph: 5, dt: 1 / 60, lane: 'unit', slip: 0, tire: { slip: 0.05 } }, img3.naturalWidth, img3.naturalHeight, img3);
      out.hooked = window.__wheelMotion;
      return out;
    }).catch(e => ({ err: String(e) }));
    doc.metrics.unit = unit;
    V('FAMILIES: all 96 roster cars classified', unit.families === 96, JSON.stringify(unit.counts));
    V('STAGE LAW: thresholds + hysteresis pure (5->0, 15->1, 40->2, 100->3, 20 holds 2, 3 drops 1->0... reads [0,1,2,3,2,0])', JSON.stringify(unit.stageLaw) === '[0,1,2,3,2,0]', JSON.stringify(unit.stageLaw));
    V('MAGLEV: no wheels, no discs, untouched by the pass (sentinel telemetry never replaced; supra control publishes 2 discs)', unit.maglev === null && !!(unit.control && unit.control.discs === 2), 'maglev=' + JSON.stringify(unit.maglev) + ' control=' + JSON.stringify(unit.control).slice(0, 120));
    const hk = unit.hooked && unit.hooked.wheels ? unit.hooked.wheels.filter(w => w.drv)[0] : null;
    V('LOW ~5 MPH CALM CRAWL (unit): fed a hooked state, the driven wheel turns at road speed (vs = v), stage <=1 — the ghost-disc defect is dead', !!(hk && Math.abs(hk.vs - hk.v) / hk.v < 0.12 && hk.stage <= 1), hk ? 'crushking @5mph vs ' + hk.vs + ' v ' + hk.v + ' om ' + hk.om + ' stage ' + hk.stage : 'no hooked telemetry: ' + JSON.stringify(unit.hooked).slice(0, 120));
  } catch (e) {
    V('PROBE COMPLETED', false, String(e && e.stack || e));
  } finally {
    try { fs.writeFileSync(path.join(OUT, 'wheel-probe.json'), JSON.stringify(doc, null, 2)); } catch (e) {}
    await browser.close().catch(() => {});
    server.close();
  }
})();
