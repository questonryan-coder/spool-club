// capture-crowd-v9860.js — v9860 CROWD ATTEMPT 3 proof.
// Local-server captures of the byte-identical build (sandbox Chrome
// cannot tunnel to the live origin): (1) a full staging frame,
// (2) a native-res close crop of the grandstand band at 2x device
// pixels, (3) a launch frame taken while the crowd reaction factor
// reads >=0.99 (the fans mid-jump), with the factor readouts logged
// at staging (idle) and at the launch so the wiring is on record.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9860');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OWNED = ['crushking', 'supra', 'z32', 'nissanz', 'r34', 'superkart'];
(async () => {
  await new Promise(r => server.listen(9863, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:9863/', { waitUntil: 'networkidle2' });
  await page.evaluate((OWNED) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(OWNED));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(OWNED.map(id => ({ id, day: 1, founding: false }))));
    localStorage.removeItem('spoolclub_pinkslip_v1');
  }, OWNED);
  await page.reload({ waitUntil: 'networkidle2' });
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(1000);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(600);
  for (let i = 0; i < 12; i++) {
    const okPick = await page.evaluate(() => {
      const sel = document.getElementById('drag-car');
      if (sel && [...sel.options].some(o => o.value === 'crushking') && sel.value !== 'crushking') { sel.value = 'crushking'; sel.dispatchEvent(new Event('change')); }
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? st.pick === 'crushking' : false;
    }).catch(() => false);
    if (okPick) break; await sleep(400);
  }
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('supra'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(900);
  const fxIdle = await page.evaluate(() => window.__effectsFX ? { excite: window.__effectsFX.excite, crowdR: window.__effectsFX.crowdR } : null).catch(() => null);
  // enter the race: race-fs fills the viewport with the scene, then
  // the staging frame + band crop are taken from the live canvas box
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  await sleep(1700);
  const box = await page.evaluate(() => { let best = null, ba = 0; document.querySelectorAll('canvas').forEach(c => { const r = c.getBoundingClientRect(); if (r.width * r.height > ba) { ba = r.width * r.height; best = { x: r.x, y: r.y, width: r.width, height: r.height }; } }); return best || { x: 0, y: 0, width: 1280, height: 720 }; });
  await page.screenshot({ path: path.join(OUT, 'race-frame-full.png') });
  // grandstand close crop: the crowd band sits at 0.185–0.375 of the scene height
  const bandY = box.y + box.height * 0.15, bandH = box.height * 0.27;
  await page.screenshot({ path: path.join(OUT, 'grandstand-close-crop.png'), clip: { x: Math.max(0, box.x + box.width * 0.30), y: Math.max(0, bandY), width: Math.min(760, box.width * 0.62), height: bandH } });
  // hunt the launch window (crowdR >= 0.99)
  let fxLaunch = null, launched = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 90000) {
    const s = await page.evaluate(() => {
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      const fx = window.__effectsFX || null;
      return st ? { ph: st.phase, fx: fx ? { excite: fx.excite, crowdR: fx.crowdR } : null } : null;
    }).catch(() => null);
    if (!s) break;
    if (s.ph === 'done') break;
    if (s.fx && s.fx.crowdR >= 0.99 && !launched) {
      fxLaunch = s.fx; launched = true;
      await page.screenshot({ path: path.join(OUT, 'launch-excitement-frame.png') });
      break;
    }
    if (s.ph === 'burnout' || s.ph === 'idle' || s.ph === 'racing') await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
    await sleep(90);
  }
  console.log('IDLE', JSON.stringify(fxIdle), 'LAUNCH', JSON.stringify(fxLaunch), 'LAUNCHSHOT', launched, 'ERRS', JSON.stringify(errs.slice(0, 4)));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
