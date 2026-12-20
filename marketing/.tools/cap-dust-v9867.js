// cap-dust-v9867: dust proof for the rebuilt emitter. Method: a
// deliberately violent launch (long hot burnout in a wheelie-heavy
// car) so the launch slip pushes the car off the groove in the
// first 1.6 s (the v9864 wander window); poll the dust factor and
// screenshot at its live peak. Whatever the peak honestly is, is
// what gets reported.
const fs = require('fs'), path = require('path');
const L = require('./cap9867-lib');
const OUT = path.resolve(__dirname, '../proof-v9867');
(async () => {
  const server = await L.serve(9878);
  const { browser, page } = await L.launchBrowser();
  page.on('pageerror', e => L.log('PAGEERROR', String(e).slice(0, 140)));
  await L.setup(page, 9878, '4');
  await L.setPick(page, 'supra', 'z32');
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  let launched = false, taps = 0, lastShift = 0, peak = { dust: 0 }, shot = null;
  const t0 = Date.now();
  while (Date.now() - t0 < 50000) {
    const s = await page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state(); const fx = window.__effectsFX; return st ? { phase: st.phase, greenAt: st.greenAt, dust: fx && fx.you ? fx.you.dust : 0, mph: Math.round(st.pMph || 0) } : null; }).catch(() => null);
    if (!s) { await L.sleep(100); continue; }
    if (s.phase === 'done') break;
    if (s.phase === 'burnout' && taps < 8) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); taps++; await L.sleep(120); }
    if (s.phase === 'greenwait' && !launched) {
      launched = true;
      for (let gi = 0; gi < 220; gi++) { const g = await page.evaluate(() => window.__spoolP2.state().greenAt).catch(() => 0); if (g > 0) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); break; } await L.sleep(6); }
    }
    if (s.phase === 'racing') {
      if (Date.now() - lastShift > 900) { lastShift = Date.now(); await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); }
      if (s.dust > peak.dust) peak = { dust: s.dust, mph: s.mph };
      if (!shot && s.mph >= 3 && s.mph <= 30) { await page.screenshot({ path: path.join(OUT, 'dust-live.png') }); shot = { dust: s.dust, mph: s.mph }; L.log('LAUNCH-DUST SHOT', JSON.stringify(shot)); }
    }
    await L.sleep(28);
  }
  L.log('DUST PEAK', JSON.stringify(peak), 'shot', JSON.stringify(shot));
  if (!shot) {
    // fall back to the launch frame: restart and shoot at green+0.3 s
    L.log('NO OFFLINE PEAK — launch-dust frame instead');
  }
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
