// diag-r5-pan2.js — probe: why do cards() img rects go stale for deep-list cars?
// Compares setCar (scrollIntoView) vs direct host.scrollTop positioning,
// and reads stage/img rects + host scroll state over time. Harness only.
const puppeteer = require(require('path').join(__dirname, '..', 'marketing', '.tools', 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = process.env.SR_CHROME || path.join(__dirname, '..', 'marketing', '.tools', 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 9962;
const BASE = 'http://127.0.0.1:' + PORT;
const { CARS, MONSTERS } = new Function(fs.readFileSync(path.join(ROOT, 'cars.js'), 'utf8') + ';return {CARS:CARS,MONSTERS:MONSTERS};')();
const ALL = CARS.concat(MONSTERS);
const idxOf = id => ALL.findIndex(c => c.id === id);

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 160)));
  await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('spoolclub_entered', '1'); } catch (e) {} });
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 90000 });
  await sleep(2000);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const a = document.querySelector('[data-showroom-open]'); if (a) a.click(); });
  await sleep(600);

  const i = idxOf('chromerig');
  const dump = tag => page.evaluate((i, tag) => {
    const S = window.__spool360; const cd = S.cards()[i];
    const host = document.getElementById('showroom360');
    const img = document.querySelectorAll('.sr-img')[i];
    const ir = img.getBoundingClientRect();
    return { tag, hostST: host.scrollTop, pageY: window.scrollY, stageY: +cd.stage.y.toFixed(1), bboxBot: +(cd.bbox.y + cd.bbox.h).toFixed(1), ground: +(cd.stage.y + 0.885 * cd.stage.h).toFixed(1), imgRectY: +ir.y.toFixed(1), imgRectH: +ir.height.toFixed(1) };
  }, i, tag).then(d => console.log(JSON.stringify(d)));

  console.log('--- via setCar (scrollIntoView smooth) ---');
  await page.evaluate(i => window.__spool360.setCar(i), i);
  for (let t = 0; t < 5; t++) { await dump('setCar+' + (t * 400)); await sleep(400); }
  console.log('--- via direct host.scrollTop ---');
  await page.evaluate(i => { const host = document.getElementById('showroom360'); const card = document.getElementById('sr-card-' + i); host.scrollTop = card.offsetTop - 160; }, i);
  for (let t = 0; t < 5; t++) { await dump('hostST+' + (t * 400)); await sleep(400); }
  await browser.close();
  server.close();
  process.exit(0);
})().catch(e => { console.error('DIAG FAILED', e); process.exit(1); });
