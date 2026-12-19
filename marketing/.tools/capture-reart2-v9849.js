// capture-reart2-v9849: corrected acceptance — showroom side views of the
// twins (dropdown select) + a staged twin race via the RACE door route.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'marketing', 'proof-v9849');
const PORT = 9872;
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
  // GARAGE door -> showroom; select each twin in the showroom dropdown
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /GARAGE/.test(x.textContent) && x.closest('#hub')); if (b) b.click(); });
  await sleep(1200);
  for (const car of ['stoolracer', 'mowmonster']) {
    const ok = await page.evaluate((c) => {
      const s = document.getElementById('sr-car');
      if (!s) return 'no-select';
      const want = c === 'stoolracer' ? 'Stool Racer' : 'Mow Monster';
      const opt = [...s.options].find(o => o.textContent.includes(want));
      if (!opt) return 'no-option:' + [...s.options].slice(0, 3).map(o => o.textContent).join('|');
      s.value = opt.value; s.dispatchEvent(new Event('change', { bubbles: true }));
      // land on the SIDE stop
      const sideBtn = [...document.querySelectorAll('#showroom360 button')].find(b => b.textContent.trim() === 'SIDE');
      return 'ok:' + opt.textContent;
    }, car);
    await sleep(1300);
    await page.screenshot({ path: path.join(OUT, `showroom-${car}-phone.png`) });
    console.log(car, ok);
  }
  // back to hub, RACE door, stage the twin race
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === '← BACK'); if (b) b.click(); });
  await sleep(800);
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /RACE/.test(x.textContent) && x.closest('#hub')); if (b) b.click(); });
  await sleep(1000);
  await page.evaluate(() => {
    const sel = document.getElementById('drag-car'); if (sel) { sel.value = 'stoolracer'; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    if (window.__spoolP2) window.__spoolP2.setRival('mowmonster');
    const db = document.getElementById('drag-body'); if (db) db.scrollIntoView({ block: 'start' });
  });
  await sleep(1200);
  await page.screenshot({ path: path.join(OUT, 'race-twins-staged-phone.png') });
  await browser.close(); server.close();
  console.log('DONE');
})().catch(e => { console.error('FATAL', e); process.exit(2); });
