// probe-motion-v9882.js — silent motion proof for Mechanical Truth
// phase 1: page screenshots at ~10 fps across one full supra launch
// (staging -> burnout -> launch burst -> top end), assembled with
// ffmpeg into wheel-motion-proof-v9882-SILENT.mp4 in proof-v9882/.
// The file is a MOTION proof only — it has no audio track by design.
const path = require('path'), fs = require('fs');
const L = require('./cap9867-lib');
const OUT = path.resolve(__dirname, '../proof-v9882');
const FRAMES = '/tmp/wm9882-frames';
const PORT = 9893;
const sleep = L.sleep;
(async () => {
  fs.rmSync(FRAMES, { recursive: true, force: true }); fs.mkdirSync(FRAMES, { recursive: true });
  const server = await L.serve(PORT);
  const { browser, page } = await L.launchBrowser();
  try {
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await L.setup(page, PORT, 'quarter');
    await L.setPick(page, 'supra', 'r34');
    let n = 0, shooting = false, doneAt = 0;
    const t0 = Date.now();
    await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
    let taps = 0, launched = false, lastShift = 0;
    while (Date.now() - t0 < 60000) {
      const s = await page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null; return st ? { phase: st.phase, pMph: st.pMph, greenAt: st.greenAt } : null; }).catch(() => null);
      if (!s) break;
      if (s.phase === 'burnout' && taps < 8) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); taps++; }
      if (s.phase === 'greenwait' && !launched) {
        launched = true;
        for (let gi = 0; gi < 220; gi++) { const g = await page.evaluate(() => (window.__spoolP2.state() || {}).greenAt || 0).catch(() => 0); if (g > 0) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); break; } await sleep(6); }
        shooting = true;
      }
      if (s.phase === 'racing' && Date.now() - lastShift > 650) { lastShift = Date.now(); await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); }
      if (shooting && n < 90) { await page.screenshot({ path: path.join(FRAMES, 'f' + String(n).padStart(3, '0') + '.png') }).catch(() => {}); n++; }
      if (s.phase === 'done') { if (!doneAt) doneAt = Date.now(); if (Date.now() - doneAt > 700) break; }
      await sleep(30);
    }
    console.log('frames captured:', n);
  } finally {
    await browser.close().catch(() => {});
    server.close();
  }
})();
