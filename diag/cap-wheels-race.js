// cap-wheels-race.js — RELENTLESS WHEELS CAMPAIGN live-race capture.
// Drives a real race at phone viewport 412x915 (DSF 2), chosen player car,
// captures frames through the run and keeps the top-speed frames + wheel
// crops. Usage: node diag/cap-wheels-race.js <carId> <outDir> [port]
const puppeteer = require(require('path').join(__dirname, '..', 'marketing', '.tools', 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const CAR = process.argv[2] || 'f488', OUT = process.argv[3] || path.join(ROOT, 'marketing', 'wheels-campaign-2026-12-26', 'race');
const PORT = +(process.argv[4] || 9941);
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, '..', 'marketing', '.tools', 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 160)));
  await page.evaluateOnNewDocument((car) => {
    try {
      localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: car, day: 1 }]));
      localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 5000 }));
      localStorage.setItem('spoolclub_entered', '1');
    } catch (e) {}
  }, CAR);
  await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'load', timeout: 60000 });
  await sleep(2200);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(1200);
  const clicked = await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find(x => /^RACE/.test((x.textContent || '').trim()) && x.getBoundingClientRect().width > 100);
    if (b) { b.click(); return b.textContent.trim().slice(0, 40); } return null;
  });
  console.log('race button:', clicked);
  await sleep(2500);
  for (let i = 0; i < 4; i++) {
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('button, div, span')].find(x => /TAP TO (SKIP|CONTINUE)/.test((x.textContent || '').trim()) && x.getBoundingClientRect().width > 60 && x.getBoundingClientRect().width < 340);
      if (b) b.click();
    });
    await sleep(2200);
  }
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => (x.textContent || '').trim() === 'Skip'); if (b) b.click(); });
  await sleep(900);
  const setCar = await page.evaluate((car) => {
    const sel = document.getElementById('drag-car');
    if (!sel) return 'no #drag-car';
    if (![...sel.options].some(o => o.value === car)) return 'not in options';
    sel.value = car; sel.dispatchEvent(new Event('change', { bubbles: true }));
    return 'set ' + sel.value;
  }, CAR);
  console.log('car select:', setCar);
  await sleep(1200);
  const staged = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /STAGE IT/.test((x.textContent || '').trim())); if (b) { b.click(); return true; } return false; });
  console.log('staged:', staged);
  await sleep(4200);
  await page.screenshot({ path: path.join(OUT, `412x915-${CAR}-staging.png`) });
  // hold throttle; sample frames + mph telemetry
  await page.touchscreen.touchStart(206, 640).catch(() => {});
  const frames = [];
  for (let i = 0; i < 26; i++) {
    await sleep(450);
    const t = await page.evaluate(() => {
      const s = window.__speedStreaks || {};
      const wm = window.__wheelMotion || {};
      return { mph: s.mph || 0, wmCar: wm.car || '', discs: wm.discs || 0 };
    }).catch(() => ({ mph: 0 }));
    const p = path.join(OUT, `412x915-${CAR}-run-${String(i).padStart(2, '0')}.png`);
    await page.screenshot({ path: p });
    frames.push({ i, mph: t.mph, path: p });
    if (i % 6 === 0) console.log('frame', i, 'mph', t.mph);
  }
  await page.touchscreen.touchEnd().catch(() => {});
  frames.sort((a, b) => b.mph - a.mph);
  console.log('TOP FRAMES:', JSON.stringify(frames.slice(0, 4).map(f => ({ i: f.i, mph: f.mph }))));
  // keep only top-3 frames + staging; delete the rest to save quota
  const keep = new Set(frames.slice(0, 3).map(f => f.path));
  frames.forEach(f => { if (!keep.has(f.path)) fs.unlinkSync(f.path); });
  await browser.close(); server.close();
  console.log('DONE', CAR);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
