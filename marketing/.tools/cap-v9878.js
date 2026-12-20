// cap-v9878.js — v9878 proof captures: ENV INTEGRATION + SHOWROOM RENAME.
// Modes: phone (390x844 DSF2 portrait: showroom card — THE SHOWROOM heading +
//        new land backdrop on stage) | land (844x390 DSF2: showroom full frame
//        over the new backdrop) | tv (1920x1080 DSF2 = 3840x2160: showroom card
//        + attract cast-poster card with the regenerated poster art)
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9878');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const OWNED = ['r34', 'f40', 'wagoneer', 'nightscanner', 'supra'];
const NAMES = { r34: 'Screenstar', wagoneer: 'School Run' };
const mode = process.argv[2];
(async () => {
  await new Promise(r => server.listen(9880, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 140)));
  if (mode === 'phone') await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  else if (mode === 'land') await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 2 });
  else await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:9880/', { waitUntil: 'load' });
  await page.evaluate((OWNED) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(OWNED));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(OWNED.map(id => ({ id, day: 1, founding: false }))));
    localStorage.removeItem('spoolclub_damage'); localStorage.removeItem('spoolclub_pinkslip_v1');
  }, OWNED);
  await page.reload({ waitUntil: 'load' }); await sleep(2600);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(500);

  async function gotoShowroom(carId) {
    await page.evaluate(() => { const n = document.querySelector('[data-goto="garage"]'); if (n) n.click(); });
    await sleep(900);
    await page.evaluate(() => { const h = document.getElementById('showroom360'); if (h) h.scrollIntoView({ block: 'start' }); });
    await sleep(600);
    const idx = await page.evaluate((frag) => {
      const sel = document.getElementById('sr-car');
      const o = [...sel.options].find(x => x.textContent.includes(frag));
      return o ? +o.value : -1;
    }, NAMES[carId]);
    await page.evaluate((i) => { if (window.__spool360) window.__spool360.setCar(i); }, idx);
    await sleep(400);
    await page.evaluate(() => { const s = document.getElementById('sr-spin'); if (s && /PAUSE/.test(s.textContent)) s.click(); });
    for (let i = 0; i < 20; i++) {
      const done = await page.evaluate(() => window.__spool360 && window.__spool360.measured().every(Boolean));
      if (done) break; await sleep(300);
    }
  }

  if (mode === 'phone') {
    await gotoShowroom('r34');
    await page.evaluate(() => window.__spool360.setAngle(90));
    await sleep(750);
    const el = await page.$('#showroom360');
    await el.screenshot({ path: path.join(OUT, 'phone-showroom-renamed.png') });
    const head = await page.evaluate(() => { const b = document.querySelector('#showroom360 b'); return b ? b.textContent : ''; });
    console.log('phone showroom heading:', JSON.stringify(head));
  } else if (mode === 'land') {
    await gotoShowroom('r34');
    await page.evaluate(() => window.__spool360.setAngle(90));
    await sleep(750);
    await page.screenshot({ path: path.join(OUT, 'phone-land-showroom-renamed.png') });
    console.log('land showroom done');
  } else if (mode === 'tv') {
    await gotoShowroom('wagoneer');
    await page.evaluate(() => window.__spool360.setAngle(90));
    await sleep(800);
    const el = await page.$('#showroom360');
    await el.screenshot({ path: path.join(OUT, 'tv-showroom-renamed.png') });
    console.log('tv showroom done');
    // attract: cast-poster card (regenerated 1920x2400 poster art) — poster is
    // beat index 5 in the heroes rotation per the survival suite's reading.
    const p2 = await browser.newPage();
    p2.on('pageerror', e => console.log('pageerror(attract): ' + String(e).slice(0, 140)));
    await p2.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 2 });
    await p2.goto('http://127.0.0.1:9880/', { waitUntil: 'load' });
    await sleep(2200);
    await p2.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
    await sleep(700);
    await p2.evaluate(() => { if (window.__spoolAttract) window.__spoolAttract.start(); });
    let got = false;
    for (let i = 0; i < 110; i++) {
      const lt = await p2.evaluate(() => window.__spoolAttract ? window.__spoolAttract.loopLt() : -1).catch(() => -1);
      if (lt >= 19300 && lt <= 19850) { got = true; break; }
      await sleep(200);
    }
    console.log('poster card window reached (heroes beat, card 5):', got);
    await sleep(350);
    await p2.screenshot({ path: path.join(OUT, 'tv-attract-cast-poster.png') });
    await p2.evaluate(() => { if (window.__spoolAttract) window.__spoolAttract.exit(); });
  }
  await browser.close(); server.close();
  console.log('DONE', mode);
})();
