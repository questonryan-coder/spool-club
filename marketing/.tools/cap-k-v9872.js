// cap-k-v9872.js — v9872 proof captures + MEASURED staging geometry.
// Drives real races on the current build and reads window.__kGeom
// (the renderer's own per-frame geometry record) at each beat:
//   staging (tree1/ready)  — the measured distance table comes from here
//   green +~250 ms         — the throw (pose 'green')
//   green +~1000 ms        — flourish as the cars launch past her
//   mid-race (px ~200 m)   — K out of frame because the CAMERA left her
//                            (drawn:true, postX constant, inFrame:false)
//   after done, re-staged  — line-side frame: K at her post again
// Plus staging frames at phone-portrait and TV sizes.
// Output: marketing/proof-v9872/ (frames + geometry.json).
const fs = require('fs'), path = require('path');
const L = require('./cap9867-lib');
const OUT = path.resolve(__dirname, '../proof-v9872');
fs.mkdirSync(OUT, { recursive: true });
const log = (...a) => { const line = a.join(' '); console.log(line); try { fs.appendFileSync(path.join(OUT, 'capture-log.txt'), line + '\n'); } catch (e) {} };
const GEOM = () => {
  const kg = window.__kGeom, st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
  const cv = document.getElementById('drag-canvas');
  return { kg: kg || null, phase: st ? st.phase : null, pX: st ? st.pX : null, greenAt: st ? st.greenAt : 0,
    pose: window.__kPose || null, cvW: cv ? cv.width : 0, cvH: cv ? cv.height : 0 };
};
const results = {};
async function shot(page, name) { await page.screenshot({ path: path.join(OUT, name) }); log('SHOT', name); }
async function canvasShot(page, name) {
  const el = await page.$('#drag-canvas');
  await el.screenshot({ path: path.join(OUT, name) }); log('CANVAS SHOT', name);
}
async function waitPhase(page, want, timeout) {
  const t0 = Date.now();
  while (Date.now() - t0 < (timeout || 30000)) {
    const s = await page.evaluate(GEOM).catch(() => null);
    if (s && s.phase === want) return s;
    await L.sleep(40);
  }
  return null;
}
(async () => {
  const server = await L.serve(9877);
  const { browser, page } = await L.launchBrowser();
  page.on('pageerror', e => log('PAGEERROR', String(e).slice(0, 160)));
  await L.setup(page, 9877, '4');
  await L.setPick(page, 'supra', 'z32');

  // ---- RUN A: full race at 1280x720 DSF2 ----
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  // staging beats: tap through burnout like the harness does
  let taps = 0;
  const t0 = Date.now();
  let staging = null, thrown = null, flourish = null, midrace = null;
  let launched = false;
  while (Date.now() - t0 < 90000) {
    const s = await page.evaluate(GEOM).catch(() => null);
    if (!s) { await L.sleep(60); continue; }
    if (s.phase === 'burnout' && taps < 8) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); taps++; }
    if (s.phase === 'tree1' && !staging) {
      staging = s;
      results.staging = s.kg;
      await shot(page, 'staging-full.png');
      await canvasShot(page, 'staging-canvas.png');
      log('STAGING GEOM', JSON.stringify(s.kg));
    }
    if (s.phase === 'greenwait' && !launched) {
      launched = true;
      for (let gi = 0; gi < 220; gi++) { const g = await page.evaluate(() => window.__spoolP2.state().greenAt).catch(() => 0); if (g > 0) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); break; } await L.sleep(6); }
    }
    if (!thrown && s.greenAt > 0 && s.pose === 'green') {
      thrown = s; results.throw = s.kg;
      await shot(page, 'throw-green.png');
      log('THROW GEOM', JSON.stringify(s.kg));
    }
    if (thrown && !flourish && s.pose === 'flourish') {
      flourish = s; results.flourish = s.kg;
      await shot(page, 'launch-flourish.png');
      log('FLOURISH GEOM', JSON.stringify(s.kg));
    }
    if (!midrace && s.phase === 'racing' && s.pX > 180) {
      midrace = s; results.midrace = s.kg;
      await shot(page, 'midrace-camera-left-her.png');
      log('MIDRACE GEOM', JSON.stringify(s.kg));
    }
    if (s.phase === 'racing') { /* shift cadence */
      if (!waitPhase._ls || Date.now() - waitPhase._ls > 650) { waitPhase._ls = Date.now(); await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); }
    }
    if (s.phase === 'done') { results.done = s.kg; log('DONE GEOM', JSON.stringify(s.kg)); break; }
    await L.sleep(30);
  }
  // ---- line-side frame after the cars are gone: re-stage a fresh race ----
  await L.sleep(1200);
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
  const restage = await waitPhase(page, 'burnout', 20000) || await waitPhase(page, 'idle', 5000);
  if (restage) {
    await L.sleep(500);
    const s2 = await page.evaluate(GEOM).catch(() => null);
    results.restaged = s2 ? s2.kg : null;
    await shot(page, 'line-side-after-cars-gone.png');
    log('RESTAGED GEOM', JSON.stringify(s2 && s2.kg));
  }
  // ---- RUN B: phone portrait staging ----
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await L.sleep(800);
  const sp = await page.evaluate(GEOM).catch(() => null);
  results.phone = sp ? sp.kg : null;
  await shot(page, 'staging-phone.png');
  log('PHONE GEOM', JSON.stringify(sp && sp.kg));
  // ---- RUN C: TV 1920x1080 staging ----
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 2 });
  await L.sleep(800);
  const st2 = await page.evaluate(GEOM).catch(() => null);
  results.tv = st2 ? st2.kg : null;
  await shot(page, 'staging-tv.png');
  log('TV GEOM', JSON.stringify(st2 && st2.kg));

  fs.writeFileSync(path.join(OUT, 'geometry.json'), JSON.stringify(results, null, 1));
  log('CAPTURE DONE');
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
