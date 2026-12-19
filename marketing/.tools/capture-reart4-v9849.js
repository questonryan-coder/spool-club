// capture-reart4-v9849: v9840 order — home, scroll strip into view FIRST,
// then set pick + rival, wait for the staged render, page screenshot.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'marketing', 'proof-v9849');
const PORT = 9874;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 5000, totalEarned: 5000 }));
    localStorage.setItem('spoolclub_garage', JSON.stringify(['stoolracer', 'mowmonster', 'snowkart', 'hydrofang', 'wavefang', 'nissanz', 'fordgt']));
    localStorage.setItem('spoolclub_name', 'ACE');
  });
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sleep(2600);
  await page.evaluate(() => { const b = document.getElementById('enter-btn'); if (b && !document.getElementById('intro').classList.contains('hidden')) b.click(); });
  await sleep(600);
  await page.evaluate(() => { const sk = document.querySelector('#spool-tut [data-skip]'); if (sk) sk.click(); });
  await sleep(700);
  await page.evaluate(() => { var d = document.getElementById('drag-body'); if (d) d.scrollIntoView(); });
  await sleep(900);
  const res = await page.evaluate(() => {
    const sel = document.getElementById('drag-car');
    const has = sel ? [...sel.options].some(o => o.value === 'stoolracer') : false;
    if (sel && has) { sel.value = 'stoolracer'; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    if (window.__spoolP2) window.__spoolP2.setRival('stoolracer');
    return { has, val: sel ? sel.value : null };
  });
  console.log('pick set:', JSON.stringify(res));
  await sleep(1600);
  await page.evaluate(() => { var d = document.getElementById('drag-body'); if (d) d.scrollIntoView(); });
  await sleep(500);
  await page.screenshot({ path: path.join(OUT, 'race-stoolracer-rival-desktop.png') });
  await browser.close(); server.close();
  console.log('DONE');
})().catch(e => { console.error('FATAL', e); process.exit(2); });
