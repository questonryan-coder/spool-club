// probe-v9892-tree: staging captures portrait + landscape with tree/K geometry.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(__dirname, '../proof-v9892');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });

async function stagingShot(browser, vp, name) {
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 160)));
  await page.setViewport(Object.assign({ deviceScaleFactor: 2, isMobile: true, hasTouch: true }, vp));
  await page.goto('http://127.0.0.1:9905/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(['p996', 'vector']));
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(['p996', 'vector'].map(id => ({ id, day: 1, founding: false }))));
    localStorage.setItem('spoolclub_pick', 'p996');
  });
  await page.goto('http://127.0.0.1:9905/', { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(900);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(600);
  await page.evaluate(() => { if (window.__spoolP2) window.__spoolP2.setRival('vector'); const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' }); });
  await sleep(600);
  // enter staging (burnout phase = staging window, stage bulbs lit)
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
  await sleep(1500);
  const geom = await page.evaluate(() => ({ tree: window.__treeGeom || null, k: window.__kGeom ? { pose: window.__kGeom.pose, kX: window.__kGeom.kX, kBodyPx: window.__kGeom.kBodyPx, lineX: window.__kGeom.lineX } : null, phase: document.body.className }));
  console.log(name, JSON.stringify(geom));
  await page.screenshot({ path: path.join(OUT, name) });
  await page.close();
}

(async () => {
  await new Promise(r => server.listen(9905, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  await stagingShot(browser, { width: 412, height: 915 }, 'tree-staging-portrait.png');
  await stagingShot(browser, { width: 915, height: 412 }, 'tree-staging-landscape.png');
  await browser.close();
  server.close();
})().catch(e => { console.error('PROBE FAIL', e); process.exit(1); });
