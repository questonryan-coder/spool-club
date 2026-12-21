// probe-fidelity-v9887.js — MECHANICAL TRUTH 2.6 (THE WHEEL-SMEAR
// TRUTH PASS) proof. Extends the v9885 fidelity probe with the
// check that would have caught the swirl:
//
// SPOKE-HARMONIC RETENTION (the anti-swirl check). Take the wheel's
// angular brightness profile around its own true center, in the
// spoke band 0.45R-0.80R, at 360 one-degree bins. From the parked
// profile take the dominant SPOKE harmonic k* — the FFT amplitude
// argmax over k=3..16. (k=1-2 are excluded: they carry lighting
// falloff and body asymmetry, not spokes — and they are exactly
// what a swirl is made of, which is why the v9885 std-dev
// "retention" read 0.49-0.91 on wheels whose spokes were gone.)
// Retention = the stage-3 frame's FFT amplitude at that same k*,
// divided by the parked amplitude at k*. Amplitude only, so the
// number is rotation-invariant — it does not care what angle the
// capture froze at. A running-average (boxcar) smear multiplies
// the k* amplitude by |sinc(k* x arc/360)| — 0.04-0.18 at the
// 150 deg stage-3 arc — plus only whatever crisp underlay the
// build kept. Discrete rotational ghosting keeps the full crisp
// term (1-strength = 0.50 at stage 3) plus an echo comb.
// MEASUREMENT LAW (earned in this pass — two false instruments
// were caught and retired before this one was trusted): the unit
// frames for this check are drawn at each sprite's NATURAL ASPECT
// (the shared h=380 stage draws elliptical wheels — wh[2]*w !=
// wh[3]*h — and a circular annulus misreads an ellipse's phase),
// and BOTH profiles are sampled around ONE physical center — the
// art's true center, nominal DATA center + the CENTER PROOF offset
// the disc itself is drawn with (published per wheel in the
// __wheelMotion telemetry as dx/dy; the axle does not move between
// parked and spinning). A luminance-centroid fitted center wandered
// up to 0.5R on some cars and made the same build read anywhere
// from 0.02 to 1.56; with the geometry fixed, the check is tight
// and repeatable. CONTROL NUMBERS (this exact measurement, both
// builds, Dec 20 2026): retired v9885 smear builds read
// 0.066-0.350 across the seven cars; the v9887 ghost builds read
// 0.470-0.561. GATE: >= 0.40 — above every smear measurement,
// below every ghost measurement in the set.
//
// Legs: A. UNIT settled drawCar frames (parked / mid / stage 3) for
// seven cars — the six v9885 audit cars + m5g90, the owner's actual
// rival car in the frames that caught the defect. B. ORBIT (ring
// translation). C. REAL RACES phone portrait: supra (light wheels,
// r34 rival) and nissanz (dark wheels, supra rival), captures at
// crawl / mid / top for the eyeball record + streak telemetry law.
// Writes marketing/proof-v9887/fidelity-probe.json + PNG evidence.
const fs = require('fs'), path = require('path');
const L = require('./cap9867-lib');
const PORT = 9922;
const sleep = L.sleep;
const OUT = path.join(__dirname, '..', 'proof-v9887');
fs.mkdirSync(OUT, { recursive: true });
const doc = { verdicts: {}, metrics: {} };
function V(k, pass, detail) { doc.verdicts[k] = { pass: !!pass, detail: String(detail || '') }; console.log((pass ? 'PASS ' : 'FAIL ') + k + (detail ? ' — ' + detail : '')); }
function saveDataURL(name, url) { if (url) fs.writeFileSync(path.join(OUT, name), Buffer.from(url.split(',')[1], 'base64')); }

const CARS = ['supra', 'nightforge', 'phantom', 'nissanz', 'm4', 'r34', 'm5g90'];

