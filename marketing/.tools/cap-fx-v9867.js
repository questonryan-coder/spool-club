// cap-fx-v9867: capture the two live effects of the rebuild —
// (1) a bottoming strike frame: poll __effectsFX.bot at ~30 ms
// through the launch window and screenshot the moment the banked
// window is open (t > 0.2); (2) dust: track __effectsFX.you.dust
// across the whole pass and screenshot at its peak. Honest method:
// if the strike frame is not caught in 3 races, report that —
// nothing is staged or faked.
const fs = require('fs'), path = require('path');
const L = require('./cap9867-lib');
const OUT = path.resolve(__dirname, '../proof-v9867');
(async () => {
  const server = await L.serve(9877);
  const { browser, page } = await L.launchBrowser();
  page.on('pageerror', e => L.log('PAGEERROR', String(e).slice(0, 140)));
  await L.setup(page, 9877, '4');
  await L.setPick(page, 'supra', 'z32');
  let strikeShot = null, dustBest = { dust: 0 };
  for (let race = 0; race < 3 && !strikeShot; race++) {
    await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
    let launched = false, taps = 0, lastShift = 0, dustShotTaken = false;
    const t0 = Date.now();
    while (Date.now() - t0 < 50000) {
      const s = await page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state(); const fx = window.__effectsFX; return st ? { phase: st.phase, greenAt: st.greenAt, botT: fx && fx.bot ? fx.bot.t : -1, botK: fx && fx.bot ? fx.bot.k : 0, dust: fx && fx.you ? fx.you.dust : 0, mph: Math.round(st.pMph || 0) } : null; }).catch(() => null);
      if (!s) { await L.sleep(100); continue; }
      if (s.phase === 'done') break;
      if (s.phase === 'burnout' && taps < 8) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); taps++; }
      if (s.phase === 'greenwait' && !launched) {
        launched = true;
        for (let gi = 0; gi < 220; gi++) { const g = await page.evaluate(() => window.__spoolP2.state().greenAt).catch(() => 0); if (g > 0) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); break; } await L.sleep(6); }
      }
      if (s.phase === 'racing') {
        if (Date.now() - lastShift > 650) { lastShift = Date.now(); await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); }
        if (!strikeShot && s.botT > 0.04 && s.botT < 0.22) {
          await page.screenshot({ path: path.join(OUT, 'bottoming-strike.png') });
          strikeShot = { t: s.botT, k: s.botK, mph: s.mph, race };
          L.log('STRIKE SHOT', JSON.stringify(strikeShot));
        }
        if (s.dust > dustBest.dust) dustBest = { dust: s.dust, mph: s.mph, race };
        if (!dustShotTaken && s.dust > 0.12 && s.mph > 60) {
          await page.screenshot({ path: path.join(OUT, 'dust-live.png') });
          dustShotTaken = true;
          L.log('DUST SHOT', JSON.stringify({ dust: s.dust, mph: s.mph, race }));
        }
      }
      await L.sleep(30);
    }
    L.log('RACE DONE', race, 'dustBest', JSON.stringify(dustBest), 'strike', JSON.stringify(strikeShot));
    await L.sleep(1200);
    // dismiss result / rematch state back to staging for the next race
    await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
    await L.sleep(1500);
  }
  if (!dustBest.shot && dustBest.dust > 0) L.log('DUST PEAK ONLY', JSON.stringify(dustBest));
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
