// cap-pilot-v9962.js — pilot captures: Strip Live forced pair (ct6v far / bentley near)
// + drag staging with each pilot car as the player's car. Local worktree server.
// Usage: node diag/cap-pilot-v9962.js <outDir> <tag>
const puppeteer = require(require('path').join(__dirname, '..', 'marketing', '.tools', 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const OUT = process.argv[2], TAG = process.argv[3] || 'pilot';
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, '..', 'marketing', '.tools', 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 9941;

async function dismissIntro(page) {
  for (let i = 0; i < 12; i++) {
    const gone = await page.evaluate(() => {
      const it = document.getElementById('intro');
      if (!it || it.hidden || it.style.display === 'none' || it.classList.contains('gone')) return true;
      const eb = document.getElementById('enter-btn'); if (eb) eb.click();
      return !it || it.hidden || it.style.display === 'none';
    }).catch(() => false);
    if (gone) break; await sleep(700);
  }
}
async function seed(page, car) {
  await page.evaluateOnNewDocument((c) => {
    try {
      localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: c, day: 1 }]));
      localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
      localStorage.setItem('spoolclub_muted', 'false');
      localStorage.setItem('spoolclub_welcomed', 'true');
      localStorage.setItem('spoolclub_entered', '1');
    } catch (e) {}
  }, car);
}

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });

  async function stripLivePair(w, h, name) {
    const page = await browser.newPage();
    page.setDefaultNavigationTimeout(90000); page.setDefaultTimeout(60000);
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, hasTouch: w < 600, isMobile: w < 600 });
    page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 160)));
    await seed(page, 'bentley');
    const url = 'http://127.0.0.1:' + PORT + '/?venue=city&striplive=1';
    await page.goto(url, { waitUntil: 'domcontentloaded' }); await sleep(1200);
    await page.goto(url, { waitUntil: 'domcontentloaded' }); await sleep(1200);
    await dismissIntro(page);
    let on = false;
    for (let i = 0; i < 14; i++) { on = await page.evaluate(() => !!(window.__striplive && window.__striplive.isOn())).catch(() => false); if (on) break; await sleep(800); }
    console.log('striplive on=', on, w + 'x' + h);
    // force the pilot pair: far lane ct6v, near lane bentley, fresh cycle at roll-in
    const forced = await page.evaluate(() => {
      try {
        const far = CARS.find(c => c.id === 'ct6v'), near = CARS.find(c => c.id === 'bentley');
        CYC.racers.forEach(r => { try { engStopFor(r); } catch (e) {} });
        CYC.racers = [mkRacer(far, 0, 3), mkRacer(near, 1, 4)];
        CYC.phase = 'rollin'; CYC.t = 0; CYC.greenAt = -1; runCam.init = false;
        engStartFor(CYC.racers[0]); engStartFor(CYC.racers[1]);
        return CYC.racers.map(r => r.car.id).join(',');
      } catch (e) { return 'ERR ' + e; }
    });
    console.log('forced pair:', forced);
    // poll the cycle; capture at staging (both cars at the line, K out) and again near green
    let shotStage = false, shotGreen = false;
    for (let i = 0; i < 40 && !(shotStage && shotGreen); i++) {
      const cyc = await page.evaluate(() => window.__striplive ? window.__striplive.cycle() : null).catch(() => null);
      if (cyc) {
        const staged = cyc.racers.every(r => Math.abs(r.x) < 60) && cyc.phase !== 'rollin' && cyc.phase !== 'quiet';
        if (!shotStage && (cyc.phase === 'stage' || cyc.phase === 'tree' || cyc.phase === 'prestage' || staged)) {
          await page.screenshot({ path: path.join(OUT, name + '-stage.png') }); shotStage = true; console.log('stage shot at phase', cyc.phase, JSON.stringify(cyc.racers.map(r => r.x)));
        }
        if (shotStage && !shotGreen && (cyc.phase === 'run' || cyc.racers.some(r => r.launched))) {
          await page.screenshot({ path: path.join(OUT, name + '-launch.png') }); shotGreen = true; console.log('launch shot at phase', cyc.phase);
        }
      }
      await sleep(600);
    }
    if (!shotStage) { await page.screenshot({ path: path.join(OUT, name + '-fallback.png') }); console.log('fallback shot taken'); }
    await page.close();
  }

  async function dragStaging(car, w, h, name) {
    const page = await browser.newPage();
    page.setDefaultNavigationTimeout(90000); page.setDefaultTimeout(60000);
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, hasTouch: w < 600, isMobile: w < 600 });
    page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 160)));
    await seed(page, car);
    await page.goto('http://127.0.0.1:' + PORT + '/?venue=city', { waitUntil: 'load', timeout: 60000 }); await sleep(2200);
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
    await sleep(5200); // through burnout into the staged moment with K at the tree
    await page.screenshot({ path: path.join(OUT, name + '.png') });
    await sleep(2600);
    await page.screenshot({ path: path.join(OUT, name + '-b.png') });
    await page.close();
  }

  await stripLivePair(412, 915, TAG + '-striplive-portrait');
  await stripLivePair(915, 412, TAG + '-striplive-landscape');
  await dragStaging('bentley', 412, 915, TAG + '-drag-bentley-portrait');
  await dragStaging('bentley', 915, 412, TAG + '-drag-bentley-landscape');
  await dragStaging('ct6v', 412, 915, TAG + '-drag-ct6v-portrait');

  await browser.close(); server.close();
  console.log('DONE', TAG);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
