// cap-k-recheck-v9867: settle the K-gate question with a properly
// driven race (cap9867-lib driveRace shifts through the gears).
// Counts k-full drawImage deltas per gear window and screenshots at
// staging (K must be present) and at gear>=2 at speed (K must be
// absent from the line). The crowd's baked tiles also draw k-full,
// so deltas are measured in steady state per gear, after bakes.
const fs = require('fs'), path = require('path');
const L = require('./cap9867-lib');
const OUT = path.resolve(__dirname, '../proof-v9867');
const PROBE = () => {
  window.__kDraws = 0;
  const orig = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (img) {
    try { if (img && img.src && img.src.indexOf('k-full') >= 0) window.__kDraws++; } catch (e) {}
    return orig.apply(this, arguments);
  };
};
(async () => {
  const server = await L.serve(9876);
  const { browser, page } = await L.launchBrowser();
  page.on('pageerror', e => L.log('PAGEERROR', String(e).slice(0, 140)));
  await page.evaluateOnNewDocument(PROBE);
  await L.setup(page, 9876, '4');
  await L.setPick(page, 'supra', 'z32');
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  // staging: wait for tree phase, sample K draws + screenshot
  let launched = false, taps = 0, lastShift = 0;
  const marks = {};
  const t0 = Date.now();
  let shotStaging = false, shotGear2 = false;
  while (Date.now() - t0 < 60000) {
    const s = await page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state(); return st ? { phase: st.phase, gear: st.pGear, mph: Math.round(st.pMph || 0), greenAt: st.greenAt, k: window.__kDraws } : null; }).catch(() => null);
    if (!s) { await L.sleep(120); continue; }
    if ((s.phase === 'tree1' || s.phase === 'greenwait') && !shotStaging) {
      await L.sleep(700);
      const k0 = await page.evaluate(() => window.__kDraws);
      await L.sleep(600);
      const k1 = await page.evaluate(() => window.__kDraws);
      marks.stagingDelta = k1 - k0;
      await page.screenshot({ path: path.join(OUT, 'k-recheck-staging.png') });
      shotStaging = true;
    }
    if (s.phase === 'burnout' && taps < 8) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); taps++; }
    if (s.phase === 'greenwait' && !launched) {
      launched = true;
      for (let gi = 0; gi < 220; gi++) { const g = await page.evaluate(() => window.__spoolP2.state().greenAt).catch(() => 0); if (g > 0) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); break; } await L.sleep(6); }
    }
    if (s.phase === 'racing') {
      if (Date.now() - lastShift > 650) { lastShift = Date.now(); await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); }
      if (s.gear >= 1 && marks.gear1K == null) {
        const k0 = await page.evaluate(() => window.__kDraws);
        await L.sleep(700);
        const k1 = await page.evaluate(() => window.__kDraws);
        marks.gear1Delta = k1 - k0; marks.gear1At = s.gear;
      }
      if (s.gear >= 2 && !shotGear2) {
        await page.screenshot({ path: path.join(OUT, 'k-recheck-gear2.png') });
        shotGear2 = true; marks.gear2Mph = s.mph;
      }
    }
    if (s.phase === 'done') { marks.done = true; break; }
    await L.sleep(35);
  }
  L.log('K-RECHECK', JSON.stringify(marks));
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
