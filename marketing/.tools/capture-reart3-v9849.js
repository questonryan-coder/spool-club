// capture-reart3-v9849: element-level captures — showroom stage per twin +
// the staged race canvas (stoolracer vs mowmonster).
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'marketing', 'proof-v9849');
const PORT = 9873;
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
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /GARAGE/.test(x.textContent) && x.closest('#hub')); if (b) b.click(); });
  await sleep(1200);
  for (const [car, want] of [['stoolracer', 'Stool Racer'], ['mowmonster', 'Mow Monster']]) {
    await page.evaluate((w) => {
      const s = document.getElementById('sr-car'); if (!s) return;
      const opt = [...s.options].find(o => o.textContent.includes(w));
      if (opt) { s.value = opt.value; s.dispatchEvent(new Event('change', { bubbles: true })); }
    }, want);
    await sleep(1400);
    const stage = await page.$('#sr-stage');
    if (stage) { await stage.screenshot({ path: path.join(OUT, `showroom-${car}-stage.png`) }); console.log(car, 'stage shot'); }
    else console.log(car, 'NO STAGE');
  }
  // Race: RACE door, then set car + rival, element-shot the race canvas wrap
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === '← BACK'); if (b) b.click(); });
  await sleep(800);
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /RACE/.test(x.textContent) && x.closest('#hub')); if (b) b.click(); });
  await sleep(900);
  const setRes = await page.evaluate(() => {
    const sel = document.getElementById('drag-car');
    let before = sel ? sel.value : 'none';
    if (sel) { sel.value = 'stoolracer'; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    if (window.__spoolP2) window.__spoolP2.setRival('mowmonster');
    return { before, after: sel ? sel.value : 'none' };
  });
  console.log('drag-car', JSON.stringify(setRes));
  await sleep(1500);
  const wrap = await page.$('#drag-body') || await page.$('canvas');
  if (wrap) await wrap.screenshot({ path: path.join(OUT, 'race-twins-staged-phone.png') });
  await browser.close(); server.close();
  console.log('DONE');
})().catch(e => { console.error('FATAL', e); process.exit(2); });
