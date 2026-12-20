// probe-fps-ab.js — A/B frame-time probe: serves a given root,
// enters a race, waits for the racing phase, then samples rAF
// deltas for 4 s with NO other page polling. Usage:
//   node probe-fps-ab.js <root> <port>
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(process.argv[2]), PORT = +process.argv[3];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OWNED = ['crushking', 'supra', 'z32', 'nissanz', 'r34', 'superkart'];
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'networkidle2' });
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
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(500);
  for (let i = 0; i < 12; i++) {
    const okPick = await page.evaluate(() => {
      const sel = document.getElementById('drag-car');
      if (sel && [...sel.options].some(o => o.value === 'crushking') && sel.value !== 'crushking') { sel.value = 'crushking'; sel.dispatchEvent(new Event('change')); }
      const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return st ? st.pick === 'crushking' : false;
    }).catch(() => false);
    if (okPick) break; await sleep(400);
  }
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('supra'); const b = document.getElementById('drag-btn'); if (b) b.click(); });
  // drive to racing with sparse polling, then hands off
  const t0 = Date.now();
  while (Date.now() - t0 < 60000) {
    const ph = await page.evaluate(() => { const st = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null; return st ? st.phase : null; }).catch(() => null);
    if (ph === 'racing') break;
    if (ph === 'burnout' || ph === 'idle') await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); }).catch(() => {});
    await sleep(250);
  }
  const res = await page.evaluate(() => new Promise(done => {
    const ts = []; let last = performance.now();
    function fr(t) { ts.push(t - last); last = t; if (ts.length < 240) requestAnimationFrame(fr); else {
      const d = ts.slice(5).sort((a, b) => a - b);
      const avg = d.reduce((s, v) => s + v, 0) / d.length;
      done({ frames: d.length, avgMs: +avg.toFixed(2), p50Ms: +d[Math.floor(d.length * 0.5)].toFixed(2), p95Ms: +d[Math.floor(d.length * 0.95)].toFixed(2) });
    } }
    requestAnimationFrame(fr);
  }));
  console.log(process.argv[2], JSON.stringify(res));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
