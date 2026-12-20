// cap-k-midrace-v9872.js — mid-race down-track frame via the proven
// driveRace hook: stop the drive at pX>180, grab canvas + geometry +
// a full page shot in the same instant.
const fs = require('fs'), path = require('path');
const L = require('./cap9867-lib');
const OUT = path.resolve(__dirname, '../proof-v9872');
const log = (...a) => console.log(a.join(' '));
(async () => {
  const server = await L.serve(9881);
  const { browser, page } = await L.launchBrowser();
  page.on('pageerror', e => log('PAGEERROR', String(e).slice(0, 140)));
  await L.setup(page, 9881, '4');
  await L.setPick(page, 'supra', 'z32');
  const s = await L.driveRace(page, { timeout: 90000, onFrame: (st) => (st.phase === 'racing' && st.pX > 180) ? 'stop' : undefined });
  log('STOPPED AT', JSON.stringify(s && { phase: s.phase, pX: Math.round(s.pX), mph: Math.round(s.pMph) }));
  const kg = await page.evaluate(() => window.__kGeom).catch(() => null);
  const du = await page.evaluate(() => { const cv = document.getElementById('drag-canvas'); return cv ? cv.toDataURL('image/png') : null; }).catch(() => null);
  if (du) fs.writeFileSync(path.join(OUT, 'midrace-camera-left-her.png'), Buffer.from(du.split(',')[1], 'base64'));
  await page.screenshot({ path: path.join(OUT, 'midrace-full.png') });
  log('MIDRACE GEOM', JSON.stringify(kg));
  const gj = path.join(OUT, 'geometry.json');
  const prev = fs.existsSync(gj) ? JSON.parse(fs.readFileSync(gj, 'utf8')) : {};
  prev.midrace = kg; fs.writeFileSync(gj, JSON.stringify(prev, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
