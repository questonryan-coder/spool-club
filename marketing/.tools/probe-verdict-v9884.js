// probe-verdict-v9884.js — OWNER GATE B frame evidence: canvas-element frames
// through the verdict hold: rolling at the stripe, braking, stopped — with
// wheel theta sampled at each frame (theta must freeze when v reaches 0).
const path = require('path'), fs = require('fs');
const L = require('./cap9867-lib');
const PORT = 9888;
const OUT = path.join(__dirname, '..', 'proof-v9884');
const sleep = L.sleep;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const server = await L.serve(PORT);
  const { browser, page } = await L.launchBrowser();
  const log = [];
  try {
    await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 3 });
    await L.setup(page, PORT, 'quarter');
    await L.setPick(page, 'supra', 'z32');
    await page.evaluate(() => { const c = document.querySelector('#drag-scene canvas'); if (c) c.scrollIntoView({ block: 'center' }); }).catch(() => {});
    await sleep(400);
    const drive = L.driveRace(page, { timeout: 100000 });
    // wait for done
    let doneAt = 0;
    for (let i = 0; i < 200; i++) {
      const ph = await page.evaluate(() => window.__spoolP2.state().phase).catch(() => '');
      if (ph === 'done') { doneAt = Date.now(); break; }
      await sleep(150);
    }
    await drive.catch(() => {});
    const cv = await page.$('#drag-scene canvas');
    const marks = [[400, 'a-rolling'], [3000, 'b-braking'], [6000, 'c-slowing'], [9500, 'd-stopping']];
    for (const [off, tag] of marks) {
      const wait = doneAt + off - Date.now();
      if (wait > 0) await sleep(wait);
      const s = await page.evaluate(() => {
        const wm = window.__wheelMotion || {};
        const st = window.__spoolP2.state();
        return { pMph: +((st.pMph || 0).toFixed(1)), wmMph: wm.mph, parked: !!wm.parked, th: (wm.wheels || []).map(w => w.th), stage: (wm.wheels || []).map(w => w.stage) };
      }).catch(() => ({}));
      log.push({ tag, off, measuredMs: Date.now() - doneAt, ...s });
      console.log(tag, 'measured', Date.now() - doneAt, JSON.stringify(s));
      if (cv) await cv.screenshot({ path: path.join(OUT, 'verdict-' + tag + '.png') }).catch(() => {});
    }
    // then the stop itself: poll for the parked state, take two frames
    // 1.5 s apart — theta must be identical (frozen) across them
    let parkedAt = 0;
    for (let i = 0; i < 40; i++) {
      const pk = await page.evaluate(() => { const wm = window.__wheelMotion || {}; return !!wm.parked && (window.__spoolP2.state().pMph || 0) < 1.5; }).catch(() => false);
      if (pk) { parkedAt = Date.now(); break; }
      await sleep(400);
    }
    console.log('parked reached at measured', parkedAt ? parkedAt - doneAt : -1);
    for (const tag of ['e-stopped', 'f-stopped2']) {
      const s = await page.evaluate(() => {
        const wm = window.__wheelMotion || {};
        const st = window.__spoolP2.state();
        return { pMph: +((st.pMph || 0).toFixed(1)), wmMph: wm.mph, parked: !!wm.parked, th: (wm.wheels || []).map(w => w.th), stage: (wm.wheels || []).map(w => w.stage) };
      }).catch(() => ({}));
      log.push({ tag, measuredMs: Date.now() - doneAt, ...s });
      console.log(tag, 'measured', Date.now() - doneAt, JSON.stringify(s));
      if (cv) await cv.screenshot({ path: path.join(OUT, 'verdict-' + tag + '.png') }).catch(() => {});
      await sleep(1500);
    }
    fs.writeFileSync(path.join(OUT, 'verdict-frames.json'), JSON.stringify(log, null, 1));
  } catch (e) { console.log('ERR', e && e.stack || e); }
  finally { await browser.close().catch(() => {}); server.close(); }
})();