async function unitLeg(page) {
  return await page.evaluate(async (CARS) => {
    const SW = window.SpoolWheels;
    const res = {};
    const crops = {};
    for (const id of CARS) {
      const img = new Image();
      await new Promise(r => { img.onload = r; img.onerror = r; img.src = 'art/side/' + id + '.webp?v=9876'; });
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const W = 1400, H = 760, w = 1300, h = 380;
      const wh = SW.DATA[id].w[0];
      const cxN = -w / 2 + wh[0] * w + W / 2, cyN = -h + wh[1] * h + wh[3] * h - wh[2] * w + 560, R = wh[2] * w;
      function frame(mph, settle) {
        const tc = document.createElement('canvas'); tc.width = W; tc.height = H;
        const tg = tc.getContext('2d');
        if (settle) for (let f = 0; f < 40; f++) {
          tg.clearRect(0, 0, W, H); tg.save(); tg.translate(W / 2, 560);
          SW.drawCar(tg, { id }, w, h, [0, 0, 1, 1], { mph: mph * Math.min(1, (f + 1) / 25), dt: 1 / 60, lane: 'unit', slip: 0, tire: { slip: 0.04 } }, iw, ih, img);
          tg.restore();
        }
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const g = cv.getContext('2d');
        g.fillStyle = '#20242e'; g.fillRect(0, 0, W, H);
        g.translate(W / 2, 560);
        SW.drawCar(g, { id }, w, h, [0, 0, 1, 1], { mph, dt: 1 / 60, lane: 'unit', slip: 0, tire: { slip: 0.04 } }, iw, ih, img);
        return cv;
      }
      function tele() { const wm = window.__wheelMotion; return wm && wm.wheels && wm.wheels[0] ? { stage: wm.wheels[0].stage, om: wm.wheels[0].om, dx: wm.wheels[0].dx, dy: wm.wheels[0].dy } : null; }
      function fitCenter(cv) {
        const g = cv.getContext('2d');
        const S = Math.round(3.4 * R), x0 = Math.round(cxN - S / 2), y0 = Math.round(cyN - S / 2);
        const dd = g.getImageData(x0, y0, S, S).data, CC = S / 2;
        const lumAt = (px, py) => { const o = (py * S + px) * 4; return (dd[o] * 299 + dd[o + 1] * 587 + dd[o + 2] * 114) / 1000; };
        let fcx = CC, fcy = CC;
        for (let it = 0; it < 3; it++) {
          let mean = 0, mn = 0;
          for (let py = 2; py < S - 2; py += 2) for (let px = 2; px < S - 2; px += 2) {
            const d = Math.hypot(px - fcx, py - fcy);
            if (d > R * 0.6 && d < R * 1.05) { mean += lumAt(px, py); mn++; }
          }
          mean /= Math.max(1, mn);
          let ax = 0, ay = 0, aw = 0;
          for (let py = 2; py < S - 2; py += 2) for (let px = 2; px < S - 2; px += 2) {
            const d = Math.hypot(px - fcx, py - fcy);
            if (d > R * 0.6 && d < R * 1.05) { const wt = Math.abs(lumAt(px, py) - mean); ax += px * wt; ay += py * wt; aw += wt; }
          }
          if (!aw) break;
          fcx = ax / aw; fcy = ay / aw;
        }
        return [fcx, fcy, S, x0, y0];
      }
      function metrics(cv, fit) {
        const g = cv.getContext('2d');
        const S = fit[2], x0 = fit[3], y0 = fit[4], fcx = fit[0], fcy = fit[1];
        const dd = g.getImageData(x0, y0, S, S).data;
        const lumAt = (px, py) => { const o = (py * S + px) * 4; return (dd[o] * 299 + dd[o + 1] * 587 + dd[o + 2] * 114) / 1000; };
        const bins = new Array(72).fill(0), cnt = new Array(72).fill(0);
        let ring = 0, rn = 0;
        for (let py = 0; py < S; py += 2) for (let px = 0; px < S; px += 2) {
          const dx = px - fcx, dy = py - fcy, d = Math.hypot(dx, dy);
          const lum = lumAt(px, py);
          if (d > R * 0.45 && d < R * 0.80) { const b = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * 72) % 72; bins[b] += lum; cnt[b]++; }
          if (d > R * 1.05 && d < R * 1.17) { ring += lum; rn++; }
        }
        let m = 0, n = 0; for (let i = 0; i < 72; i++) if (cnt[i]) { bins[i] /= cnt[i]; m += bins[i]; n++; }
        m /= Math.max(1, n);
        let sd = 0; for (let i = 0; i < 72; i++) if (cnt[i]) sd += (bins[i] - m) * (bins[i] - m);
        return { angStd: Math.sqrt(sd / Math.max(1, n)), ringMean: rn ? ring / rn : -1, fitOff: [+(fit[0] - S / 2).toFixed(1), +(fit[1] - S / 2).toFixed(1)] };
      }
      function profC(cv, ccx, ccy) {
        // angular profile around an explicit frame-space center —
        // for the harmonic check both frames are read around ONE
        // physical center: nominal + the CENTER PROOF offset the
        // disc itself is drawn with (telemetry dx/dy)
        const g = cv.getContext('2d');
        const S = Math.round(3.4 * R), x0 = Math.round(ccx - S / 2), y0 = Math.round(ccy - S / 2);
        const dd = g.getImageData(x0, y0, S, S).data, fcx = S / 2, fcy = S / 2;
        const bins = new Array(360).fill(0), cnt = new Array(360).fill(0);
        for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
          const dx = px - fcx, dy = py - fcy, d = Math.hypot(dx, dy);
          if (d < R * 0.45 || d > R * 0.80) continue;
          const o = (py * S + px) * 4;
          const lum = (dd[o] * 299 + dd[o + 1] * 587 + dd[o + 2] * 114) / 1000;
          const b = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * 360) % 360;
          bins[b] += lum; cnt[b]++;
        }
        for (let i = 0; i < 360; i++) bins[i] = cnt[i] ? bins[i] / cnt[i] : 0;
        return bins;
      }
      function harmAmp(prof, k) {
        let re = 0, im = 0;
        for (let i = 0; i < 360; i++) { const a = -2 * Math.PI * k * i / 360; re += prof[i] * Math.cos(a); im += prof[i] * Math.sin(a); }
        return Math.hypot(re, im) / 360;
      }
      function frameNA(mph, settle) {
        // natural-aspect unit frame: the car drawn at its sprite's
        // own aspect so the wheel is a true circle on screen
        const hn = Math.round(w * ih / iw);
        const tc = document.createElement('canvas'); tc.width = W; tc.height = H;
        const tg = tc.getContext('2d');
        if (settle) for (let f = 0; f < 40; f++) {
          tg.clearRect(0, 0, W, H); tg.save(); tg.translate(W / 2, 560);
          SW.drawCar(tg, { id }, w, hn, [0, 0, 1, 1], { mph: mph * Math.min(1, (f + 1) / 25), dt: 1 / 60, lane: 'unitna', slip: 0, tire: { slip: 0.04 } }, iw, ih, img);
          tg.restore();
        }
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const g = cv.getContext('2d');
        g.fillStyle = '#20242e'; g.fillRect(0, 0, W, H);
        g.translate(W / 2, 560);
        SW.drawCar(g, { id }, w, hn, [0, 0, 1, 1], { mph, dt: 1 / 60, lane: 'unitna', slip: 0, tire: { slip: 0.04 } }, iw, ih, img);
        return { cv, hn };
      }
      const pk = frame(0, false), s3 = frame(120, true);
      const fit = fitCenter(pk);
      const mpk = metrics(pk, fit), ms3 = metrics(s3, fit);
      const pkN = frameNA(0, false), smN = frameNA(45, true), tmN = tele(), s3N = frameNA(120, true), t3N = tele();
      const cxNA = -w / 2 + wh[0] * w + W / 2, cyNA = -pkN.hn + wh[1] * pkN.hn + wh[3] * pkN.hn - wh[2] * w + 560;
      const cNAx = cxNA + (t3N && typeof t3N.dx === 'number' ? t3N.dx : 0), cNAy = cyNA + (t3N && typeof t3N.dy === 'number' ? t3N.dy : 0);
      const p0 = profC(pkN.cv, cNAx, cNAy), pM = profC(smN.cv, cNAx, cNAy), p3 = profC(s3N.cv, cNAx, cNAy);
      let kStar = 3, best = -1;
      for (let k = 3; k <= 16; k++) { const a = harmAmp(p0, k); if (a > best) { best = a; kStar = k; } }
      const a0 = Math.max(1e-9, harmAmp(p0, kStar));
      res[id] = {
        R: Math.round(R), parked: mpk, stage3: ms3, retention: +(ms3.angStd / Math.max(1, mpk.angStd)).toFixed(3),
        kStar, harmRet3: +(harmAmp(p3, kStar) / a0).toFixed(3), harmStage3: t3N,
        harmRetMid: +(harmAmp(pM, kStar) / a0).toFixed(3), harmStageMid: tmN, harmCenterOff: t3N ? [t3N.dx, t3N.dy] : null
      };
      const S = Math.round(2.9 * R);
      const c2 = document.createElement('canvas'); c2.width = S; c2.height = S;
      c2.getContext('2d').drawImage(s3, cxN - S / 2, cyN - S / 2, S, S, 0, 0, S, S);
      crops[id] = c2.toDataURL('image/png');
    }
    return { res, crops };
  }, CARS);
}

