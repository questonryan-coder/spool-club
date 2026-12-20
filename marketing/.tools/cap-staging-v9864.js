// one-off: frame sequence around a forced engine failure
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9864');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OWNED = ['supra', 'crushking', 'z32', 'nissanz', 'r34', 'superkart'];
(async () => {
  await new Promise(r => server.listen(9874, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 140)));
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:9874/', { waitUntil: 'load' });
  await page.evaluate((OWNED) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(OWNED));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(OWNED.map(id => ({ id, day: 1, founding: false }))));
    localStorage.removeItem('spoolclub_damage'); localStorage.removeItem('spoolclub_pinkslip_v1');
  }, OWNED);
  await page.reload({ waitUntil: 'load' }); await sleep(2600);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(500);
  for (let i = 0; i < 12; i++) {
    const ok = await page.evaluate(() => {
      const sel = document.getElementById('drag-car');
      if (sel && [...sel.options].some(o => o.value === 'supra') && sel.value !== 'supra') { sel.value = 'supra'; sel.dispatchEvent(new Event('change')); }
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? st.pick === 'supra' : false;
    }).catch(() => false);
    if (ok) break; await sleep(400);
  }
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('nissanz'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(800);
  await page.evaluate(() => { const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); const cv = document.getElementById('drag-canvas'); if (cv) cv.scrollIntoView({ block: 'center' }); });
  await sleep(1500);
  await page.screenshot({ path: path.join(OUT, 'staging-boards.png') });
  await browser.close(); server.close();
  console.log('FAIL SEQ DONE');
})();
