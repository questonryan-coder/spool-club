// cap-v9935-aesthetic.js — STRIP AESTHETIC REBUILD captures (desert/night strip).
// Usage: node diag/cap-v9935-aesthetic.js <label> <outdir>
// Captures: Strip Live desert staged at 412x915 + 1280x720 (+ stats/frame cost),
// race staging desert at 1280x720 (+ __objGeom telemetry).
const puppeteer = require(require('path').join(__dirname, '..', 'marketing', '.tools', 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const LABEL = process.argv[2] || 'run', OUT = process.argv[3] || '.';
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, '..', 'marketing', '.tools', 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
(async () => {
  await new Promise(r => server.listen(9935, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  async function stripliveShot(w, hgt, name) {
    const page = await browser.newPage();
    page.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 140)));
    await page.evaluateOnNewDocument(() => { try { window.__spoolVenue = 'desert'; } catch (e) {} });
    await page.setViewport({ width: w, height: hgt, deviceScaleFactor: 1, hasTouch: w < 600, isMobile: w < 600 });
    const url = 'http://127.0.0.1:9935/?venue=desert';
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await sleep(1500);
    await page.evaluate(() => { try { localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 })); localStorage.setItem('spoolclub_muted', 'false'); localStorage.setItem('spoolclub_welcomed', 'true'); } catch (e) {} });
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await sleep(1500);
    for (let i = 0; i < 12; i++) {
      const gone = await page.evaluate(() => {
        const it = document.getElementById('intro');
        if (!it || it.hidden || it.style.display === 'none' || it.classList.contains('gone')) return true;
        const eb = document.getElementById('enter-btn'); if (eb) eb.click();
        const sk = [...document.querySelectorAll('button,div')].find(e => /TAP TO SKIP/.test(e.textContent || '') && e.offsetParent !== null);
        if (sk) sk.click();
        const v = it.querySelector('video'); if (v) { try { v.pause(); } catch (e) {} it.dispatchEvent(new Event('click')); }
        return !it || it.hidden || it.style.display === 'none';
      }).catch(() => false);
      if (gone) break; await sleep(700);
    }
    await page.evaluate(() => { const d = document.getElementById('hub-doors'); if (d) d.scrollIntoView({ block: 'center' }); });
    await sleep(500);
    await page.click('#hub-striplive');
    await sleep(1200);
    let st = null;
    for (let i = 0; i < 60; i++) { await sleep(750); st = await page.evaluate(() => window.__striplive ? window.__striplive.stats() : null); if (st && (st.phase === 'tree' || st.phase === 'settle')) break; }
    console.log(name, 'stats:', JSON.stringify(st));
    await sleep(400);
    await page.screenshot({ path: path.join(OUT, name + '.png') });
    const st2 = await page.evaluate(() => window.__striplive ? window.__striplive.stats() : null);
    console.log(name, 'framecost:', JSON.stringify(st2 && { avgMs: st2.avgMs, maxMs: st2.maxMs, frames: st2.frames }));
    await page.close();
    return st;
  }
  await stripliveShot(412, 915, LABEL + '-sl-portrait');
  await stripliveShot(1280, 720, LABEL + '-sl-landscape');
  // race staging (desert) via the standard entry flow
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 140)));
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: 'stackrig', day: 1 }])); localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 5000 })); localStorage.setItem('spoolclub_entered', '1'); } catch (e) {} });
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:9935/?venue=desert', { waitUntil: 'load', timeout: 60000 });
  await sleep(2200);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(1200);
  const clicked = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /^RACE/.test((x.textContent || '').trim()) && x.getBoundingClientRect().width > 100); if (b) { b.click(); return b.textContent.trim().slice(0, 40); } return null; });
  console.log('race button:', clicked);
  await sleep(2500);
  for (let i = 0; i < 4; i++) {
    await page.evaluate(() => { const b = [...document.querySelectorAll('button, div, span')].find(x => /TAP TO (SKIP|CONTINUE)/.test((x.textContent || '').trim()) && x.getBoundingClientRect().width > 60 && x.getBoundingClientRect().width < 340); if (b) b.click(); });
    await sleep(2000);
  }
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => (x.textContent || '').trim() === 'Skip'); if (b) b.click(); });
  await sleep(1500);
  const geom = await page.evaluate(() => window.__objGeom || null);
  console.log('objGeom:', JSON.stringify(geom));
  await page.screenshot({ path: path.join(OUT, LABEL + '-race-staging.png') });
  await browser.close(); server.close();
  console.log('done');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
