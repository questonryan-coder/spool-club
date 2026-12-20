// cap-k-throw-v9872.js — v2: capture the fast beats off the canvas
// itself (toDataURL at first sighting) — page screenshots on this VM
// are slower than the 550 ms throw window. The probe timeline proved
// the beats: burnout=stare, tree1=ready, tree2/3+greenwait=wave,
// green=throw 550 ms, flourish to 2100 ms, then idle; verdict at done.
const fs = require('fs'), path = require('path');
const L = require('./cap9867-lib');
const OUT = path.resolve(__dirname, '../proof-v9872');
fs.mkdirSync(OUT, { recursive: true });
const log = (...a) => { const line = a.join(' '); console.log(line); try { fs.appendFileSync(path.join(OUT, 'capture-log.txt'), line + '\n'); } catch (e) {} };
const SNAP = () => {
  const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
  return { phase: st ? st.phase : null, pose: window.__kPose || null, kg: window.__kGeom || null, pX: st ? st.pX : 0 };
};
const GRAB = () => { const cv = document.getElementById('drag-canvas'); return cv ? cv.toDataURL('image/png') : null; };
function saveDataUrl(du, name) { if (!du) return false; fs.writeFileSync(path.join(OUT, name), Buffer.from(du.split(',')[1], 'base64')); log('GRABBED', name); return true; }
(async () => {
  const server = await L.serve(9880);
  const { browser, page } = await L.launchBrowser();
  page.on('pageerror', e => log('PAGEERROR', String(e).slice(0, 160)));
  await L.setup(page, 9880, '4');
  await L.setPick(page, 'supra', 'z32');
  const results = {};
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  const t0 = Date.now(); let taps = 0, launched = false, got = {}, lastShift = 0;
  while (Date.now() - t0 < 90000) {
    const s = await page.evaluate(SNAP).catch(() => null);
    if (!s) { await L.sleep(12); continue; }
    if (s.phase === 'burnout' && taps < 8) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); taps++; }
    if (!got.ready && s.pose === 'ready') { results.ready = s.kg; saveDataUrl(await page.evaluate(GRAB).catch(() => null), 'staging-ready-canvas.png'); got.ready = true; log('READY GEOM', JSON.stringify(s.kg)); }
    if (s.phase === 'greenwait' && !launched) {
      launched = true;
      for (let gi = 0; gi < 300; gi++) { const g = await page.evaluate(() => window.__spoolP2.state().greenAt).catch(() => 0); if (g > 0) { await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); break; } await L.sleep(5); }
    }
    if (!got.throw && s.pose === 'green') { results.throw = s.kg; saveDataUrl(await page.evaluate(GRAB).catch(() => null), 'throw-green.png'); got.throw = true; log('THROW GEOM', JSON.stringify(s.kg)); }
    if (!got.flourish && s.pose === 'flourish' && s.phase === 'racing') { results.flourish = s.kg; saveDataUrl(await page.evaluate(GRAB).catch(() => null), 'launch-flourish.png'); got.flourish = true; log('FLOURISH GEOM', JSON.stringify(s.kg)); }
    if (s.phase === 'racing' && Date.now() - lastShift > 650) { lastShift = Date.now(); await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {}); }
    if (s.phase === 'done') break;
    if (got.ready && got.throw && got.flourish) break;
    await L.sleep(12);
  }
  const gj = path.join(OUT, 'geometry.json');
  const prev = fs.existsSync(gj) ? JSON.parse(fs.readFileSync(gj, 'utf8')) : {};
  fs.writeFileSync(gj, JSON.stringify(Object.assign(prev, results), null, 1));
  log('THROW RUN DONE', JSON.stringify(got));
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
