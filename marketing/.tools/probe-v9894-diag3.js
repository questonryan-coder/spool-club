// probe-v9894-diag3: watch #dec-bar's inline style + computed display +
// rect across a live decision, and find its offsetParent chain.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
(async () => {
  await new Promise(r => server.listen(9910, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 160)));
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:9910/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['p996', 'vector']));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['p996', 'vector'].map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_pick', 'p996');
  });
  await page.goto('http://127.0.0.1:9910/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(600);
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('vector'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(600);
  const comboOf = () => page.evaluate(() => window.__spoolCombo ? window.__spoolCombo.state() : null).catch(() => null);
  const clickDrag = () => page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
  // stage + launch (any launch)
  await clickDrag();
  let staged = false; const t0 = Date.now();
  while (Date.now() - t0 < 45000) {
    const ph = await page.evaluate(() => { const st = window.__spoolP2.state(); return st.phase; }).catch(() => null);
    if (ph === 'greenwait') { await sleep(650); await clickDrag(); break; }
    if (ph === 'staging' && !staged) { staged = true; await clickDrag(); }
    if (ph === 'racing') break;
    await sleep(50);
  }
  // drive perfects until dec, then watch the bar
  let lastShift = 0, watching = 0;
  const t1 = Date.now();
  while (Date.now() - t1 < 60000) {
    const s = await comboOf();
    if (!s || s.phase === 'done') break;
    if (s.phase === 'racing') {
      if (s.dec && watching < 14) {
        watching++;
        const info = await page.evaluate(() => {
          const b = document.getElementById('dec-bar');
          if (!b) return { missing: true };
          const r = b.getBoundingClientRect();
          let chain = [], n = b;
          while (n && chain.length < 5) { const cs = getComputedStyle(n); chain.push((n.id || n.className || n.tagName) + ':' + cs.display); n = n.offsetParent; }
          return { inline: b.style.display, computed: getComputedStyle(b).display, rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, chain, bodyCls: document.body.className };
        }).catch(e => ({ err: String(e) }));
        console.log('watch', watching, JSON.stringify(info), 'state', JSON.stringify({ pot: s.pot, dec: s.dec, gear: s.gear }));
        await sleep(120);
        continue;
      }
      if (s.zone && s.gear < s.shifts) { const now = Date.now(); if (s.pct >= s.zone[0] + 2 && s.pct <= s.zone[1] - 1 && now - lastShift > 220) { lastShift = now; await clickDrag(); } }
    }
    await sleep(12);
  }
  await browser.close(); server.close();
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