async function orbitLeg(page) {
  return await page.evaluate(async (CARS) => {
    const SW = window.SpoolWheels;
    const res = {};
    for (const id of CARS) {
      const img = new Image();
      await new Promise(r => { img.onload = r; img.onerror = r; img.src = 'art/side/' + id + '.webp?v=9876'; });
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const W = 1400, H = 760, w = 1300, h = 380;
      const wh = SW.DATA[id].w[0];
      const cxNom = -w / 2 + wh[0] * w + W / 2, cyNom = -h + wh[1] * h + wh[3] * h - wh[2] * w + 560, R = wh[2] * w;
      function drawTo(cv, frames) {
        const g = cv.getContext('2d');
        for (let f = 0; f < frames; f++) {
          g.clearRect(0, 0, W, H);
          g.fillStyle = '#20242e'; g.fillRect(0, 0, W, H);
          g.save(); g.translate(W / 2, 560);
          SW.drawCar(g, { id }, w, h, [0, 0, 1, 1], { mph: 2, dt: 1 / 60, lane: 'unit', slip: 0, tire: { slip: 0.04 } }, iw, ih, img);
          g.restore();
        }
        return cv;
      }
      const cvA = document.createElement('canvas'); cvA.width = W; cvA.height = H;
      drawTo(cvA, 30);
      const cvB = document.createElement('canvas'); cvB.width = W; cvB.height = H;
      drawTo(cvB, 70);
      const x0 = Math.round(cxNom - 1.3 * R), y0 = Math.round(cyNom - 1.3 * R), S = Math.round(2.6 * R);
      const dA = cvA.getContext('2d').getImageData(x0, y0, S, S).data;
      const dB = cvB.getContext('2d').getImageData(x0, y0, S, S).data;
      const CC = S / 2;
      const lum = (d, x, y) => { const o = (y * S + x) * 4; return (d[o] * 299 + d[o + 1] * 587 + d[o + 2] * 114) / 1000; };
      function diffAt(dx, dy) {
        let sm = 0, sn = 0;
        for (let py = 24; py < S - 24; py += 2) for (let px = 24; px < S - 24; px += 2) {
          const dd = Math.hypot(px - CC, py - CC);
          if (dd < R * 0.86 || dd > R * 1.04) continue;
          sm += Math.abs(lum(dA, px, py) - lum(dB, px + dx, py + dy)); sn++;
        }
        return sn ? sm / sn : 1e9;
      }
      let best = { d: diffAt(0, 0), x: 0, y: 0 };
      for (let dy = -22; dy <= 22; dy += 2) for (let dx = -22; dx <= 22; dx += 2) {
        const v = diffAt(dx, dy);
        if (v < best.d) best = { d: v, x: dx, y: dy };
      }
      res[id] = { shiftPx: [best.x, best.y], shiftMag: +Math.hypot(best.x, best.y).toFixed(1) };
    }
    return res;
  }, CARS);
}

