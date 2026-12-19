// capture-reart-v9849: acceptance for the re-art five — garage cards for
// stoolracer + mowmonster (the twins), a staged twin-vs-twin race, and the
// full five in the showroom side view. Local server on :9871.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'marketing', 'proof-v9849');
fs.mkdirSync(OUT, { recursive: true });
const PORT = 9871;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 915, height: 412 });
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
  // Garage: find the twins' cards
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /GARAGE/.test(x.textContent)); if (b) b.click(); });
  await sleep(1200);
  await page.screenshot({ path: path.join(OUT, 'garage-twins-phone.png') });
  // Race: stoolracer vs mowmonster staged
  await page.evaluate(() => {
    const back = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === '← BACK'); if (back) back.click();
  });
  await sleep(700);
  await page.evaluate(() => {
    const sel = document.getElementById('drag-car'); if (sel) { sel.value = 'stoolracer'; sel.dispatchEvent(new Event('change')); }
    if (window.__spoolP2) window.__spoolP2.setRival('mowmonster');
    const db = document.getElementById('drag-body'); if (db) db.scrollIntoView();
  });
  await sleep(1000);
  await page.screenshot({ path: path.join(OUT, 'race-twins-staged-phone.png') });
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  await sleep(1200);
  await page.screenshot({ path: path.join(OUT, 'race-twins-burnout-phone.png') });
  // Showroom side views of the five (desktop)
  await page.setViewport({ width: 1280, height: 800 });
  for (const car of ['snowkart', 'hydrofang', 'wavefang']) {
    await page.evaluate((c) => {
      const sel = document.getElementById('drag-car'); if (sel) { sel.value = c; sel.dispatchEvent(new Event('change')); }
      const db = document.getElementById('drag-body'); if (db) db.scrollIntoView();
    }, car);
    await sleep(900);
    await page.screenshot({ path: path.join(OUT, `stage-${car}-desktop.png`) });
  }
  await browser.close(); server.close();
  console.log('DONE', fs.readdirSync(OUT).join(', '));
})().catch(e => { console.error('FATAL', e); process.exit(2); });
