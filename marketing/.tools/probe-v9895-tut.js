// Focused item-11 capture: fresh user, portrait, find the welcome card.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9895/after');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
(async () => {
  await new Promise(r => server.listen(9916, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 160)));
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:9916/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { localStorage.clear(); });
  await page.goto('http://127.0.0.1:9916/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  let found = null;
  for (let i = 0; i < 30 && !found; i++) {
    await sleep(700);
    found = await page.evaluate(() => {
      const t = document.getElementById('spool-tut');
      if (!t || t.offsetParent === null && getComputedStyle(t).position !== 'fixed') return null;
      const r = t.getBoundingClientRect();
      if (r.width < 10) return null;
      const d = t.firstElementChild;
      return { x: Math.round(r.x), w: Math.round(r.width), right: Math.round(r.right), vw: window.innerWidth,
               cardScrollW: t.scrollWidth, cardClientW: t.clientWidth,
               innerScrollW: d ? d.scrollWidth : null, innerClientW: d ? d.clientWidth : null,
               text: (t.textContent || '').replace(/\s+/g, ' ').slice(0, 90) };
    }).catch(() => null);
    if (found) break;
    // nudge: dismiss attract if it is what's up
    await page.evaluate(() => { const it = document.getElementById('intro'); if (it && !it.hidden) { const b = it.querySelector('button'); if (b) b.click(); } }).catch(() => {});
  }
  console.log('TUT', JSON.stringify(found));
  if (found) await page.screenshot({ path: path.join(OUT, 'hub-tutorial-card-portrait.png') });
  await browser.close(); server.close();
  console.log('DONE');
})().catch(e => { console.log('ERR', String(e).slice(0, 300)); process.exit(1); });
