// probe-mini-v9847: identify the portrait top bar + verify panel
// corner text state. phone-port staging only, fast.
const puppeteer = require('puppeteer-core');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const PORT = 9854;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell'), args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 200)));
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load', timeout: 60000 });
  await page.evaluate(() => {
    const keep = {};
    ['spoolclub_coins', 'spoolclub_owned', 'spoolclub_pick', 'spoolclub_muted'].forEach(k => { const v = localStorage.getItem(k); if (v !== null) keep[k] = v; });
    localStorage.clear(); Object.keys(keep).forEach(k => localStorage.setItem(k, keep[k]));
    localStorage.setItem('spoolclub_coins', '999999');
    localStorage.setItem('spoolclub_owned', JSON.stringify(['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt']));
    localStorage.setItem('spoolclub_pick', 'z32');
    localStorage.setItem('spoolclub_muted', 'false');
  });
  await page.reload({ waitUntil: 'load', timeout: 60000 }); await sleep(2500);
  await page.evaluate(() => window.__spoolScreen && window.__spoolScreen('garage')); await sleep(900);
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /RACE THE CREW/.test(x.textContent || '')); if (b) b.click(); });
  await sleep(2500);
  const diag = await page.evaluate(() => {
    const out = { hits: [], call: null, panelBefore: null, bodyCls: document.body.className };
    document.querySelectorAll('body *').forEach(e => {
      const r = e.getBoundingClientRect(); if (!r.width) return;
      if (r.width > 300 && r.top < 125 && r.bottom > 15 && r.height > 12) {
        const cs = getComputedStyle(e);
        if (cs.position === 'absolute' || cs.position === 'fixed')
          out.hits.push({ id: e.id || '', cls: String(e.className).slice(0, 40), y: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width), bg: cs.backgroundColor, txt: (e.textContent || '').trim().slice(0, 40), kids: e.children.length });
      }
    });
    const c = document.getElementById('drag-call');
    if (c) { const r = c.getBoundingClientRect(); out.call = { y: Math.round(r.top), h: Math.round(r.height), disp: getComputedStyle(c).display, html: JSON.stringify(c.innerHTML).slice(0, 80), txt: JSON.stringify(c.textContent) }; }
    const p = document.getElementById('cab-panel');
    if (p) { const cs = getComputedStyle(p, '::before'); out.panelBefore = { display: cs.display, content: cs.content }; }
    return out;
  });
  console.log(JSON.stringify(diag, null, 1));
  await page.screenshot({ path: path.join(__dirname, '..', 'proof-v9847-post', 'phone-port-mini.png') });
  await browser.close(); server.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
