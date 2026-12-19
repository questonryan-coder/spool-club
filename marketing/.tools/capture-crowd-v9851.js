// capture-crowd-v9851.js — v9851 CAST IN THE CROWD proof captures.
// Direct captures of the running game (house rig: puppeteer-core +
// chrome-headless-shell, local server over this worktree). Staging
// frames in both orientations + Crush King at the line. Outputs to
// marketing/proof-v9851/.
const puppeteer = require(require('path').join(__dirname, 'node_modules', 'puppeteer-core'));
const fs = require('fs'), path = require('path');
const OUT = path.resolve(__dirname, '..', 'proof-v9851');
const TMP = '/tmp/crowd-v9851';
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(TMP, { recursive: true });
const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const PORT = 9873;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
const SITE = 'http://127.0.0.1:' + PORT + '/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exe = path.join(__dirname, 'chrome-headless-shell/linux-161.0.8218.0/chrome-headless-shell-linux64/chrome-headless-shell');
const log = [];
const OWNED = ['z32', 'nissanz', 'supra', 'r34', 'crushking', 'superkart', 'chromerig', 'biturbo', 'fordgt', 'gto3000'];
async function seed(page, pick) {
  await page.evaluate((pick, OWNED) => {
    localStorage.setItem('spoolclub_coins', JSON.stringify({ bal: 9999 }));
    localStorage.setItem('spoolclub_owned', JSON.stringify(OWNED));
    localStorage.setItem('spoolclub_pick', pick);
    localStorage.setItem('spoolclub_muted', 'false');
    localStorage.setItem('spoolclub_welcomed', 'true');
    localStorage.setItem('spoolclub_garage', JSON.stringify(OWNED.map(id => ({ id }))));
  }, pick, OWNED);
}
async function enterHub(page) {
  await page.evaluate(() => { const eb = document.getElementById('enter-btn'); const it = document.getElementById('intro'); if (eb && it && !it.hidden) eb.click(); });
  await sleep(1000);
  await page.evaluate(() => { const t = document.getElementById('spool-tut'); if (t) { const sk = t.querySelector('[data-skip]') || t.querySelector('button'); if (sk) sk.click(); } });
  await sleep(1000);
}
async function stageRace(page, pick, rival) {
  await page.evaluate((pick, rival) => {
    const sel = document.getElementById('drag-car'); if (sel && sel.value !== pick && [...sel.options].some(o => o.value === pick)) { sel.value = pick; sel.dispatchEvent(new Event('change')); }
    if (window.__spoolP2) window.__spoolP2.setRival(rival);
    const d = document.getElementById('drag-body'); if (d) d.scrollIntoView({ block: 'start' });
  }, pick, rival);
  await sleep(900);
  await page.evaluate(() => { const b = document.getElementById('drag-btn'); if (b) b.click(); });
}
// poll phases; grab `want` staging frames; returns list of saved tmp shots
async function grabStaging(page, tag, want) {
  const saved = [];
  let lastKey = '';
  const t0 = Date.now();
  while (Date.now() - t0 < 60000 && saved.length < want) {
    const st = await page.evaluate(() => {
      const s = window.__spoolP2 && window.__spoolP2.state ? window.__spoolP2.state() : null;
      return { phase: s ? s.phase : null };
    }).catch(() => null);
    if (!st || !st.phase) { await sleep(120); continue; }
    if (st.phase !== lastKey && st.phase !== 'idle' && st.phase !== 'racing' && st.phase !== 'done') {
      lastKey = st.phase;
      const p = path.join(TMP, tag + '-' + String(saved.length).padStart(2, '0') + '-' + st.phase + '.png');
      await page.screenshot({ path: p }).catch(() => {});
      saved.push(p); log.push(tag + ' phase ' + st.phase + ' -> ' + path.basename(p));
    }
    if (st.phase === 'racing' || st.phase === 'done') break;
    await sleep(120);
  }
  return saved;
}
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const errs = [];
    // ---------- landscape, everyday matchup ----------
    let p = await browser.newPage();
    p.on('pageerror', e => errs.push('L: ' + String(e).slice(0, 140)));
    await p.setViewport({ width: 844, height: 390, deviceScaleFactor: 2 });
    await p.goto(SITE, { waitUntil: 'load', timeout: 120000 });
    await sleep(2500);
    await seed(p, 'z32');
    await p.reload({ waitUntil: 'load', timeout: 120000 });
    await sleep(3500);
    const ver = await p.evaluate(async () => { try { const t = await (await fetch('sw.js', { cache: 'no-store' })).text(); const m = t.match(/spoolclub-v\d+/); return m ? m[0] : 'sw-no-match'; } catch (e) { return 'sw-fetch-fail'; } });
    log.push('version marker: ' + ver);
    await enterHub(p);
    await p.evaluate(() => { const n = document.getElementById('nav-home'); if (n) n.click(); });
    await sleep(1300);
    // preload the crowd figures so the first staging frame has them
    await p.evaluate(async () => {
      await Promise.all(['nealon', 'mia', 'dex', 'queston', 'zeke', 'ricky'].map(n => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(1); i.src = 'art/crew-crowd/' + n + '.webp?v=9851'; })));
    });
    await stageRace(p, 'z32', 'nissanz');
    const landShots = await grabStaging(p, 'land', 6);
    if (landShots.length) { fs.copyFileSync(landShots[Math.min(1, landShots.length - 1)], path.join(OUT, 'v9851-land-staged.png')); log.push('saved v9851-land-staged.png from ' + path.basename(landShots[Math.min(1, landShots.length - 1)])); }
    await p.close();
    // ---------- landscape, Crush King at the line ----------
    p = await browser.newPage();
    p.on('pageerror', e => errs.push('CK: ' + String(e).slice(0, 140)));
    await p.setViewport({ width: 844, height: 390, deviceScaleFactor: 2 });
    await p.goto(SITE, { waitUntil: 'load', timeout: 120000 });
    await sleep(2500);
    await seed(p, 'crushking');
    await p.reload({ waitUntil: 'load', timeout: 120000 });
    await sleep(3500);
    await enterHub(p);
    await p.evaluate(() => { const n = document.getElementById('nav-home'); if (n) n.click(); });
    await sleep(1300);
    await p.evaluate(async () => {
      await Promise.all(['nealon', 'mia', 'dex', 'queston', 'zeke', 'ricky'].map(n => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(1); i.src = 'art/crew-crowd/' + n + '.webp?v=9851'; })));
    });
    await stageRace(p, 'crushking', 'nissanz');
    const ckShots = await grabStaging(p, 'crushking', 6);
    if (ckShots.length) { fs.copyFileSync(ckShots[Math.min(1, ckShots.length - 1)], path.join(OUT, 'v9851-land-crushking-staged.png')); log.push('saved v9851-land-crushking-staged.png from ' + path.basename(ckShots[Math.min(1, ckShots.length - 1)])); }
    await p.close();
    // ---------- portrait ----------
    p = await browser.newPage();
    p.on('pageerror', e => errs.push('P: ' + String(e).slice(0, 140)));
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await p.goto(SITE, { waitUntil: 'load', timeout: 120000 });
    await sleep(2500);
    await seed(p, 'z32');
    await p.reload({ waitUntil: 'load', timeout: 120000 });
    await sleep(3500);
    await enterHub(p);
    await p.evaluate(() => { const n = document.getElementById('nav-home'); if (n) n.click(); });
    await sleep(1300);
    await p.evaluate(async () => {
      await Promise.all(['nealon', 'mia', 'dex', 'queston', 'zeke', 'ricky'].map(n => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(1); i.src = 'art/crew-crowd/' + n + '.webp?v=9851'; })));
    });
    await stageRace(p, 'z32', 'nissanz');
    const portShots = await grabStaging(p, 'port', 6);
    if (portShots.length) { fs.copyFileSync(portShots[Math.min(1, portShots.length - 1)], path.join(OUT, 'v9851-port-staged.png')); log.push('saved v9851-port-staged.png from ' + path.basename(portShots[Math.min(1, portShots.length - 1)])); }
    await p.close();
    log.push('pageerrors: ' + (errs.join(' | ') || 'none'));
  } finally { await browser.close(); server.close(); }
  console.log(log.join('\n'));
  console.log('CAPTURE DONE');
})().catch(e => { console.error('CAPTURE FAIL', e.message); process.exit(1); });
