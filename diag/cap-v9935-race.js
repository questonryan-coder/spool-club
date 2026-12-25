// cap-v9935-race.js — race-surface staging capture (desert) for the aesthetic pass.
// Usage: node diag/cap-v9935-race.js <label> <outdir>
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
  await new Promise(r => server.listen(9936, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('pageerror: ' + String(e).slice(0, 140)));
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('spoolclub_garage', JSON.stringify([{ id: 'f40', day: 1 }])); localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 5000 })); localStorage.setItem('spoolclub_entered', '1'); localStorage.setItem('spoolclub_welcomed', 'true'); } catch (e) {} });
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:9936/?venue=desert', { waitUntil: 'load', timeout: 60000 });
  await sleep(2200);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(1200);
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /^RACE/.test((x.textContent || '').trim()) && x.getBoundingClientRect().width > 100); if (b) b.click(); });
  await sleep(2500);
  for (let i = 0; i < 4; i++) {
    await page.evaluate(() => { const b = [...document.querySelectorAll('button, div, span')].find(x => /TAP TO (SKIP|CONTINUE)/.test((x.textContent || '').trim()) && x.getBoundingClientRect().width > 60 && x.getBoundingClientRect().width < 340); if (b) b.click(); });
    await sleep(1800);
  }
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => (x.textContent || '').trim() === 'Skip'); if (b) b.click(); });
  await sleep(1200);
  const staged = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /STAGE IT/.test((x.textContent || '').trim())); if (b) { b.click(); return b.textContent.trim().slice(0, 30); } return null; });
  console.log('stage-it:', staged);
  await sleep(4500);
  const geom = await page.evaluate(() => window.__objGeom || null);
  console.log('objGeom ppmF/wall/cone:', JSON.stringify(geom && { ppmF: geom.ppmF, wall: geom.wall, cone: geom.cone }));
  await page.screenshot({ path: path.join(OUT, LABEL + '-race-track.png') });
  await browser.close(); server.close();
  console.log('done');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
