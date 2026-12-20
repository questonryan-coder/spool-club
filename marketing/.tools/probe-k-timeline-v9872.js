// probe-k-timeline-v9872.js — log every pose/phase change through one race.
const path = require('path');
const L = require('./cap9867-lib');
const SNAP = () => {
  const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
  return { phase: st ? st.phase : null, pose: window.__kPose || null, greenAt: st ? st.greenAt : 0, now: performance.now() };
};
(async () => {
  const server = await L.serve(9879);
  const { browser, page } = await L.launchBrowser();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 140)));
  await L.setup(page, 9879, '4');
  await L.setPick(page, 'supra', 'z32');
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  const t0 = Date.now(); let taps = 0, launched = false, lastShift = 0, lastKey = '';
  while (Date.now() - t0 < 60000) {
    const s = await page.evaluate(SNAP).catch(() => null);
    if (!s) { await L.sleep(20); continue; }
    const key = s.phase + '|' + s.pose;
    if (key !== lastKey) { console.log(((Date.now() - t0) / 1000).toFixed(2) + 's', 'phase=' + s.phase, 'pose=' + s.pose, 'greenAt=' + (s.greenAt ? Math.round(s.now - s.greenAt) + 'ms ago' : 0)); lastKey = key; }
    if (s.phase === 'burnout' && taps < 8) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); taps++; }
    if (s.phase === 'greenwait' && !launched) {
      launched = true;
      for (let gi = 0; gi < 300; gi++) { const g = await page.evaluate(() => window.__spoolP2.state().greenAt).catch(() => 0); if (g > 0) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); break; } await L.sleep(5); }
    }
    if (s.phase === 'racing' && Date.now() - lastShift > 650) { lastShift = Date.now(); await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); }
    if (s.phase === 'done') break;
    await L.sleep(20);
  }
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
