// probe-v9894-diag2: read the launch band off the tach (#drag-zone) and
// time the greenwait click to it; report the game's own verdict.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
(async () => {
  await new Promise(r => server.listen(9909, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 160)));
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:9909/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['p996', 'vector']));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['p996', 'vector'].map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_pick', 'p996');
  });
  await page.goto('http://127.0.0.1:9909/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(600);
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('vector'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(600);
  const sample = () => page.evaluate(() => {
    const nd = document.getElementById('tach-needle');
    let pct = null;
    if (nd) { const m = /rotate\((-?[\d.]+)/.exec(nd.getAttribute('transform') || ''); if (m) pct = Math.round((parseFloat(m[1]) + 120) / 2.4); }
    const zn = document.getElementById('drag-zone');
    const zone = zn ? { left: parseFloat(zn.style.left), width: parseFloat(zn.style.width) } : null;
    const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
    const cb = window.__spoolCombo ? window.__spoolCombo.state() : null;
    return { phase: st ? st.phase : null, needle: pct, zone, aligned: cb ? cb.aligned : null, pot: cb ? cb.pot : null };
  }).catch(() => null);
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  let staged = false, zoneSeen = null, clickedAt = null;
  const t0 = Date.now();
  while (Date.now() - t0 < 40000) {
    const s = await sample();
    if (!s) { await sleep(30); continue; }
    if (s.zone && s.zone.width > 0) zoneSeen = s.zone;
    if (s.phase === 'staging' && !staged) { staged = true; console.log('zone at staging', JSON.stringify(s.zone)); await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }); }
    if (s.phase === 'greenwait' && zoneSeen) {
      const lo = zoneSeen.left + 4, hi = zoneSeen.left + zoneSeen.width - 4;
      if (s.needle !== null && s.needle >= lo && s.needle <= hi) {
        clickedAt = { needle: s.needle, lo, hi };
        await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
        break;
      }
    }
    if (s.phase === 'racing') break;
    await sleep(15);
  }
  console.log('clickedAt', JSON.stringify(clickedAt), 'zoneSeen', JSON.stringify(zoneSeen));
  await sleep(1200);
  const after = await sample();
  const msg = await page.evaluate(() => { const m = document.getElementById('drag-msg'); return m ? m.textContent.slice(0, 200) : ''; }).catch(() => '');
  console.log('after', JSON.stringify(after), 'msg', JSON.stringify(msg));
  await browser.close(); server.close();
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
