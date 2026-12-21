// probe-v9892-pill: CHALLENGER pill geometry on the settled hub.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9892');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
(async () => {
  await new Promise(r => server.listen(9895, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 140)));
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:9895/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['p996', 'vector']));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['p996', 'vector'].map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_pick', 'p996');
  });
  await page.goto('http://127.0.0.1:9895/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(1000);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(600);
  // dismiss attract if it is playing
  for (let i = 0; i < 6; i++) {
    const att = await page.evaluate(() => { const a = document.getElementById('attract'); return a && !a.hidden && a.offsetParent !== null; }).catch(() => false);
    if (!att) break;
    await page.evaluate(() => { const els = [...document.querySelectorAll('button,div,span,a')]; const b = els.find(e => /TAP TO SKIP/.test(e.textContent || '') && e.offsetParent && e.children.length < 3); if (b) b.click(); });
    await page.mouse.click(330, 855).catch(() => {});
    await sleep(700);
  }
  await page.evaluate(() => {
    const it = document.getElementById('intro'); if (it) { it.classList.add('gone'); it.style.display = 'none'; }
    const at = document.getElementById('attract'); if (at) at.style.display = 'none';
    document.body.classList.remove('attract-on');
    window.scrollTo(0, 0);
  });
  await sleep(800);
  const pill = await page.evaluate(() => {
    const t = document.getElementById('p2join-toggle');
    if (!t) return { missing: true };
    const r = t.getBoundingClientRect();
    const cs = getComputedStyle(t);
    const hits = [];
    // any element whose box intersects the toggle's box
    document.querySelectorAll('body *').forEach(el => {
      if (el === t || t.contains(el) || el.contains(t)) return;
      const b = el.getBoundingClientRect();
      if (b.width === 0 || b.height === 0) return;
      const ix = Math.max(0, Math.min(r.right, b.right) - Math.max(r.left, b.left));
      const iy = Math.max(0, Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top));
      if (ix > 2 && iy > 2) hits.push({ id: el.id || '', cls: (el.className || '').toString().slice(0, 26), txt: (el.textContent || '').trim().slice(0, 18), ix: Math.round(ix), iy: Math.round(iy) });
    });
    return { text: t.textContent, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
             rightGap: Math.round(innerWidth - r.right), scrollW: t.scrollWidth, clientW: t.clientWidth,
             font: cs.fontSize, display: cs.display, visibility: cs.visibility, hits: hits.slice(0, 8) };
  });
  console.log('PILL:', JSON.stringify(pill, null, 1));
  await page.screenshot({ path: path.join(OUT, 'hub-pill-2.png') });
  await browser.close();
  server.close();
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
