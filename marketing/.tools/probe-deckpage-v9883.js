// probe-deckpage-v9883.js — which pager page does STAGE IT live on for a
// fresh player landing from the hub RACE door? (phone portrait)
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(9884, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 140)));
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:9884/', { waitUntil: 'load' });
  await page.waitForSelector('#enter-btn', { visible: true, timeout: 15000 });
  await page.click('#enter-btn'); await sleep(700);
  await page.evaluate(() => { document.getElementById('intro').click(); });
  await sleep(1200);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); const sk = t && t.querySelector('[data-skip]'); if (sk) sk.click(); });
  await sleep(300);
  await page.evaluate(() => { const d = document.querySelector('.hub-door[data-door="race"]'); if (d) d.click(); });
  await sleep(1000);
  const read = () => page.evaluate(() => {
    const st = window.__spoolPages && window.__spoolPages.state ? window.__spoolPages.state() : null;
    const b = document.getElementById('drag-btn');
    const r = b ? b.getBoundingClientRect() : null;
    return { pager: st, btnRect: r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height) } : null, vh: innerHeight, btnInView: !!(r && r.top >= 0 && r.bottom <= innerHeight && r.height > 0) };
  });
  const steps = [await read()];
  for (let i = 0; i < 6 && !steps[steps.length - 1].btnInView; i++) {
    const clicked = await page.evaluate(() => { const d = [...document.querySelectorAll('button')].find(x => /DOWN/.test(x.textContent) && x.offsetParent !== null); if (d) { d.click(); return true; } return false; });
    if (!clicked) break;
    await sleep(800);
    steps.push(await read());
  }
  console.log(JSON.stringify(steps, null, 2));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