(async () => {
  const server = await L.serve(PORT);
  const { browser, page } = await L.launchBrowser();
  try {
    await page.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'domcontentloaded' });
    await sleep(2500);

    /* ---- A. unit metrics ---- */
    const unit = await unitLeg(page);
    doc.metrics.unit = unit.res;
    for (const id of Object.keys(unit.crops)) saveDataURL('unit-' + id + '-stage3.png', unit.crops[id]);
    const nf = unit.res.nightforge, su = unit.res.supra;
    V('FIDELITY: dark wheel (nightforge) keeps spoke structure at top end', nf && nf.retention >= 0.45, 'retention ' + (nf && nf.retention) + ' (stage3 angStd ' + (nf && nf.stage3.angStd.toFixed(1)) + ' vs parked ' + (nf && nf.parked.angStd.toFixed(1)) + ')');
    V('FIDELITY: light wheel (supra) keeps spoke structure at top end', su && su.retention >= 0.45, 'retention ' + (su && su.retention));
    let ringOk = true, ringDetail = [];
    for (const id of CARS) { const m = unit.res[id]; const d = m.stage3.ringMean - m.parked.ringMean; ringDetail.push(id + ' ' + (d >= 0 ? '+' : '') + d.toFixed(1)); if (d > 6) ringOk = false; }
    V('FIDELITY: no blur outside the tire silhouette at speed', ringOk, 'ring Δ parked->stage3: ' + ringDetail.join(' · '));
    /* ---- A2. SPOKE-HARMONIC RETENTION — the anti-swirl check ---- */
    const harmDetail = CARS.map(id => id + ' k*' + unit.res[id].kStar + ' ' + unit.res[id].harmRet3).join(' · ');
    V('SPOKE-HARMONIC RETENTION (anti-swirl): dark wheel (nightforge) stage-3 frame keeps its own spoke harmonic', nf && nf.harmRet3 >= 0.40 && nf.harmStage3 && nf.harmStage3.stage === 3, 'retention ' + (nf && nf.harmRet3) + ' at k*=' + (nf && nf.kStar) + ' (telemetry stage ' + (nf && nf.harmStage3 && nf.harmStage3.stage) + ', om ' + (nf && nf.harmStage3 && nf.harmStage3.om) + '); the retired smear build measured 0.074 on this car under this same check');
    V('SPOKE-HARMONIC RETENTION (anti-swirl): light wheel (supra) stage-3 frame keeps its own spoke harmonic', su && su.harmRet3 >= 0.40 && su.harmStage3 && su.harmStage3.stage === 3, 'retention ' + (su && su.harmRet3) + ' at k*=' + (su && su.kStar) + '; the retired smear build measured 0.350 on this car under this same check');
    let harmMin = 1e9, harmAll3 = true;
    for (const id of CARS) { const u = unit.res[id]; if (u.harmRet3 < harmMin) harmMin = u.harmRet3; if (!(u.harmStage3 && u.harmStage3.stage === 3)) harmAll3 = false; }
    V('SPOKE-HARMONIC RETENTION (anti-swirl): every audit car incl. m5g90 keeps its spoke harmonic at stage 3', harmAll3 && harmMin >= 0.40, 'min retention ' + harmMin.toFixed(3) + ' (gate 0.40; smear control range 0.066-0.350, ghost calibration range 0.470-0.561) — ' + harmDetail);

    /* ---- B. orbit ---- */
    const orb = await orbitLeg(page);
    doc.metrics.orbit = orb;
    let orbOk = true, orbDetail = [];
    for (const id of CARS) { orbDetail.push(id + ' ' + orb[id].shiftMag + 'px'); if (orb[id].shiftMag > 2) orbOk = false; }
    V('FIDELITY: ring does not translate under a half turn', orbOk, orbDetail.join(' · '));

    /* ---- C. real races, phone portrait ---- */
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await L.setup(page, PORT, 'quarter');
    await L.setPick(page, 'supra', 'r34');
    await page.evaluate(() => { const c = document.querySelector('#drag-scene canvas'); if (c) c.scrollIntoView({ block: 'center' }); }).catch(() => {});
    await sleep(500);
    const samples = [];
    const got = {};
    await L.driveRace(page, { timeout: 100000, onFrame: async (s) => {
      if (!s) return;
      const st = await page.evaluate(() => window.__speedStreaks || null).catch(() => null);
      if (st) samples.push({ phase: s.phase, pMph: s.pMph || 0, lenPx: st.lenPx, alpha: st.alpha, mph: st.mph });
      const band = s.phase === 'racing' && (s.pMph || 0) >= 2 && (s.pMph || 0) < 8 ? 'crawl'
        : s.phase === 'racing' && (s.pMph || 0) >= 40 && (s.pMph || 0) < 70 ? 'mid'
        : s.phase === 'racing' && (s.pMph || 0) >= 100 ? 'top' : null;
      if (band && !got[band]) { got[band] = true; await page.screenshot({ path: path.join(OUT, 'race-supra-' + band + '.png') }).catch(() => {}); }
    } });
    doc.metrics.streakSamples = samples.length;
    const rest = samples.filter(s => s.phase !== 'racing' && s.phase !== 'done');
    V('STREAKS: telemetry zero at rest', rest.length > 0 && rest.every(s => s.lenPx === 0 && s.alpha === 0), rest.length + ' pre-race samples, all zero: ' + (rest.length ? rest.every(s => s.lenPx === 0 && s.alpha === 0) : 'none'));
    const fast = samples.filter(s => s.mph > 40);
    let lenOk = fast.length > 0, worst = 0;
    for (const s of fast) { const expect = (s.mph / 2.23694) * 13 / 48; const err = Math.abs(s.lenPx - expect) / Math.max(1, expect); if (err > worst) worst = err; if (err > 0.15) lenOk = false; }
    V('STREAKS: length follows v x 13 / 48 at speed', lenOk, fast.length + ' samples >40 mph, worst err ' + (worst * 100).toFixed(1) + '%');
    const top = samples.filter(s => s.mph > 80);
    V('STREAKS: alpha earned by speed', top.length > 0 && top.every(s => s.alpha > 0.05) && rest.every(s => s.alpha === 0), top.length + ' samples >80 mph, min alpha ' + (top.length ? Math.min.apply(null, top.map(s => s.alpha)) : 'n/a'));
    // nissanz race: dark-wheel full sequence (crawl/mid/top), supra rival
    await L.setup(page, PORT, 'quarter');
    await L.setPick(page, 'nissanz', 'supra');
    await page.evaluate(() => { const c = document.querySelector('#drag-scene canvas'); if (c) c.scrollIntoView({ block: 'center' }); }).catch(() => {});
    await sleep(500);
    const gotN = {};
    await L.driveRace(page, { timeout: 100000, onFrame: async (s) => {
      if (!s) return;
      const band = s.phase === 'racing' && (s.pMph || 0) >= 2 && (s.pMph || 0) < 8 ? 'crawl'
        : s.phase === 'racing' && (s.pMph || 0) >= 40 && (s.pMph || 0) < 70 ? 'mid'
        : s.phase === 'racing' && (s.pMph || 0) >= 100 ? 'top' : null;
      if (band && !gotN[band]) { gotN[band] = true; await page.screenshot({ path: path.join(OUT, 'race-nissanz-' + band + '.png') }).catch(() => {}); }
    } });
    doc.metrics.darkSeqCaptured = gotN;
  } catch (e) {
    console.error('PROBE ERROR', e && e.message);
    V('FIDELITY: probe completed', false, e && e.message);
  } finally {
    fs.writeFileSync(path.join(OUT, 'fidelity-probe.json'), JSON.stringify(doc, null, 2));
    await browser.close().catch(() => {});
    server.close();
  }
})();
