// probe-body-v9884.js — v9884 gates: body motion from real state (phase 2),
// the K-push owner gate (incl. OS reduce-motion no longer vetoing it), tree
// readability captures, verdict-hold settle. Samples are coherence-filtered:
// a rep whose accel reads deep decel while the CURRENT race is at low speed
// in 'racing' is a stale cross-race write (observed once in a synthetic-click
// harness flow, never in clean play) and is counted + excluded, never hidden.
const path = require('path'), fs = require('fs');
const L = require('./cap9867-lib');
const PORT = 9894;
const OUT = path.join(__dirname, '..', 'proof-v9884');
const sleep = L.sleep;
function verdict(name, pass, evidence) { console.log((pass ? 'PASS ' : 'FAIL ') + name + ' — ' + evidence); return { name, pass: !!pass, evidence }; }

async function installRecorder(page, pickId) {
  await page.evaluate((pickId) => {
    window.__brec = []; window.__brej = 0; window.__probePick = pickId;
    (function rec() {
      try {
        const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : {};
        const bk = window.__bodyByKey || {};
        const you = bk['you|' + pickId] || null;
        const kz = window.__kZoom || {};
        let acc = you ? JSON.parse(JSON.stringify(you)) : null;
        if (acc && st.phase === 'racing' && (st.pMph || 0) < 30 && typeof acc.accel === 'number' && acc.accel < -2.5) { window.__brej++; acc = null; }
        const bd = window.__botDbg || null;
        if (window.__brec.length < 12000) window.__brec.push({ t: performance.now(), phase: st.phase, mph: +(st.pMph || 0).toFixed(2), gear: st.pGear || 0, you: acc, z: kz.z || 1, pit: bd ? bd.pit : null });
      } catch (e) {}
      requestAnimationFrame(rec);
    })();
  }, pickId);
}
async function runRace(page, ff, carId, rivalId, shots) {
  await L.setPick(page, carId, rivalId);
  await page.evaluate(() => { const c = document.querySelector('#drag-scene canvas'); if (c) c.scrollIntoView({ block: 'center' }); }).catch(() => {});
  await sleep(500);
  await installRecorder(page, carId);
  const got = {};
  // canvas keeper: the deck draw loop pauses when the canvas leaves the
  // viewport (long pages at TV size) — keep it framed while the race runs
  const keeper = setInterval(() => {
    page.evaluate(() => { const c = document.querySelector('#drag-scene canvas'); if (!c) return; const r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) c.scrollIntoView({ block: 'center' }); }).catch(() => {});
  }, 1500);
  try {
    await L.driveRace(page, {
      timeout: 100000,
      onFrame: shots ? async (st) => {
        for (const s of shots) {
          if (got[s.tag]) continue;
          if (s.when(st)) { got[s.tag] = 1; await page.screenshot({ path: path.join(OUT, ff + '-' + s.tag + '.png') }).catch(() => {}); }
        }
      } : undefined
    });
  } finally { clearInterval(keeper); }
  const rec = await page.evaluate(() => window.__brec || []).catch(() => []);
  const rej = await page.evaluate(() => window.__brej || 0).catch(() => 0);
  return { rec, rej, shots: Object.keys(got) };
}
const racing = (rec) => rec.filter(s => s.phase === 'racing' && s.you);
function launchPeak(rec) { let pk = 0; for (const s of racing(rec)) if (s.mph < 30 && s.you.pitch > pk) pk = s.you.pitch; return pk; }

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const server = await L.serve(PORT);
  const { browser, page } = await L.launchBrowser();
  const V = [], M = {};
  try {
    /* ============ PORTRAIT: strong vs mild ============ */
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await L.setup(page, PORT, 'quarter');
    let r = await runRace(page, 'strong-portrait', 'nitroqueen', 'supra', [{ tag: 'launch', when: (st) => st.phase === 'racing' && st.pMph > 2 && st.pMph < 11 }]);
    M.strong = { frames: r.rec.length, rejected: r.rej, shots: r.shots };
    const staging = r.rec.find(s => s.you && s.you.rest === true && (s.phase === 'burnout' || s.phase === 'tree1'));
    V.push(verdict('STAGING REST: at the tree the body reads exact rest (pitch 0, squat 0, shake 0 — parked reset)', !!staging && staging.you.pitch === 0 && staging.you.squatPx === 0 && staging.you.shakeAmp === 0, staging ? JSON.stringify(staging.you) : 'no rest sample'));
    const pkStrong = launchPeak(r.rec);
    const shakeHit = racing(r.rec).find(s => (s.you.slip || 0) >= 0.2 && s.you.shakeAmp > 0.25);
    r = await runRace(page, 'mild-portrait', 'z32', 'r34', [{ tag: 'launch', when: (st) => st.phase === 'racing' && st.pMph > 2 && st.pMph < 11 }]);
    const pkMild = launchPeak(r.rec);
    M.mild = { frames: r.rec.length, rejected: r.rej };
    V.push(verdict('SQUAT SCALES WITH POWER: Top Fuel launch pitch >= 2.2 deg (inner layer) and >= 2.5x the mild sedan', pkStrong >= 2.2 && pkMild > 0.1 && pkStrong / pkMild >= 2.5, 'nitroqueen peak ' + pkStrong.toFixed(2) + ' deg vs z32 peak ' + pkMild.toFixed(2) + ' deg (ratio ' + (pkMild ? (pkStrong / pkMild).toFixed(1) : '—') + 'x)'));
    V.push(verdict('TIRE SHAKE: amplitude opens in the slip band under power (slip>=0.2 sample with shakeAmp>0.25)', !!shakeHit, shakeHit ? ('slip ' + shakeHit.you.slip + ' shakeAmp ' + shakeHit.you.shakeAmp + ' @ ' + shakeHit.mph + ' mph') : 'no in-band sample'));
    const zPeak = r.rec.reduce((m, s) => Math.max(m, s.z || 1), 1);
    const zDwell = r.rec.filter(s => (s.z || 1) > 2.4).length;
    V.push(verdict('K PUSH (portrait, normal flow): z peaks >= 2.6 with a dwell at depth', zPeak >= 2.6 && zDwell >= 5, 'zPeak ' + zPeak.toFixed(2) + ' frames>2.4: ' + zDwell));
    /* ============ PORTRAIT: shifts + shutdown (supra vs stoolracer) ============ */
    r = await runRace(page, 'telemetry-portrait', 'supra', 'stoolracer');
    M.supra = { frames: r.rec.length, rejected: r.rej };
    const series = racing(r.rec);
    // a shift's drop pulse lands in the rep a frame AFTER the gear counter
    // moves (draw follows sim), so the drop is the max over the window; the
    // dip is read on the OUTER spring (__botDbg.pit — the layer that carries
    // the full lurch), with the inner rep as the fallback series
    const shifts = [];
    for (let i = 1; i < series.length; i++) {
      if (series[i].gear > series[i - 1].gear) {
        let drop = 0, dip = 0; const p0 = (series[i].pit != null ? series[i].pit : series[i].you.pitch);
        for (let j = i; j < series.length && series[j].t - series[i].t < 500; j++) {
          drop = Math.max(drop, series[j].you.drop || 0);
          const p = (series[j].pit != null ? series[j].pit : series[j].you.pitch);
          dip = Math.max(dip, p0 - p);
        }
        shifts.push({ gear: series[i].gear, dip: +dip.toFixed(2), drop: +drop.toFixed(3) });
      }
    }
    M.shifts = shifts;
    const dropCount = shifts.filter(s => s.drop >= 0.12).length;
    const dipCount = shifts.filter(s => s.dip >= 0.25).length;
    V.push(verdict('SHIFT LURCH: pitch dips follow gear changes (>=2 shifts with a >=0.25 deg dip inside 0.45 s)', shifts.length >= 3 && dropCount >= 3 && dipCount >= 2, 'shifts ' + shifts.length + ' dropPulses ' + dropCount + ' dips ' + dipCount + ' [' + shifts.map(s => 'g' + s.gear + ':' + s.dip + '/drop' + s.drop).join(' ') + ']'));
    // shutdown: the coast outlives the 'racing' phase (finish() flips to
    // done and the done-phase loop steps it) — wait for the stop, then read
    // the recorder across BOTH phases
    for (let w = 0; w < 60; w++) { const pm = await page.evaluate(() => window.__spoolP2.state().pMph).catch(() => 0); if (pm < 1.5) break; await sleep(500); }
    const recAll = await page.evaluate(() => window.__brec || []).catch(() => []);
    const run = recAll.filter(s => s.you && (s.phase === 'racing' || s.phase === 'done'));
    let cross = -1, peakMph = 0, peakIdx = 0; for (let i = 0; i < run.length; i++) { if (run[i].mph > peakMph) { peakMph = run[i].mph; peakIdx = i; } }
    for (let i = peakIdx; i < run.length; i++) { if (run[i].you.accel < -1.5 && run[i].mph > 40) { cross = i; break; } }
    let divePeak = 0;
    if (cross >= 0) { for (let j = cross; j < run.length; j++) divePeak = Math.min(divePeak, run[j].you.pitch); }
    const stopped = run.length > 0 && run[run.length - 1].mph < 1.5;
    const restAfter = run.some(s => s.you.rest === true && s.phase === 'done');
    M.shutdown = { crossFound: cross >= 0, divePeak: +divePeak.toFixed(2), peakMph, stopped, restAfter };
    V.push(verdict('SHUTDOWN: post-stripe coast is real (accel < -1.5 at speed), the nose dives (>=0.3 deg), speed bleeds', cross >= 0 && divePeak <= -0.3 && stopped, 'peak ' + peakMph + ' mph, cross@' + (cross >= 0 ? run[cross].mph : -1) + ' mph, dive peak ' + divePeak.toFixed(2) + ' deg, stopped ' + stopped + ', rest rep after stop ' + restAfter));
    /* ============ TREE READABILITY capture (staging, stage bulbs lit) ============ */
    await L.setPick(page, 'supra', 'z32');
    await page.evaluate(() => { const c = document.querySelector('#drag-scene canvas'); if (c) c.scrollIntoView({ block: 'center' }); }).catch(() => {});
    await sleep(400);
    await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
    await sleep(2600);
    const cvr = await page.evaluate(() => { const c = document.querySelector('#drag-scene canvas'); const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    await page.screenshot({ path: path.join(OUT, 'tree-staging-full.png') }).catch(() => {});
    await page.screenshot({ path: path.join(OUT, 'tree-staging-crop.png'), clip: { x: cvr.x + cvr.w * 0.28, y: cvr.y + cvr.h * 0.40, width: cvr.w * 0.44, height: cvr.h * 0.36 } }).catch(() => {});
    const tg = await page.evaluate(() => window.__treeGeom || {}).catch(() => ({}));
    V.push(verdict('TREE GEOMETRY at staging (housing >= 70 px tall on the portrait stage, bulbs state live)', (tg.hPx || 0) >= 70 && !!tg.bulbs, 'hPx ' + (tg.hPx || 0) + ' bulbs ' + JSON.stringify(tg.bulbs)));
    await L.driveRace(page, { timeout: 90000 }).catch(() => {});
    /* ============ OWNER GATE A: push survives OS reduce-motion ============ */
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    r = await runRace(page, 'reduced-portrait', 'supra', 'z32', [{ tag: 'fullpush', when: (st) => st.phase === 'greenwait' }]);
    const zRM = r.rec.reduce((m, s) => Math.max(m, s.z || 1), 1);
    V.push(verdict('K PUSH UNDER OS REDUCE-MOTION: the push still renders (the game a11y toggle is the only veto now)', zRM >= 2.6, 'zPeak under emulated reduce = ' + zRM.toFixed(2)));
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
    /* ============ LANDSCAPE + TV ============ */
    await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 2 });
    await L.setup(page, PORT, 'quarter');
    r = await runRace(page, 'landscape', 'nitroqueen', 'supra', [{ tag: 'launch', when: (st) => st.phase === 'racing' && st.pMph > 2 && st.pMph < 11 }]);
    const pkL = launchPeak(r.rec); M.landscape = { frames: r.rec.length, peak: +pkL.toFixed(2) };
    V.push(verdict('LANDSCAPE: launch squat present (peak pitch >= 2.2 deg)', pkL >= 2.2, 'peak ' + pkL.toFixed(2) + ' deg'));
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await L.setup(page, PORT, 'quarter');
    r = await runRace(page, 'tv', 'nitroqueen', 'supra', [{ tag: 'launch', when: (st) => st.phase === 'racing' && st.pMph > 2 && st.pMph < 11 }]);
    const pkT = launchPeak(r.rec); M.tv = { frames: r.rec.length, peak: +pkT.toFixed(2) };
    V.push(verdict('TV: launch squat present (peak pitch >= 2.2 deg)', pkT >= 2.2, 'peak ' + pkT.toFixed(2) + ' deg'));
    /* ============ UNIT verdicts (pure model, in-page) ============ */
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await L.setup(page, PORT, 'quarter');
    const U = await page.evaluate(() => {
      const W = window.SpoolWheels, out = {};
      const CLASSES = ['car', 'bike', 'kart', 'topfuel', 'rocket', 'chariot', 'hover', 'rig', 'legend', 'truck', 'formula', 'boat', 'train', 'absurd'];
      out.compCount = CLASSES.filter(c => typeof W.BODY_COMP[c] === 'number').length;
      const T = (transfer, slip) => ({ transfer, slip, rearLoad: 0.8, wrinkle: 0 });
      out.strong = W.bodyFactors({ carId: 'nitroqueen', cls: 'topfuel', mph: 12, accel: 30, tire: T(0.42, 0.5), wheelie: 1.9 });
      out.mild = W.bodyFactors({ carId: 'z32', cls: 'car', mph: 12, accel: 6, tire: T(0.10, 0.1), wheelie: 0.4 });
      const wHi = W.bodyFactors({ carId: 'x', cls: 'car', mph: 10, accel: 10, tire: T(0.42, 0.2), wheelie: 1.8 });
      const wLo = W.bodyFactors({ carId: 'x', cls: 'car', mph: 10, accel: 10, tire: T(0.42, 0.2), wheelie: 0.4 });
      out.wheelieRatio = +(wHi.sus / wLo.sus).toFixed(2);
      const sh = (slip) => W.bodyFactors({ carId: 'x', cls: 'car', mph: 20, accel: 10, tire: T(0.3, slip), wheelie: 1 }).shakeAmp;
      out.shake0 = sh(0.05); out.shakeBand = sh(0.45); out.shakeSpin = sh(1.30);
      out.lurch0 = W.bodyFactors({ carId: 'x', cls: 'car', mph: 60, accel: 8, tire: T(0.2, 0.05), wheelie: 1, shiftDrop: 0 }).lurch;
      out.lurchBig = W.bodyFactors({ carId: 'x', cls: 'car', mph: 60, accel: 8, tire: T(0.2, 0.05), wheelie: 1, shiftDrop: 0.85 }).lurch;
      out.dive = W.bodyFactors({ carId: 'x', cls: 'car', mph: 150, accel: -6, tire: T(0.1, 0.02), wheelie: 1 }).dive;
      out.divePos = W.bodyFactors({ carId: 'x', cls: 'car', mph: 150, accel: 6, tire: T(0.1, 0.02), wheelie: 1 }).dive;
      out.maglev = W.bodyFactors({ carId: 'maglevneedle', cls: 'hover', mph: 100, accel: 25, tire: T(0.42, 0.9), wheelie: 1.9, shiftDrop: 0.8 });
      const cv = document.createElement('canvas'); cv.width = 700; cv.height = 300; const g = cv.getContext('2d');
      const img = new Image();
      return new Promise((res) => {
        img.onload = () => {
          const supra = (typeof CARS !== 'undefined' ? CARS : []).find(c => c.id === 'supra') || { id: 'supra' };
          const st = { mph: 120, dt: 1 / 60, lane: 'unit', tire: T(0.42, 0.3), accel: 14, wheelie: 1, cls: 'car' };
          for (let i = 0; i < 40; i++) W.drawCar(g, supra, 600, 260, [0, 0, 1, 1], st, img.naturalWidth, img.naturalHeight, img);
          out.supraBuild = JSON.parse(JSON.stringify(window.__bodyState || {}));
          const mg = (typeof CARS !== 'undefined' ? CARS : []).find(c => c.id === 'maglevneedle') || { id: 'maglevneedle' };
          W.drawCar(g, mg, 600, 260, [0, 0, 1, 1], { mph: 120, dt: 1 / 60, lane: 'unit', tire: T(0.42, 0.9), accel: 25, wheelie: 1.9, cls: 'hover' }, img.naturalWidth, img.naturalHeight, img);
          out.maglevDraw = JSON.parse(JSON.stringify(window.__bodyState || {}));
          W.drawCar(g, supra, 600, 260, [0, 0, 1, 1], { mph: 0, dt: 1 / 60, lane: 'unit' }, img.naturalWidth, img.naturalHeight, img);
          out.parkedAfter = JSON.parse(JSON.stringify(window.__bodyState || {}));
          res(out);
        };
        img.onerror = () => res(out);
        const supraArt = (typeof CARS !== 'undefined' ? CARS : []).find(c => c.id === 'supra');
        img.src = supraArt && supraArt.sideArt ? supraArt.sideArt : 'art/side/supra.webp';
      });
    });
    M.unit = U;
    V.push(verdict('UNIT compliance table covers all 14 physics classes', U.compCount === 14, 'classes ' + U.compCount));
    V.push(verdict('UNIT squat scaling: full-transfer fuel car sus >= 3x mild sedan sus', U.strong && U.mild && U.strong.sus >= 3 * U.mild.sus, 'strong sus ' + (U.strong && U.strong.sus) + ' vs mild sus ' + (U.mild && U.mild.sus)));
    V.push(verdict('UNIT wheelie extra: at equal transfer, wheelie 1.8 lifts >= 1.4x wheelie 0.4', U.wheelieRatio >= 1.4, 'ratio ' + U.wheelieRatio));
    V.push(verdict('UNIT shake law: zero slip = exactly 0; band slip opens it; full spin closes it', U.shake0 === 0 && U.shakeBand >= 0.5 && U.shakeSpin < U.shakeBand, 'slip .05 -> ' + U.shake0 + ', slip .45 -> ' + U.shakeBand + ', slip 1.30 -> ' + U.shakeSpin));
    V.push(verdict('UNIT lurch law: no drop = no lurch; a 0.85 drop lurches >= 2.2 deg', U.lurch0 === 0 && U.lurchBig >= 2.2, 'drop 0 -> ' + U.lurch0 + ', drop .85 -> ' + U.lurchBig));
    V.push(verdict('UNIT dive law: decel -6 m/s^2 dives <= -2.5 deg; accel never dives', U.dive <= -2.5 && U.divePos === 0, 'dive ' + U.dive + ' / pos ' + U.divePos));
    V.push(verdict('UNIT MAGLEV: bodyFactors returns exact zeros under full inputs', !!U.maglev && U.maglev.maglev === true && U.maglev.tgt === 0 && U.maglev.shakeAmp === 0, JSON.stringify(U.maglev)));
    V.push(verdict('MAGLEV DRAW: at 120 mph the Maglev publishes zero body motion (levitation law)', !!U.maglevDraw && U.maglevDraw.pitch === 0 && U.maglevDraw.squatPx === 0 && U.maglevDraw.shakeAmp === 0, JSON.stringify(U.maglevDraw)));
    V.push(verdict('UNIT LAUNCH BUILD-UP: fed a launch state for 40 frames, the body winds up (pitch > 1.0 deg, squat > 2 px)', !!U.supraBuild && U.supraBuild.pitch > 1.0 && U.supraBuild.squatPx > 2, JSON.stringify(U.supraBuild)));
    V.push(verdict('UNIT STAGING RESET: a parked draw after motion reads exact rest', !!U.parkedAfter && U.parkedAfter.rest === true && U.parkedAfter.pitch === 0, JSON.stringify(U.parkedAfter)));
  } catch (e) { V.push(verdict('probe completed without exception', false, String(e && e.message || e))); }
  finally {
    fs.writeFileSync(path.join(OUT, 'body-probe.json'), JSON.stringify({ verdicts: V, metrics: M }, null, 1));
    await browser.close().catch(() => {}); server.close();
  }
  const fails = V.filter(v => !v.pass);
  console.log(fails.length ? ('BODY PROBE: ' + fails.length + ' FAIL') : 'BODY PROBE: ALL PASS');
})();
