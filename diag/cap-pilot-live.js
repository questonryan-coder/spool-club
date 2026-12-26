// cap-pilot-drag.js — drag staging captures only (pilot cars as player), TMPDIR-safe.
// Usage: node diag/cap-pilot-drag.js <outDir> <tag>
const puppeteer = require(require('path').join(__dirname, '..', 'marketing', '.tools', 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const OUT = process.argv[2], TAG = process.argv[3] || 'pilot';
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, '..', 'marketing', '.tools', 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 0;

async function dragStaging(browser, car, w, h, name) {
  const page = await browser.newPage();
  page.setDefaultNavigationTimeout(90000); page.setDefaultTimeout(60000);
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, hasTouch: w < 600, isMobile: w < 600 });
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 160)));
  await page.evaluateOnNewDocument((c) => {
    try {
      localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: c, day: 1 }]));
      localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
      localStorage.setItem('spoolclub_muted', 'false');
      localStorage.setItem('spoolclub_welcomed', 'true');
      localStorage.setItem('spoolclub_entered', '1');
    } catch (e) {}
  }, car);
  await page.goto('https://www.spoolclubcars.com/?venue=city', { waitUntil: 'load', timeout: 60000 }); await sleep(2200);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(1200);
  const clicked = await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find(x => /^RACE/.test((x.textContent || '').trim()) && x.getBoundingClientRect().width > 100);
    if (b) { b.click(); return b.textContent.trim().slice(0, 40); } return null;
  });
  console.log('race btn', car, clicked);
  await sleep(2500);
  for (let i = 0; i < 4; i++) {
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('button, div, span')].find(x => /TAP TO (SKIP|CONTINUE)/.test((x.textContent || '').trim()) && x.getBoundingClientRect().width > 60 && x.getBoundingClientRect().width < 340);
      if (b) b.click();
    }).catch(() => {});
    await sleep(1800);
  }
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => (x.textContent || '').trim() === 'Skip'); if (b) b.click(); }).catch(() => {});
  await sleep(900);
  const setCar = await page.evaluate((c) => {
    const sel = document.getElementById('drag-car');
    if (!sel) return 'no #drag-car';
    if (![...sel.options].some(o => o.value === c)) return c + ' not in options';
    sel.value = c; sel.dispatchEvent(new Event('change', { bubbles: true })); return 'set ' + c;
  }, car).catch(e => 'err ' + e);
  console.log('setCar', setCar);
  await sleep(1000);
  const staged = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /STAGE IT/.test((x.textContent || '').trim())); if (b) { b.click(); return true; } return false; });
  console.log('staged', car, staged);
  await sleep(5200);
  await page.screenshot({ path: path.join(OUT, name + '.png') });
  await sleep(2600);
  await page.screenshot({ path: path.join(OUT, name + '-b.png') });
  await page.close();
}

(async () => {
  /* live: no local server */
  const launchArgs = ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'];
  let proxyAuth = null;
  launchArgs.push('--proxy-server=http://127.0.0.1:8899'); /* local chain proxy -> egress (chrome shell cannot traverse the egress proxy directly) */
  const browser = await puppeteer.launch({ executablePath: exe, args: launchArgs });
  if (proxyAuth) { const _np = browser.newPage.bind(browser); browser.newPage = async () => { const pg = await _np(); await pg.authenticate(proxyAuth); return pg; }; }
  await dragStaging(browser, 'bentley', 412, 915, TAG + '-drag-bentley-portrait');
  await dragStaging(browser, 'bentley', 915, 412, TAG + '-drag-bentley-landscape');
  await dragStaging(browser, 'ct6v', 412, 915, TAG + '-drag-ct6v-portrait');
  await browser.close();
  console.log('DONE', TAG);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
